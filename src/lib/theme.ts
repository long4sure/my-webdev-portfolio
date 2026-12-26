/**
 * Light and dark theme. A saved choice is set as data-theme on <html> before
 * first paint (see beforePaint.ts); without one, the CSS follows the system.
 */

const systemDark = () => matchMedia("(prefers-color-scheme: dark)");

export function isDarkTheme(): boolean {
  const { theme } = document.documentElement.dataset;
  return theme ? theme === "dark" : systemDark().matches;
}

/** Calls `callback` when the theme button or the system setting changes the theme. */
export function subscribeToTheme(callback: () => void): () => void {
  const query = systemDark();
  addEventListener("themechange", callback);
  query.addEventListener("change", callback);
  return () => {
    removeEventListener("themechange", callback);
    query.removeEventListener("change", callback);
  };
}

/** Switches the theme and saves it, revealing the new one in a circle from the theme button. */
export function toggleTheme() {
  const root = document.documentElement;
  const next = isDarkTheme() ? "light" : "dark";
  const apply = () => {
    root.dataset.theme = next;
    dispatchEvent(new Event("themechange"));
  };

  try {
    localStorage.setItem("theme", next);
  } catch {
    // Storage is blocked: the choice lasts until the page is reloaded.
  }

  const button = document.querySelector(".theme-toggle")?.getBoundingClientRect();
  if (button) {
    root.style.setProperty("--vt-x", `${button.left + button.width / 2}px`);
    root.style.setProperty("--vt-y", `${button.top + button.height / 2}px`);
  }

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("startViewTransition" in document && !reducedMotion) document.startViewTransition(apply);
  else apply();
}
