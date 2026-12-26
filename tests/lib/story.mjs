/** Questions several suites ask about the page. */

/** The branch line, and "How I work" while it is pinned. */
export const storyState = (tab) =>
  tab.run(() => {
    const box = (element) => element.getBoundingClientRect();
    const find = (selector) => document.querySelector(selector);
    /** Middle of a heading's first line on the screen. */
    const lineMiddle = (heading) => {
      const { top, height } = box(heading);
      return top + Math.min(height, parseFloat(getComputedStyle(heading).lineHeight)) / 2;
    };
    const pinned = document.documentElement.classList.contains("process-pinned");
    const section = find("#process");
    const screen = find(".process-pin");
    const steps = [...document.querySelectorAll(".step")];
    const columns = [...document.querySelectorAll(".process-wrap > *")].map(box);

    const nodes = [...document.querySelectorAll('.rail .node[r="6.5"]')].map((node) => box(node).top + box(node).height / 2);
    const distances = [...document.querySelectorAll("[data-commit]")].map((heading) =>
      Math.min(...nodes.map((node) => Math.abs(node - lineMiddle(heading)))),
    );
    const pinNode = find(".pin-rail .node");
    const trunk = box(find(".trunk"));

    return {
      pinned,
      scrollY: Math.round(scrollY),
      sectionTop: Math.round(box(section).top + scrollY),
      /** How far the page scrolls while the section is held. */
      travel: section.offsetHeight - screen.offsetHeight,
      /** 0 while the section is held. */
      screenTop: Math.round(box(screen).top),
      /** The step that is lit, from 1. */
      step: steps.findIndex((step) => step.classList.contains("is-on")) + 1,
      graphDots: document.querySelectorAll(".pnode.on").length,
      faintest: Math.min(...steps.map((step) => Number(getComputedStyle(step).opacity))),
      contentFits:
        Math.min(...columns.map(({ top }) => top)) >= box(find(".bar")).bottom - 1 &&
        Math.max(...columns.map(({ bottom }) => bottom)) <= innerHeight,
      /** Every heading has its dot, and the line ends at the last heading. */
      lineIsRight:
        Math.max(...distances) <= 1 &&
        Math.abs(trunk.bottom - lineMiddle(find("#contact h2"))) <= 1.5 &&
        (!pinNode || Math.abs(box(pinNode).left + box(pinNode).width / 2 - (trunk.left + 1)) <= 1),
      chapter: find(".now-label").textContent,
      toolboxTop: Math.round(box(find("#toolbox h2")).top),
      sideways: document.documentElement.scrollWidth - innerWidth,
    };
  });

export const BUG_IDS = ["about", "value", "conversions", "toolbox", "contact"];

/** Scrolls to a bug, and says where it is and if anything covers it. */
export async function findBug(tab, id) {
  await tab.scrollToMiddle(`.bug[data-bug="${id}"]`);
  return tab.run((bugId) => {
    const bug = document.querySelector(`.bug[data-bug="${bugId}"]`);
    const { left, top, width, height } = bug.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    return { x, y, width, height, onTop: document.elementFromPoint(x, y)?.closest(".bug") === bug };
  }, id);
}

export const bugCounter = (tab) => tab.run(() => document.querySelector(".bug-count")?.textContent ?? "");
export const toast = (tab) => tab.run(() => document.querySelector(".toast.show")?.textContent ?? "");

/** Clears what the visitor has saved, and opens the page again. */
export async function startFresh(tab) {
  await tab.open();
  await tab.run(() => localStorage.clear());
  await tab.open();
}
