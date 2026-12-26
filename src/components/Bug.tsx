"use client";

import { useState, useSyncExternalStore, type MouseEvent } from "react";
import type { BugId } from "@/content/site";
import { bugProgress, getFinale, getSquashedBugs, NO_BUGS, squashBug, subscribeToBugs } from "@/lib/bugs";
import { showToast } from "@/lib/toast";
import { FinaleCard } from "./BugFinale";

/**
 * A cartoon bug in the empty space of its chapter (the CSS places it), and the
 * finish card if it was the last one. The bug is only
 * decoration, so it is hidden from screen readers and cannot be focused.
 */
export default function Bug({ id }: { id: BugId }) {
  const squashed = useSyncExternalStore(subscribeToBugs, getSquashedBugs, () => NO_BUGS).includes(id);
  const isLast = useSyncExternalStore(subscribeToBugs, getFinale, () => null)?.id === id;
  // Bugs squashed on an earlier visit are simply gone.
  const [squashedHere, setSquashedHere] = useState(false);
  if (squashed && !squashedHere) return null;

  function squash({ currentTarget }: MouseEvent<HTMLElement>) {
    if (squashed) return;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    setSquashedHere(true);
    squashBug(id, { x: left + width / 2, y: top + height / 2 });
    showToast(bugProgress());
  }

  return (
    <>
      <div className={squashed ? "bug squashed" : "bug"} data-bug={id} aria-hidden="true" onClick={squash}>
        <svg viewBox="0 0 40 40">
          <path className="bug-legs" d="M11 17L5 13M10 23H3.5M11 29L5.5 33M29 17L35 13M30 23H36.5M29 29L34.5 33M17 9C16 6 14.5 4.5 12.5 4M23 9C24 6 25.5 4.5 27.5 4" />
          <circle className="bug-head" cx="20" cy="12.5" r="6.5" />
          <ellipse className="bug-body" cx="20" cy="24" rx="10.5" ry="11.5" />
          <path className="bug-back" d="M20 13V35.5" />
          <g className="bug-spots">
            <circle cx="15" cy="22" r="2" />
            <circle cx="25" cy="22" r="2" />
            <circle cx="16" cy="29" r="1.6" />
            <circle cx="24" cy="29" r="1.6" />
          </g>
          <g className="bug-eyes">
            <circle cx="16.8" cy="10" r="3" />
            <circle cx="23.2" cy="10" r="3" />
          </g>
          <g className="bug-spots">
            <circle cx="17.3" cy="9.5" r="1.3" />
            <circle cx="22.7" cy="9.5" r="1.3" />
          </g>
        </svg>
      </div>
      {isLast && <FinaleCard />}
    </>
  );
}
