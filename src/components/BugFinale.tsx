"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { site } from "@/content/site";
import { closeFinale, getFinale, releaseBugs, subscribeToBugs } from "@/lib/bugs";
import { isDialogOpen } from "@/lib/menu";
import { showToast } from "@/lib/toast";

const PIECES = 36;

export function releaseAgain() {
  releaseBugs();
  showToast(site.extras.bugs.released);
}

/** One burst. The pieces fade out by themselves, and the CSS leaves them out with reduced motion. */
function Confetti({ x, y }: { x: number; y: number }) {
  const [pieces] = useState(() =>
    Array.from({ length: PIECES }, (_, i) => {
      const angle = (i / PIECES) * Math.PI * 2;
      const reach = 70 + Math.random() * 130;
      return {
        "--x": `${(Math.cos(angle) * reach).toFixed(0)}px`,
        "--y": `${(Math.sin(angle) * reach - 60).toFixed(0)}px`,
        "--turn": `${(Math.random() * 900 - 450).toFixed(0)}deg`,
      } as CSSProperties;
    }),
  );
  return (
    <div className="confetti" style={{ left: x, top: y }} aria-hidden="true">
      {pieces.map((style, i) => (
        <i key={i} style={style} />
      ))}
    </div>
  );
}

/** Sits in the page, where the last bug was, so it never covers anything. */
export function FinaleCard() {
  const { bugs } = site.extras;
  const card = useRef<HTMLElement>(null);

  useEffect(() => {
    card.current?.scrollIntoView({ block: "nearest" });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isDialogOpen()) closeFinale();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <section ref={card} className="finale" aria-label={bugs.finaleTitle}>
      <button className="finale-close" type="button" aria-label={bugs.dismiss} onClick={closeFinale}>
        <span aria-hidden="true">×</span>
      </button>
      <p className="finale-title">{bugs.finaleTitle}</p>
      <p>{bugs.finaleText}</p>
      <button className="btn" type="button" onClick={releaseAgain}>{bugs.release}</button>
    </section>
  );
}

/** Confetti after the fifth bug, behind the text. */
export default function BugFinale() {
  const finale = useSyncExternalStore(subscribeToBugs, getFinale, () => null);
  return finale && <Confetti x={finale.x} y={finale.y} />;
}
