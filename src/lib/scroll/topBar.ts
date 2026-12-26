import { onMeasure, onUpdate, type Unsubscribe } from "./engine";
import { clamp01, documentTop } from "./utils";

/** Scroll distance after which the bar turns smaller and more solid, in pixels. */
const SCROLLED_AFTER = 24;

interface Commit {
  item: HTMLElement;
  section: HTMLElement;
  /** Scroll position a jump to the chapter lands on. */
  landing: number;
  passed: boolean;
}

/** The floating bar's scrolled state, and the chapter dots on its progress line. */
export function setupTopBar(): Unsubscribe {
  const header = document.querySelector<HTMLElement>(".site-header");
  const list = header?.querySelector<HTMLElement>(".commits");
  if (!header || !list) return () => {};

  const commits: Commit[] = [...list.querySelectorAll<HTMLAnchorElement>("a")].flatMap((link) => {
    const section = document.getElementById(link.hash.slice(1));
    return section ? [{ item: link.parentElement!, section, landing: 0, passed: false }] : [];
  });
  const evenly = commits.map(({ item }) => item.style.left);
  let scrolled = false;
  /** Page length the dots were placed for. 0 when they need placing again. */
  let placedFor = 0;

  const stop = [
    onMeasure(() => {
      const barHeight = header.offsetHeight;
      for (const commit of commits) {
        const margin = parseFloat(getComputedStyle(commit.section).scrollMarginTop) || 0;
        commit.landing = Math.max(0, documentTop(commit.section) - margin - barHeight);
      }
      placedFor = 0;
    }),
    onUpdate(({ scrollY, maxScroll }) => {
      if (placedFor !== maxScroll) {
        placedFor = maxScroll;
        for (const { item, landing } of commits) {
          item.style.left = `${(clamp01(landing / maxScroll) * 100).toFixed(2)}%`;
        }
        list.classList.add("placed");
      }
      for (const commit of commits) {
        // A jump can stop a fraction of a pixel early.
        const passed = scrollY + 2 >= Math.min(commit.landing, maxScroll);
        if (passed === commit.passed) continue;
        commit.passed = passed;
        commit.item.classList.toggle("passed", passed);
      }
      if (scrollY > SCROLLED_AFTER !== scrolled) {
        scrolled = !scrolled;
        header.classList.toggle("scrolled", scrolled);
      }
    }),
  ];

  return () => {
    stop.forEach((unsubscribe) => unsubscribe());
    header.classList.remove("scrolled");
    list.classList.remove("placed");
    commits.forEach(({ item }, i) => {
      item.classList.remove("passed");
      item.style.left = evenly[i];
    });
  };
}
