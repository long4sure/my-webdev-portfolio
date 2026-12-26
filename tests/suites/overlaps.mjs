/** Nothing covers anything else, or sticks out of the screen, from small phones to big monitors. */
import { BUG_IDS, findBug, storyState } from "../lib/story.mjs";

const SIZES = [[320, 568], [360, 740], [390, 844], [768, 1024], [861, 560], [1280, 800], [1366, 500], [1920, 1080]];

/** Compares the wanted elements with all text, controls and pictures on the page. */
const findOverlaps = (tab, wanted) =>
  tab.run((selector) => {
    const ignored = "script, style, .site-header, .toast, .boot, .skip, .palette, .bug, .finale, .confetti";
    const others = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.data.trim() || node.parentElement.closest(ignored)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const box of range.getClientRects()) others.push([box, node.data.trim().slice(0, 30)]);
    }
    const things = "a, button, input, textarea, img, .print, .value, .illo, .portrait, .contact-form, .chip, .step, .marquee, .rail .node, .rail .feature, .trunk";
    for (const element of document.querySelectorAll(`main :is(${things}), footer :is(a, button)`)) {
      if (!element.closest(ignored)) others.push([element.getBoundingClientRect(), element.className.baseVal ?? element.className]);
    }
    const found = [];
    for (const element of document.querySelectorAll(selector)) {
      const box = element.getBoundingClientRect();
      const name = element.dataset.bug ?? element.className;
      if (box.left < 0 || box.right > innerWidth) found.push(`${name} is off the screen`);
      for (const [other, what] of others) {
        if (!other.width || !other.height) continue;
        if (other.left < box.right && other.right > box.left && other.top < box.bottom && other.bottom > box.top) {
          found.push(`${name} covers ${what}`);
        }
      }
    }
    return found;
  }, wanted);

export async function run({ tab, check }) {
  for (const [width, height] of SIZES) {
    const name = `${width}x${height}`;
    await tab.view(width, height, { motion: "reduce" });
    await tab.open();
    check(`${name}: the bugs cover nothing`, await findOverlaps(tab, ".bug"), []);
    check(`${name}: no sideways scrolling`, await tab.run(() => document.documentElement.scrollWidth <= innerWidth));
    check(`${name}: the branch line fits the headings`, (await storyState(tab)).lineIsRight);
    check(`${name}: the headline is clear of the photo`, await tab.run(() => {
      const photo = document.querySelector(".portrait").getBoundingClientRect();
      return [...document.querySelectorAll(".ch")].every((letter) => {
        const { right, bottom, top } = letter.getBoundingClientRect();
        return right <= innerWidth && (right <= photo.left || bottom <= photo.top || top >= photo.bottom);
      });
    }));
  }

  // The finish card appears where the last bug was, so it has to fit in five places.
  for (const [width, height, theme] of [[1280, 800, "dark"], [390, 844, "light"]]) {
    await tab.view(width, height, { theme });
    for (const last of BUG_IDS) {
      await tab.open();
      await tab.run((ids) => localStorage.setItem("bugs-squashed", JSON.stringify(ids)), BUG_IDS.filter((id) => id !== last));
      await tab.open();
      const { x, y } = await findBug(tab, last);
      await tab.click(x, y);
      await tab.settled();
      const name = `${width}, card at ${last}`;
      check(`${name}: covers nothing`, await findOverlaps(tab, ".finale"), []);
      check(`${name}: on the screen`, await tab.run(() => {
        const { top, bottom } = document.querySelector(".finale").getBoundingClientRect();
        return top >= document.querySelector(".bar").getBoundingClientRect().bottom && bottom <= innerHeight;
      }));
      check(`${name}: the line moves along`, await storyState(tab), (s) => s.lineIsRight && s.sideways <= 0);
    }
  }
}
