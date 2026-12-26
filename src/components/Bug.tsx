"use client";

import { useState, useSyncExternalStore, type MouseEvent } from "react";
import type { BugId } from "@/content/site";
import { bugProgress, getFinale, getSquashedBugs, NO_BUGS, squashBug, subscribeToBugs } from "@/lib/bugs";
import { showToast } from "@/lib/toast";
import BugDrawing from "./BugDrawing";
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
        <BugDrawing />
      </div>
      {isLast && <FinaleCard />}
    </>
  );
}
