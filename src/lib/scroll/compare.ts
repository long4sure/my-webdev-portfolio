import { onMeasure, onUpdate, type Unsubscribe } from "./engine";
import { documentTop } from "./utils";

/** Moves the before and after handle a little, once, the first time it is well in view. The CSS has the movement. */
export function setupCompare(): Unsubscribe {
  const card = document.querySelector<HTMLElement>(".compare");
  if (!card) return () => {};
  let middle = 0;
  let done = false;

  const stop = [
    onMeasure(() => {
      middle = documentTop(card) + card.offsetHeight / 2;
    }),
    onUpdate(({ scrollY, viewportHeight, reducedMotion }) => {
      if (done || reducedMotion) return;
      const place = (middle - scrollY) / viewportHeight;
      if (place < 0.2 || place > 0.75) return;
      done = true;
      card.classList.add("nudge");
    }),
  ];

  return () => {
    stop.forEach((unsubscribe) => unsubscribe());
    card.classList.remove("nudge");
  };
}
