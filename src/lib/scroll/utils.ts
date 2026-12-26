export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

/** On <html> while "How I work" is pinned. */
export const PINNED_CLASS = "process-pinned";

/** The pinned screen around an element, if it is in one. */
export const pinnedScreen = (element: Element) => element.closest(`.${PINNED_CLASS} .process-pin`);

/**
 * Distance from the top of the document. Reads layout, so only call it while
 * measuring. Inside a pinned screen, this is the place before the screen sticks,
 * wherever the page is scrolled to.
 */
export function documentTop(element: Element): number {
  const screen = pinnedScreen(element);
  if (screen?.parentElement && screen !== element) {
    const inside = element.getBoundingClientRect().top - screen.getBoundingClientRect().top;
    return documentTop(screen.parentElement) + inside;
  }
  return element.getBoundingClientRect().top + scrollY;
}

/** A CSS custom property as a number, without its unit. */
export function cssNumber(element: Element, property: string): number {
  return parseFloat(getComputedStyle(element).getPropertyValue(property)) || 0;
}
