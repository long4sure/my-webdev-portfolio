"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { bugProgress, BUGS, getSquashedBugs, NO_BUGS, subscribeToBugs } from "@/lib/bugs";
import { setTerminalOpen } from "@/lib/menu";
import { releaseAgain } from "./BugFinale";

/** Bug counter, once there is something to count, and the terminal button. */
export default function FooterExtras() {
  const { bugs, terminal } = site.extras;
  const count = useSyncExternalStore(subscribeToBugs, getSquashedBugs, () => NO_BUGS).length;

  return (
    <div className="footer-extras">
      {count > 0 && <span className="bug-count">{bugProgress(count)}</span>}
      {count === BUGS.length && (
        <button className="footer-button" type="button" onClick={releaseAgain}>{bugs.release}</button>
      )}
      <button className="footer-button terminal-button" type="button" aria-haspopup="dialog" onClick={() => setTerminalOpen(true)}>
        {terminal.open} <kbd aria-hidden="true">{terminal.key}</kbd>
      </button>
    </div>
  );
}
