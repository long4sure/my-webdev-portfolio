"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { isMenuOpen, setMenuOpen, subscribeToMenu } from "@/lib/menu";

const neverChanges = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform);

/** Opens the command menu. The scroll effects write the current chapter into the label. */
export default function MenuButton() {
  const { labels } = site;
  const open = useSyncExternalStore(subscribeToMenu, isMenuOpen, () => false);
  const apple = useSyncExternalStore(neverChanges, isApple, () => false);

  return (
    <button
      className="now"
      type="button"
      aria-label={labels.menuAria}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={() => setMenuOpen(true)}
    >
      <span className="now-label">{labels.menu}</span>
      <kbd>{apple ? labels.menuKeyApple : labels.menuKey}</kbd>
    </button>
  );
}
