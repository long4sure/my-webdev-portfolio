import { onMeasure, onUpdate, type Unsubscribe } from "./engine";
import { clamp01, cssNumber, documentTop } from "./utils";

/** Angle between neighbouring prints in the stack, in degrees. */
const FAN = 9;

/** Fans the About photos out from a stack into the row the CSS lays out, and back. */
export function setupPhotos(): Unsubscribe {
  const row = document.querySelector<HTMLElement>(".prints");
  if (!row) return () => {};
  const prints = [...row.querySelectorAll<HTMLElement>(".print")].map((element, i, all) => {
    // From the middle of the stack: -0.5 and 0.5 for two prints.
    const place = i - (all.length - 1) / 2;
    element.style.zIndex = String(all.length - i);
    return { element, place, toStack: 0, rest: 0 };
  });
  let top = 0;
  let last = -1;

  const stop = [
    onMeasure(() => {
      top = documentTop(row);
      // Offsets ignore transforms, so this works at any point of the animation.
      const centres = prints.map(({ element }) => element.offsetLeft + element.offsetWidth / 2);
      const middle = (centres[0] + centres[centres.length - 1]) / 2;
      prints.forEach((print, i) => {
        // Prints in the stack still peek out a little on either side.
        print.toStack = (middle - centres[i]) * 0.86;
        print.rest = cssNumber(print.element, "--rest");
      });
      last = -1;
    }),
    onUpdate(({ scrollY, viewportHeight, reducedMotion }) => {
      const progress = reducedMotion
        ? 1
        : clamp01((scrollY + viewportHeight * 0.82 - top) / (viewportHeight * 0.45));
      if (progress === last) return;
      last = progress;
      const left = (1 - progress) ** 2;
      for (const { element, place, toStack, rest } of prints) {
        const angle = rest + (place * FAN - rest) * left;
        element.style.transform = `translate3d(${(toStack * left).toFixed(1)}px,${(left * 18).toFixed(1)}px,0) rotate(${angle.toFixed(2)}deg)`;
      }
    }),
  ];

  return () => {
    stop.forEach((unsubscribe) => unsubscribe());
    // Back to the finished row the server rendered.
    for (const { element } of prints) {
      element.style.removeProperty("transform");
      element.style.removeProperty("z-index");
    }
  };
}
