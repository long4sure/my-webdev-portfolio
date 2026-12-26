/** The two graduation photos: a stack that spreads into a row with the scroll. */
import { site } from "../../src/content/site.ts";

const transforms = (tab) =>
  tab.run(() => [...document.querySelectorAll(".print")].map((print) => {
    const { a, b, e, f } = new DOMMatrix(getComputedStyle(print).transform);
    return [a, b, e, f].map((value) => Math.round(value * 100) / 100 + 0);
  }));

/** Puts the photos at a height on the screen: 0 is the top, 1 the bottom. */
async function photosAt(tab, height) {
  await tab.run((part) => {
    const top = document.querySelector(".prints").getBoundingClientRect().top + scrollY;
    window.scrollTo({ top: top - innerHeight * part, behavior: "instant" });
  }, height);
  await tab.drawn();
}

const lift = (tab, wanted) =>
  tab.until((y) => Math.abs(new DOMMatrix(getComputedStyle(document.querySelector(".print-frame")).transform).f - y) < 0.1, wanted);

export async function run({ tab, check }) {
  await tab.beforeLoad(() => {
    window.shifted = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.shifted += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await tab.view(1280, 800);
  await tab.open();
  check("every photo has its description",
    await tab.run(() => [...document.querySelectorAll(".print img")].map((image) => image.alt)),
    site.about.photos.map(({ alt }) => alt));

  const before = await tab.run(() => [document.body.offsetHeight, window.shifted]);
  await photosAt(tab, 0.95);
  const stack = await transforms(tab);
  await photosAt(tab, 0.3);
  check("they load", await tab.until(() => [...document.querySelectorAll(".print img")].every((image) => image.naturalWidth > 0)));
  const row = await transforms(tab);
  check("the stack spreads into a row", { stack, row }, () => JSON.stringify(stack) !== JSON.stringify(row));
  check("loading them moves nothing", await tab.run(() => [document.body.offsetHeight, window.shifted]),
    ([height, shifted]) => height === before[0] && shifted - before[1] < 0.001);

  const { x, y } = await tab.middle(".print");
  await tab.moveMouse(x, y);
  check("a photo lifts under the mouse", await lift(tab, -8));
  await tab.moveMouse(5, 400);
  check("and goes back", await lift(tab, 0));

  await photosAt(tab, 0.6);
  const halfway = await transforms(tab);
  await tab.reload();
  await tab.settled();
  check("a reload half way looks the same", await transforms(tab), halfway);

  await photosAt(tab, 0.95);
  await tab.view(1280, 800, { motion: "reduce" });
  await tab.drawn();
  check("reduced motion, switched on live: the finished row", await transforms(tab), row);

  for (const width of [320, 700, 861, 1024]) {
    await tab.view(width, 800, { theme: "dark" });
    await tab.drawn();
    check(`${width}: nothing sticks out, and the portrait stays the biggest`, await tab.run(() => [
      document.documentElement.scrollWidth <= innerWidth,
      document.querySelector(".print").offsetWidth < document.querySelector(".portrait").offsetWidth,
    ]), [true, true]);
  }

  await tab.view(1280, 800);
  await tab.javaScript(false);
  await tab.open("/", { javaScript: false });
  check("no JavaScript: the finished row", await transforms(tab), row);
}
