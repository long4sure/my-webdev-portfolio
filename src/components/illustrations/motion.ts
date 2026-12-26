import { clamp01 } from "@/lib/scroll/utils";

/** Draws one illustration at a progress from 0 (start) to 1 (finished). */
export type Animate = (progress: number) => void;

/** Looks up an illustration's parts once and returns its animation. */
export type CreateAnimation = (svg: SVGSVGElement) => Animate;

/** How far `p` is between `a` and `b`, from 0 to 1. */
export const segment = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const ease = (t: number) => 1 - Math.pow(1 - t, 3);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const translate = (x: number, y: number) => `translate(${x.toFixed(1)},${y.toFixed(1)})`;

/** All parts marked with data-k="name". */
export function findParts<T extends SVGElement = SVGElement>(svg: SVGSVGElement, name: string): T[] {
  return [...svg.querySelectorAll<T>(`[data-k="${name}"]`)];
}

export function setOpacity(element: SVGElement, opacity: number) {
  element.style.opacity = String(opacity);
}

export function place(element: SVGElement, x: number, y: number, opacity?: number) {
  element.setAttribute("transform", translate(x, y));
  if (opacity !== undefined) setOpacity(element, opacity);
}
