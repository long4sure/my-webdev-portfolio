import { formatStat } from "@/lib/formatStat";
import { onUpdate, type Unsubscribe } from "./engine";

const DURATION = 1800;

/**
 * Counts the hero stats up once, as they fade in after the opening sequence.
 * The server renders the final numbers, so they stay put when the fade has
 * already finished, the hero is off screen, or reduced motion is on.
 */
export function setupHeroStats(): Unsubscribe {
  const list = document.querySelector<HTMLElement>(".stats");
  const numbers = [...document.querySelectorAll<HTMLElement>(".stat-number")];
  // With reduced motion, the CSS has no fade here at all.
  const fade = list?.getAnimations()[0];
  if (!list || !fade || fade.playState === "finished") return () => {};
  if (list.getBoundingClientRect().bottom < 0) return () => {};

  const stats = numbers.map((element) => ({
    element,
    value: Number(element.dataset.value),
    suffix: element.dataset.suffix ?? "",
  }));
  const fadeDelay = Number(fade.effect?.getTiming().delay ?? 0);
  let frameId = 0;

  function show(progress: number) {
    const eased = progress >= 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    for (const { element, value, suffix } of stats) {
      element.textContent = formatStat(Math.round(eased * value), suffix);
    }
  }

  function finish() {
    cancelAnimationFrame(frameId);
    show(1);
  }

  // The fade's own clock keeps the count in step with it.
  const start = performance.now() - Math.max(0, Number(fade.currentTime ?? 0) - fadeDelay);
  const wait = Math.max(0, fadeDelay - Number(fade.currentTime ?? 0));
  function step() {
    const progress = (performance.now() - start - wait) / DURATION;
    show(Math.min(1, Math.max(0, progress)));
    if (progress < 1) frameId = requestAnimationFrame(step);
  }
  step();

  const stop = onUpdate(({ reducedMotion }) => {
    if (reducedMotion) finish();
  });
  return () => {
    stop();
    finish();
  };
}
