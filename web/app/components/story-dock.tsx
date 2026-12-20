"use client";

import { createPortal } from "react-dom";

// The scroll stories' hint (bottom centre) and step caption (a message that pops in at
// the top right on each new beat, then fades away), shown while the story is on screen. Inside the hero they fell below the fold on laptop screens
// once the hero got taller. Rendered into <body> so no transformed parent (the hero
// shakes) can unpin it. `inView` is false on the server, so nothing renders there.
export default function StoryDock({ inView, beat, hint, captions }: {
  inView: boolean;
  beat: number;
  hint: string;
  captions: string[];
}) {
  if (!inView) return null;
  return createPortal(
    <div className="hs-dock" aria-hidden="true">
      <div className={`hs-hint ${beat > 0 ? "gone" : ""}`}>
        {hint} <span>↓</span>
      </div>
      {beat > 0 && (
        <div key={beat} className="hs-caption">
          <span className="hs-step">
            {Array.from({ length: captions.length - 1 }, (_, i) => <i key={i} className={i < beat ? "on" : ""} />)}
            <b>{beat}/{captions.length - 1}</b>
          </span>
          <span className="hs-say">{captions[beat]}</span>
        </div>
      )}
    </div>,
    document.body,
  );
}
