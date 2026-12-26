"use client";

import { useEffect, useState, useSyncExternalStore, type ComponentType } from "react";
import { site } from "@/content/site";
import { BUGS, getSquashedBugs } from "@/lib/bugs";
import { isDialogOpen, isTerminalOpen, setTerminalOpen, subscribeToMenu } from "@/lib/menu";
import { showToast } from "@/lib/toast";
import BugFinale from "./BugFinale";
import Toast from "./Toast";

/** Changes the tab's title while the visitor is on another tab. */
function useAwayTitle() {
  useEffect(() => {
    const { awayTitle, awayTitleNoBugs } = site.extras;
    let title: string | null = null;

    function restore() {
      if (title !== null) document.title = title;
      title = null;
    }
    function onChange() {
      if (!document.hidden) return restore();
      title ??= document.title;
      document.title = getSquashedBugs().length === BUGS.length ? awayTitleNoBugs : awayTitle;
    }

    document.addEventListener("visibilitychange", onChange);
    return () => {
      document.removeEventListener("visibilitychange", onChange);
      restore();
    };
  }, []);
}

/** Opens the terminal with the backtick key. Its code is loaded the first time. */
function TerminalLoader() {
  const open = useSyncExternalStore(subscribeToMenu, isTerminalOpen, () => false);
  const [loaded, setLoaded] = useState<{ Terminal: ComponentType } | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "`" || event.ctrlKey || event.metaKey || event.altKey || isDialogOpen()) return;
      const { target } = event;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select"))) return;
      event.preventDefault();
      setTerminalOpen(true);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open || loaded) return;
    import("./Terminal").then(
      ({ default: Terminal }) => setLoaded({ Terminal }),
      () => {
        setTerminalOpen(false);
        showToast(site.extras.terminal.loadFailed);
      },
    );
  }, [open, loaded]);

  return open && loaded && <loaded.Terminal />;
}

/** The playful parts that belong to the whole page, and the toast. */
export default function Extras() {
  useAwayTitle();
  return (
    <>
      <TerminalLoader />
      <BugFinale />
      <Toast />
    </>
  );
}
