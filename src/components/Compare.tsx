"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { site, type Screenshot } from "@/content/site";
import { onMeasure } from "@/lib/scroll/engine";
import { clamp01 } from "@/lib/scroll/utils";

const START = 50;

/** Screens up to this width get the phone screenshots. Same as in the CSS. */
const PHONE = "(max-width: 520px)";
const DESKTOP_WIDTHS = [720, 1080, 1600];
const PHONE_WIDTHS = [360, 540, 780];

/** How far a finger moves sideways, in pixels, before it counts as dragging. */
const TOUCH_START = 6;

const describe = (percent: number) =>
  site.build.compare.position.replace("{percent}", String(Math.round(percent)));

function Shot({ version, label, alt }: Screenshot & { version: "before" | "after" }) {
  const source = (screen: string, width: number) => `/images/site-${version}-${screen}-${width}.webp`;
  const set = (screen: string, widths: number[]) =>
    widths.map((width) => `${source(screen, width)} ${width}w`).join(", ");

  return (
    <figure className={`shot ${version}`}>
      <div className="shot-in">
        <picture>
          <source media={PHONE} type="image/webp" srcSet={set("phone", PHONE_WIDTHS)} sizes="calc(100vw - 6.5rem)" width="780" height="1440" />
          <source type="image/webp" srcSet={set("desktop", DESKTOP_WIDTHS)} sizes="(max-width: 1100px) 84vw, 934px" />
          <img src={source("desktop", 1080)} alt={alt} width="1600" height="1000" loading="lazy" decoding="async" />
        </picture>
        <figcaption>{label}</figcaption>
      </div>
    </figure>
  );
}

/**
 * The old and the new site on top of each other. A mouse or finger can drag from
 * anywhere on the picture. An invisible range input takes the keys and speaks to
 * screen readers: Safari on iPhone only drags a range input by its handle, so it
 * does not get the touches. Without JavaScript, the CSS shows both in full.
 */
export default function Compare() {
  const { before, after, aria, position } = site.build.compare;
  const card = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const place = useRef({ left: 0, width: 1 });
  const drag = useRef<{ id: number; x: number; y: number; moving: boolean } | null>(null);

  function show() {
    const percent = Number(input.current!.value);
    card.current!.style.setProperty("--at", `${percent}%`);
    input.current!.setAttribute("aria-valuetext", describe(percent));
  }

  /** Whoever moves it no longer needs the hint. */
  function moved() {
    card.current!.classList.remove("nudge");
    show();
  }

  function moveTo(x: number) {
    const { left, width } = place.current;
    input.current!.value = String(clamp01((x - left) / width) * 100);
    moved();
  }

  function onPointerDown(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return;
    const isTouch = event.pointerType === "touch";
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moving: !isTouch };
    // A finger may be about to scroll the page, so it moves nothing yet.
    if (isTouch) return;
    frame.current!.setPointerCapture(event.pointerId);
    input.current!.focus({ preventScroll: true });
    moveTo(event.clientX);
  }

  function onPointerMove(event: PointerEvent) {
    const start = drag.current;
    if (start?.id !== event.pointerId) return;
    if (!start.moving) {
      const across = Math.abs(event.clientX - start.x);
      if (across < TOUCH_START || across < Math.abs(event.clientY - start.y)) return;
      start.moving = true;
    }
    moveTo(event.clientX);
  }

  function onPointerUp(event: PointerEvent) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    // Also puts it where someone taps.
    moveTo(event.clientX);
  }

  useEffect(() => {
    // The browser may have put back an earlier position before React started.
    show();
    return onMeasure(() => {
      const { left, width } = frame.current!.getBoundingClientRect();
      place.current = { left, width };
    });
  }, []);

  return (
    <div ref={card} className="compare">
      <div
        ref={frame}
        className="compare-frame"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        // The browser takes over when the finger scrolls the page.
        onPointerCancel={() => {
          drag.current = null;
        }}
        // Otherwise the browser drags the picture itself, and takes the focus off the slider.
        onMouseDown={(event) => event.preventDefault()}
      >
        <Shot version="before" {...before} />
        <Shot version="after" {...after} />
        <div className="compare-line" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </div>
        {/* "any" allows every position, and still moves by 1% per arrow key. */}
        <input
          ref={input}
          type="range"
          min="0"
          max="100"
          step="any"
          defaultValue={START}
          aria-label={aria}
          aria-valuetext={position.replace("{percent}", String(START))}
          onChange={moved}
        />
      </div>
    </div>
  );
}
