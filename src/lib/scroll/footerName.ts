import { onMeasure, onUpdate, type Unsubscribe } from "./engine";
import { clamp01, documentTop } from "./utils";

/** Fills the name in the footer from left to right as the page reaches its end. */
export function setupFooterName(): Unsubscribe {
  const name = document.querySelector<HTMLElement>(".footer-name");
  const fill = name?.querySelector<HTMLElement>(".name-fill");
  const solid = name?.querySelector<SVGElement>(".name-solid");
  if (!name || !fill || !solid) return () => {};

  let top = 0;
  let height = 0;
  let last = -1;

  const stop = [
    onMeasure(() => {
      top = documentTop(name);
      height = name.offsetHeight;
    }),
    onUpdate(({ scrollY, viewportHeight, maxScroll, reducedMotion }) => {
      // From a sliver of the name showing, to just before the end of the page.
      const start = top + height * 0.15 - viewportHeight;
      const end = maxScroll - 8;
      const progress = reducedMotion ? 1 : clamp01((scrollY - start) / Math.max(1, end - start));
      if (progress === last) return;
      last = progress;
      // The window slides in while the name inside it stays put.
      const hidden = ((1 - progress) * 100).toFixed(2);
      fill.style.transform = `translate3d(-${hidden}%,0,0)`;
      solid.style.transform = `translate3d(${hidden}%,0,0)`;
    }),
  ];

  return () => {
    stop.forEach((unsubscribe) => unsubscribe());
    fill.style.removeProperty("transform");
    solid.style.removeProperty("transform");
  };
}
