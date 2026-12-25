import { onMeasure, onUpdate, type Unsubscribe } from "./engine";
import { clamp01, documentTop } from "./utils";

/** Fills in the About statement word by word, and wipes chapter headings into view. */
export function setupTextReveal(): Unsubscribe {
  const root = document.documentElement;
  const statement = document.querySelector<HTMLElement>(".about-statement");
  const words = [...document.querySelectorAll<HTMLElement>(".about-statement .w")];
  const headings = [...document.querySelectorAll<HTMLElement>(".chapter:not(.hero) h2")];

  const opacities: number[] = words.map(() => -1);
  let statementTop = 0;
  let statementHeight = 0;
  let pending = headings.map((heading) => ({ heading, top: 0 }));

  const stop = [
    onMeasure(() => {
      if (statement) {
        statementTop = documentTop(statement);
        statementHeight = statement.offsetHeight;
      }
      for (const item of pending) item.top = documentTop(item.heading);
    }),
    onUpdate(({ scrollY, viewportHeight, reducedMotion }) => {
      const progress = reducedMotion
        ? 1
        : clamp01(
            (scrollY + viewportHeight * 0.85 - statementTop) /
              (viewportHeight * 0.5 + statementHeight * 0.5),
          );
      const filled = progress * (words.length + 3);
      words.forEach((word, i) => {
        const opacity = Math.round((0.16 + 0.84 * clamp01(filled - i)) * 20) / 20;
        if (opacity === opacities[i]) return;
        opacities[i] = opacity;
        word.style.opacity = String(opacity);
      });

      if (pending.length) {
        pending = pending.filter(({ heading, top }) => {
          if (top - scrollY >= viewportHeight * 0.86) return true;
          heading.classList.add("in");
          return false;
        });
      }

      // Last, so text already on screen when the page loads never blinks out.
      if (root.classList.contains("js-reveal") === reducedMotion) {
        root.classList.toggle("js-reveal", !reducedMotion);
      }
    }),
  ];

  return () => {
    stop.forEach((unsubscribe) => unsubscribe());
    root.classList.remove("js-reveal");
    words.forEach((word) => word.style.removeProperty("opacity"));
    headings.forEach((heading) => heading.classList.remove("in"));
  };
}
