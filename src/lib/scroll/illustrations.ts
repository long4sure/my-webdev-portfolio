import { createConversions } from "@/components/illustrations/conversionsMotion";
import { createDashboard } from "@/components/illustrations/dashboardMotion";
import type { CreateAnimation } from "@/components/illustrations/motion";
import { createReporting } from "@/components/illustrations/reportingMotion";
import { createReskin } from "@/components/illustrations/reskinMotion";
import type { IllustrationType } from "@/content/site";
import { onMeasure, onUpdate, type Unsubscribe } from "./engine";
import { clamp01, documentTop } from "./utils";

const ANIMATIONS: Record<IllustrationType, CreateAnimation> = {
  dashboard: createDashboard,
  reskin: createReskin,
  conversions: createConversions,
  reporting: createReporting,
};

/** Plays each illustration forward and backward as it scrolls through the screen. */
export function setupIllustrations(): Unsubscribe {
  const items = [...document.querySelectorAll<HTMLElement>("[data-illo]")].flatMap((figure) => {
    const svg = figure.querySelector("svg");
    const create = ANIMATIONS[figure.dataset.illo as IllustrationType];
    return svg && create ? [{ figure, animate: create(svg), top: 0, last: -1 }] : [];
  });

  const stop = [
    onMeasure(() => {
      for (const item of items) item.top = documentTop(item.figure);
    }),
    onUpdate(({ scrollY, viewportHeight, reducedMotion }) => {
      for (const item of items) {
        const progress = reducedMotion
          ? 1
          : clamp01((scrollY + viewportHeight * 0.92 - item.top) / (viewportHeight * 0.62));
        if (progress === item.last) continue;
        // Skip tiny steps, but always reach the very start and end.
        const atEnd = progress === 0 || progress === 1;
        if (!atEnd && Math.abs(progress - item.last) < 0.002) continue;
        item.last = progress;
        item.animate(progress);
      }
    }),
  ];

  return () => {
    stop.forEach((unsubscribe) => unsubscribe());
    // Back to the finished state the server rendered.
    for (const item of items) item.animate(1);
  };
}
