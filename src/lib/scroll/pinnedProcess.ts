import { onMeasure, onUpdate, type Unsubscribe } from "./engine";
import { documentTop, PINNED_CLASS } from "./utils";

const PIN_QUERY = "(min-width: 861px) and (prefers-reduced-motion: no-preference)";

/** Smallest space above and below the content while it is pinned, both together, in pixels. */
const SPARE = 32;

/** Where the section was at the last measure. */
interface Layout {
  pinned: boolean;
  top: number;
  height: number;
  /** How far the page scrolls while the screen is stuck. */
  travel: number;
  width: number;
  viewportHeight: number;
}

/**
 * Runs inline, right after the section. The pin makes the page longer, so it has
 * to be in place before the browser restores the scroll position on a reload.
 * Same rule as `fits` below.
 */
export const pinProcessScript = `
try{var w=document.querySelector(".process-wrap").children;if(matchMedia("${PIN_QUERY}").matches&&Math.max(w[0].offsetHeight,w[1].offsetHeight)+document.querySelector(".site-header").offsetHeight+${SPARE}<=innerHeight)document.documentElement.classList.add("${PINNED_CLASS}")}catch(e){}
`.trim();

/**
 * Holds "How I work" on screen while its steps light up one by one. The section
 * is a tall track with a sticky screen inside; this only decides whether to pin
 * and which step is on. Start it first, so the others measure the final layout.
 */
export function setupPinnedProcess(): Unsubscribe {
  const root = document.documentElement;
  const section = document.querySelector<HTMLElement>("#process");
  const screen = section?.querySelector<HTMLElement>(".process-pin");
  const header = document.querySelector<HTMLElement>(".site-header");
  if (!section || !screen || !header) return () => {};

  const columns = [...section.querySelectorAll<HTMLElement>(".process-wrap > *")];
  const steps = [...section.querySelectorAll<HTMLElement>(".step")];
  const nodes = [...section.querySelectorAll<SVGElement>(".pnode")];
  const query = matchMedia(PIN_QUERY);
  let layout: Layout | null = null;
  const lastFrame = { y: 0, viewportHeight: 0 };
  let current = -1;

  /** The columns are as tall pinned as not, so this never has to undo the pin to measure. */
  function fits() {
    const content = Math.max(...columns.map((column) => column.offsetHeight));
    return query.matches && content + header!.offsetHeight + SPARE <= innerHeight;
  }

  /** Keeps the reader's place when a resize, or the pin itself, moves the section. */
  function keepPlace(before: Layout, after: Layout) {
    const { y, viewportHeight } = lastFrame;
    const belowTop = y + viewportHeight * 0.4 >= before.top;
    const pastEnd = y >= before.top + before.height - before.viewportHeight * 0.4;
    let target = y;
    if (pastEnd) target = y + after.top + after.height - (before.top + before.height);
    else if (before.pinned && after.pinned && y > before.top) {
      target = after.top + ((y - before.top) / before.travel) * after.travel;
    } else if (belowTop) target = after.top - (after.pinned ? 0 : header!.offsetHeight);
    else return;
    scrollTo({ top: target, behavior: "instant" });
  }

  function showStep(index: number) {
    if (index === current) return;
    current = index;
    steps.forEach((step, i) => step.classList.toggle("is-on", i === index));
    nodes.forEach((node, i) => node.classList.toggle("on", i <= index));
  }

  /** The state the server rendered: the graph complete, and no step dimmed. */
  function showAll() {
    current = -1;
    steps.forEach((step, i) => step.classList.toggle("is-on", i === 0));
    nodes.forEach((node) => node.classList.add("on"));
  }

  const stop = [
    onMeasure(() => {
      const before = layout;
      const pinned = fits();
      root.classList.toggle(PINNED_CLASS, pinned);
      layout = {
        pinned,
        top: documentTop(section),
        height: section.offsetHeight,
        travel: Math.max(1, section.offsetHeight - screen.offsetHeight),
        width: innerWidth,
        viewportHeight: innerHeight,
      };
      if (!pinned) showAll();
      if (!before) return;
      const resized = before.width !== layout.width || before.viewportHeight !== layout.viewportHeight;
      if (resized || before.pinned !== pinned) keepPlace(before, layout);
    }),
    onUpdate(({ scrollY, viewportHeight }) => {
      lastFrame.y = scrollY;
      lastFrame.viewportHeight = viewportHeight;
      if (!layout?.pinned) return;
      const step = Math.floor(((scrollY - layout.top) / layout.travel) * steps.length);
      showStep(Math.max(0, Math.min(steps.length - 1, step)));
    }),
  ];

  return () => {
    stop.forEach((unsubscribe) => unsubscribe());
    showAll();
  };
}
