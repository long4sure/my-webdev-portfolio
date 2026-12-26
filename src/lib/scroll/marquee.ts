import { onMeasure, onUpdate, type Unsubscribe } from "./engine";
import { documentTop } from "./utils";

/** Starts the marquee at the screen edge and slides its rows in opposite directions. */
export function setupMarquee(): Unsubscribe {
  const marquee = document.querySelector<HTMLElement>(".marquee");
  if (!marquee) return () => {};
  const rows = [...marquee.querySelectorAll<HTMLElement>(".marquee-row")].map((element) => ({
    element,
    direction: Number(element.dataset.dir),
  }));
  let top = 0;
  let height = 0;

  const stop = [
    onMeasure(() => {
      marquee.style.marginLeft = "0px";
      marquee.style.marginLeft = `${-marquee.getBoundingClientRect().left}px`;
      top = documentTop(marquee);
      height = marquee.offsetHeight;
    }),
    onUpdate(({ scrollY, viewportHeight, reducedMotion }) => {
      const screenTop = top - scrollY;
      if (screenTop >= viewportHeight + 100 || screenTop + height <= -100) return;
      const travel = (reducedMotion ? 300 : viewportHeight - screenTop) * 0.35;
      for (const { element, direction } of rows) {
        const x = direction < 0 ? -travel : travel - 900;
        element.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      }
    }),
  ];

  return () => {
    stop.forEach((unsubscribe) => unsubscribe());
    marquee.style.marginLeft = "";
    for (const { element } of rows) element.style.transform = "";
  };
}
