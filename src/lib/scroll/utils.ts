export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

/** Distance from the top of the document. Reads layout, so only call it while measuring. */
export function documentTop(element: Element): number {
  return element.getBoundingClientRect().top + scrollY;
}

/** A CSS custom property as a number, without its unit. */
export function cssNumber(element: Element, property: string): number {
  return parseFloat(getComputedStyle(element).getPropertyValue(property)) || 0;
}
