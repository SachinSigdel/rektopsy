"""HTTP API: POST /autopsy { signature } -> the same JSON as the CLI.
POST /scam-check { text } -> red flags in a pasted message (rektopsy.scam).

Run: uv run uvicorn rektopsy.api:app --reload
Read-only, like the rest of Rektopsy: no wallet, no keys, no signing.
"""

import logging
import os
import threading
import time
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from pathlib import Path

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from . import scam
from .fetch import SIGNATURE_RE, FetchError
from .pipeline import autopsy

WIDGET_JS = Path(__file__).resolve().parent.parent / "widget" / "rektopsy-widget.js"

@asynccontextmanager
async def lifespan(_app):
    # Download the phishing lists in the background so the first scam check isn't slow.
    threading.Thread(target=scam.blocklists, daemon=True).start()
    yield


app = FastAPI(title="Rektopsy", description="Explain why a Solana transaction failed.",
              lifespan=lifespan)

# ---------------------------------------------------------------- abuse limits
# The API is public and unauthenticated, so it protects itself:
# - request bodies are capped before they are read into memory,
# - each client gets a per-minute budget per endpoint,
# - only a few autopsies run at once, so slow RPC/LLM calls can't take every worker.

MAX_BODY = 64 * 1024  # a 5,000-character message in any script fits with room to spare


class BodyLimit:
    """Pure ASGI middleware: reject a body over MAX_BODY, declared or streamed."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        length = dict(scope.get("headers") or []).get(b"content-length")
        if length is not None and (not length.isdigit() or int(length) > MAX_BODY):
            return await _too_large(scope, receive, send)
        seen = 0

        async def limited():
            nonlocal seen
            message = await receive()
            if message["type"] == "http.request":
                seen += len(message.get("body", b""))
                if seen > MAX_BODY:
                    raise _BodyTooLarge
            return message

        try:
            await self.app(scope, limited, send)
        except _BodyTooLarge:
            await _too_large(scope, receive, send)


class _BodyTooLarge(Exception):
    pass


async def _too_large(scope, receive, send):
    await JSONResponse({"detail": "Request body too large."}, status_code=413)(scope, receive, send)


LIMITS = {  # requests per client per minute
    "/autopsy": int(os.environ.get("REKTOPSY_AUTOPSY_PER_MIN", "30")),
    "/scam-check": int(os.environ.get("REKTOPSY_SCAM_PER_MIN", "60")),
}
_hits: dict[tuple[str, str], deque] = defaultdict(deque)
_hits_lock = threading.Lock()


def _client(request: Request) -> str:
    # Behind Render's proxy the client is the first X-Forwarded-For entry. A client
    # can forge it to dodge its own budget; the global caps below still hold.
    fwd = request.headers.get("x-forwarded-for")
    return fwd.split(",")[0].strip() if fwd else (request.client.host if request.client else "?")


def rate_limit(request: Request) -> None:
    path = request.url.path
    limit = LIMITS.get(path)
    if not limit:
        return
    now = time.monotonic()
    key = (path, _client(request))
    with _hits_lock:
        q = _hits[key]
        while q and now - q[0] > 60:
            q.popleft()
        if len(q) >= limit:
            raise HTTPException(429, "Too many requests. Try again in a minute.",
                                headers={"Retry-After": "60"})
        q.append(now)
        if len(_hits) > 50_000:  # forget idle clients
            for k in [k for k, v in _hits.items() if not v or now - v[-1] > 60]:
                del _hits[k]


# Autopsies block on RPC and LLM calls; keep most of the thread pool free.
AUTOPSY_SLOTS = threading.BoundedSemaphore(int(os.environ.get("REKTOPSY_AUTOPSY_SLOTS", "8")))

# The embeddable widget runs on other people's sites, so default to any origin.
# Nothing here uses cookies or credentials. Narrow with a comma-separated list.
app.add_middleware(BodyLimit)
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("REKTOPSY_CORS_ORIGINS", "*").split(","),
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class AutopsyRequest(BaseModel):
    signature: str = Field(max_length=200)
    # False skips the LLM and returns template prose; the facts are identical.
    # Share cards use this: they only show deterministic fields.
    prose: bool = True


class ScamCheckRequest(BaseModel):
    text: str = Field(max_length=10_000)  # the friendly 5,000 check below runs after strip()


MAX_SCAM_TEXT = 5000


@app.get("/health")
async def health() -> dict:  # async: answers even while every worker thread is busy
    return {"ok": True}


@app.get("/widget.js", include_in_schema=False)
def widget() -> FileResponse:
    # Served from the API so the widget can default to calling the host it came from.
    return FileResponse(WIDGET_JS, media_type="text/javascript",
                        headers={"Cache-Control": "public, max-age=300"})


@app.post("/autopsy")
def post_autopsy(req: AutopsyRequest, request: Request) -> dict:
    # Sync def: FastAPI runs it in a thread pool, so blocking RPC/LLM calls are fine.
    rate_limit(request)
    signature = req.signature.strip()
    if not SIGNATURE_RE.match(signature):
        raise HTTPException(400, "That doesn't look like a Solana transaction signature "
                                 "(86-88 base58 characters).")
    if not AUTOPSY_SLOTS.acquire(timeout=10):
        raise HTTPException(503, "Rektopsy is busy right now. Try again in a moment.",
                            headers={"Retry-After": "10"})
    try:
        return autopsy(signature, use_llm=req.prose, retries=2)
    except FetchError as e:
        raise HTTPException(502, f"Couldn't read the transaction from Solana: {e}")
    except httpx.HTTPError as e:
        raise HTTPException(502, f"Solana RPC request failed: {type(e).__name__}")
    except (ValueError, KeyError, IndexError, TypeError) as e:
        # Malformed data from the chain: a controlled error, never a stack trace.
        logging.getLogger("rektopsy").exception("autopsy failed for %s", signature)
        raise HTTPException(502, f"Couldn't make sense of this transaction ({type(e).__name__}).")
    finally:
        AUTOPSY_SLOTS.release()


@app.post("/scam-check")
def post_scam_check(req: ScamCheckRequest, request: Request) -> dict:
    rate_limit(request)
    text = req.text.strip()
    if not text:
        raise HTTPException(400, "Paste a message or link to check.")
    if len(text) > MAX_SCAM_TEXT:
        raise HTTPException(400, f"That's too long to check (limit {MAX_SCAM_TEXT} characters).")
    return scam.check_message(text)
