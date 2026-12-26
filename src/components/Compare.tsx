"use client";

import { useEffect, useRef } from "react";
import { site, type Screenshot } from "@/content/site";

const START = 50;

/** Screens up to this width get the phone screenshots. Same as in the CSS. */
const PHONE = "(max-width: 520px)";
const DESKTOP_WIDTHS = [720, 1080, 1600];
const PHONE_WIDTHS = [360, 540, 780];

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
 * The old and the new site on top of each other. An invisible range input on top
 * takes the mouse, touch and keys. Without JavaScript, the CSS shows both in full.
 */
export default function Compare() {
  const { before, after, aria, position } = site.build.compare;
  const card = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  function show() {
    const percent = Number(input.current!.value);
    card.current!.style.setProperty("--at", `${percent}%`);
    input.current!.setAttribute("aria-valuetext", describe(percent));
  }

  // The browser may have put back an earlier position before React started.
  useEffect(show, []);

  return (
    <div ref={card} className="compare">
      <div className="compare-frame">
        <Shot version="before" {...before} />
        <Shot version="after" {...after} />
        <div className="compare-line" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </div>
        {/* "any" drags smoothly, and still moves by 1% per arrow key. */}
        <input
          ref={input}
          type="range"
          min="0"
          max="100"
          step="any"
          defaultValue={START}
          aria-label={aria}
          aria-valuetext={position.replace("{percent}", String(START))}
          onChange={() => {
            // Whoever moves it no longer needs the hint.
            card.current!.classList.remove("nudge");
            show();
          }}
        />
      </div>
    </div>
  );
}
