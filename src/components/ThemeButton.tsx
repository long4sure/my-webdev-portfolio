"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { isDarkTheme, subscribeToTheme, toggleTheme } from "@/lib/theme";

/** The CSS picks the icon from the theme, so it is right from the first paint. */
export default function ThemeButton() {
  const { labels } = site;
  const dark = useSyncExternalStore(subscribeToTheme, isDarkTheme, () => false);

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label={dark ? labels.themeToLight : labels.themeToDark}
      onClick={toggleTheme}
    >
      <svg className="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
      </svg>
      <svg className="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
