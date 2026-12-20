"""Fetch a landed transaction from Solana RPC. Read-only: no keys, no signing."""

import json
import os
import re
import threading
import time
from pathlib import Path

import httpx
from dotenv import load_dotenv

load_dotenv()

DEFAULT_RPC_URL = "https://api.mainnet-beta.solana.com"
CACHE_DIR = Path(__file__).resolve().parent.parent / ".cache" / "tx"

# Base58 alphabet, 64-byte signature encodes to 87 or 88 chars.
SIGNATURE_RE = re.compile(r"^[1-9A-HJ-NP-Za-km-z]{86,88}$")


class FetchError(Exception):
    pass


# The API is public: cap the cache so a stream of signatures can't fill the disk.
MAX_CACHE_FILES = int(os.environ.get("REKTOPSY_CACHE_MAX_FILES", "5000"))


def read_cache(path: Path, max_age: float | None = None):
    """Cached JSON, or None on a miss. A corrupt or stale entry counts as a miss."""
    try:
        if max_age is not None and time.time() - path.stat().st_mtime > max_age:
            return None
        return json.loads(path.read_text())
    except (OSError, ValueError):
        return None


def write_cache(path: Path, data) -> None:
    """Write atomically (temp file + rename), so a full disk or a crash never leaves a
    truncated entry. Past MAX_CACHE_FILES the oldest tenth is dropped. Cache errors
    never fail a request."""
    try:
        path.parent.mkdir(parents=True, exist_ok=True)
        entries = [e for e in os.scandir(path.parent) if e.name.endswith(".json")]
        if len(entries) >= MAX_CACHE_FILES:
            entries.sort(key=lambda e: e.stat().st_mtime)
            for e in entries[: max(1, len(entries) // 10)]:
                os.unlink(e.path)
        tmp = path.with_suffix(f".{os.getpid()}.{threading.get_ident()}.tmp")
        tmp.write_text(json.dumps(data))
        os.replace(tmp, path)
    except OSError:
        pass


def rpc_url() -> str:
    return os.environ.get("SOLANA_RPC_URL") or DEFAULT_RPC_URL


def fetch_signature_status(signature: str) -> dict | None:
    """getSignatureStatuses for one signature (public read). None if Solana has no record of it.
    Used only when getTransaction returns null, to tell "still processing" from "never landed"."""
    payload = {"jsonrpc": "2.0", "id": 1, "method": "getSignatureStatuses",
               "params": [[signature.strip()], {"searchTransactionHistory": True}]}
    resp = httpx.post(rpc_url(), json=payload, timeout=15)
    resp.raise_for_status()
    body = resp.json()
    if "error" in body:
        raise FetchError(f"RPC error: {body['error']}")
    return (body["result"]["value"] or [None])[0]


def fetch_transaction(signature: str, use_cache: bool = True, retries: int = 4) -> dict | None:
    """Return the raw getTransaction result, or None if the tx never landed / was pruned."""
    signature = signature.strip()
    if not SIGNATURE_RE.match(signature):
        raise FetchError(f"not a valid transaction signature: {signature!r}")

    cache_path = CACHE_DIR / f"{signature}.json"
    if use_cache and (cached := read_cache(cache_path)) is not None:
        return cached

    payload = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "getTransaction",
        "params": [
            signature,
            {"encoding": "jsonParsed", "maxSupportedTransactionVersion": 1, "commitment": "confirmed"},
        ],
    }
    delay = 1.0
    for attempt in range(retries + 1):
        resp = httpx.post(rpc_url(), json=payload, timeout=30)
        if resp.status_code == 429 and attempt < retries:
            time.sleep(delay)
            delay *= 2
            continue
        resp.raise_for_status()
        body = resp.json()
        if "error" in body:
            raise FetchError(f"RPC error: {body['error']}")
        result = body["result"]
        if result is not None and use_cache:
            write_cache(cache_path, result)
        return result
    raise FetchError("RPC rate limit: retries exhausted")
