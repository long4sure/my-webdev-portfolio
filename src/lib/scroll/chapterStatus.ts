import { onMeasure, onUpdate, type Unsubscribe } from "./engine";
import { clamp01, documentTop } from "./utils";

/** Two glow colours per chapter, by section id. */
const GLOW_COLOURS: Record<string, [string, string]> = {
  intro: ["#3A47C9", "#E8A317"],
  about: ["#5B3FD1", "#E8A317"],
  value: ["#3A47C9", "#1FA39A"],
  payments: ["#3A47C9", "#3CC59A"],
  insurance: ["#0F7C6E", "#F25C54"],
  conversions: ["#E8A317", "#F25C54"],
  reporting: ["#3A47C9", "#7C8AA5"],
  process: ["#5B3FD1", "#3A47C9"],
  build: ["#E8A317", "#5B3FD1"],
  toolbox: ["#1FA39A", "#3A47C9"],
  contact: ["#E8A317", "#3A47C9"],
};

let currentChapterId = "";

/** Section id of the chapter on screen. */
export const getCurrentChapterId = () => currentChapterId;

/** Header progress line, current chapter name in the menu button, and glow colours. */
export function setupChapterStatus(): Unsubscribe {
  const progress = document.querySelector<HTMLElement>(".progress");
  const label = document.querySelector<HTMLElement>(".now-label");
  const glowSets = [...document.querySelectorAll<HTMLElement>(".gset")];
  const sections = [...document.querySelectorAll<HTMLElement>("[data-chapter]")];
  if (!progress || !label || glowSets.length !== 2 || !sections.length) return () => {};

  const defaultLabel = label.textContent;
  let tops: number[] = [];
  let current = -1;
  let activeSet = 0;

  /** Colours the hidden glow set, then fades it in over the other one. */
  function showGlow(id: string) {
    const [first, second] = GLOW_COLOURS[id] ?? GLOW_COLOURS.intro;
    const next = glowSets[1 - activeSet];
    next.style.setProperty("--g1", first);
    next.style.setProperty("--g2", second);
    glowSets[activeSet].classList.remove("on");
    next.classList.add("on");
    activeSet = 1 - activeSet;
  }

  const stop = [
    onMeasure(() => {
      tops = sections.map(documentTop);
    }),
    onUpdate(({ scrollY, viewportHeight, maxScroll }) => {
      progress.style.transform = `scaleX(${clamp01(scrollY / maxScroll).toFixed(4)})`;

      const probe = scrollY + viewportHeight * 0.4;
      const index = Math.max(0, tops.findLastIndex((top) => probe >= top));
      if (index === current) return;
      current = index;
      currentChapterId = sections[index].id;
      label.textContent = sections[index].dataset.chapter || defaultLabel;
      showGlow(sections[index].id);
    }),
  ];

  return () => {
    stop.forEach((unsubscribe) => unsubscribe());
    progress.style.transform = "";
    label.textContent = defaultLabel;
    glowSets.forEach((set, i) => {
      set.removeAttribute("style");
      set.classList.toggle("on", i === 0);
    });
  };
}
