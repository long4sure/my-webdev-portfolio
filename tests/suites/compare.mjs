/** The "This site" chapter and its before and after slider. */
import { site } from "../../src/content/site.ts";
import { sleep } from "../lib/tab.mjs";

const { build, chapters } = site;

/** Where the line is, in percent of the picture, and what the slider says. */
const state = (tab) =>
  tab.run(() => {
    const box = (selector) => document.querySelector(selector).getBoundingClientRect();
    const frame = box(".compare-frame");
    const input = document.querySelector(".compare input");
    return {
      line: Math.round(((box(".compare-line").left - frame.left) / frame.width) * 100),
      /** The right edge of the old site's window. */
      edge: Math.round(((box(".shot.before").right - frame.left) / frame.width) * 100),
      /** The picture inside the window must not move along. */
      still: Math.abs(box(".shot.before img").left - frame.left) < 1,
      value: Math.round(Number(input.value)),
      says: input.getAttribute("aria-valuetext"),
    };
  });

const at = (percent) => ({
  line: percent, edge: percent, still: true, value: percent,
  says: build.compare.position.replace("{percent}", percent),
});

/** A place on the picture, in parts of its width and height. */
const place = (tab, across, down = 0.5) =>
  tab.run((x, y) => {
    const { left, top, width, height } = document.querySelector(".compare-frame").getBoundingClientRect();
    return { x: left + width * x, y: top + height * y };
  }, across, down);

/** Waits until the small first move is over, so it cannot disturb a check. */
const nudgeDone = (tab) =>
  tab.until(() => {
    const card = document.querySelector(".compare");
    return card.classList.contains("nudge") && document.querySelector(".compare-frame").getAnimations().length === 0;
  });

async function mouseDrag(tab, from, to, down) {
  const start = await place(tab, from, down);
  const end = await place(tab, to, down);
  const send = (type, x) => tab.send("Input.dispatchMouseEvent", { type, x, y: start.y, button: "left", buttons: 1, clickCount: 1 });
  await send("mousePressed", start.x);
  for (let i = 1; i <= 8; i++) await send("mouseMoved", start.x + ((end.x - start.x) * i) / 8);
  await send("mouseReleased", end.x);
  await tab.drawn();
}

/** Moves a finger by a distance in pixels, from a place on the picture. */
async function swipe(tab, right, down, across = 0.5, below = 0.5) {
  const { x, y } = await place(tab, across, below);
  const send = (type, touchPoints) => tab.send("Input.dispatchTouchEvent", { type, touchPoints });
  await send("touchStart", [{ x, y }]);
  for (let i = 1; i <= 10; i++) {
    await send("touchMove", [{ x: x + (right * i) / 10, y: y + (down * i) / 10 }]);
    await sleep(16);
  }
  await send("touchEnd", []);
  await tab.settled();
}

async function checkChapter(tab, check) {
  check("the chapter is between How I work and Toolbox", await tab.run(() =>
    [...document.querySelectorAll("[data-chapter]")].map((section) => section.id).slice(-4)), ["process", "build", "toolbox", "contact"]);
  const text = (selector) => tab.run((wanted) => [...document.querySelectorAll(`#build ${wanted}`)].map((item) => item.textContent), selector);
  check("title and intro", [...(await text("h2")), ...(await text(".lede"))], [build.title, build.intro]);
  check("steps", await text(".timeline .what"), build.steps.map(({ title }) => title));
  check("results", await text(".results li"), build.results.map(({ value, label }) => `${value} ${label}`));
  check("links", await tab.run(() => [...document.querySelectorAll("#build .actions a")].map((link) => link.href)), build.links.map(({ href }) => href));
  check("its name is in the footer", await tab.text('.site-footer a[href="#build"]'), chapters.build);

  await tab.run(() => {
    location.hash = "build";
  });
  await tab.settled();
  check("its name is in the bar", await tab.text(".now-label"), chapters.build);
  check("its own background colours", await tab.run(() => document.querySelector(".gset.on").style.getPropertyValue("--g1") !== ""));
}

export async function run({ tab, check }) {
  await tab.beforeLoad(() => {
    window.nudges = 0;
    window.shifted = 0;
    addEventListener("animationstart", ({ animationName }) => {
      if (animationName === "nudge") window.nudges++;
    });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.shifted += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
  });

  for (const [width, height, theme] of [[1280, 800, "dark"], [768, 1024, "light"], [390, 844, "light"]]) {
    await tab.view(width, height, { theme });
    await tab.open();
    const before = await tab.run(() => [document.body.offsetHeight, window.shifted]);
    check(`${width}: the pictures wait until they are needed`, await tab.run(() =>
      performance.getEntriesByType("resource").filter(({ name }) => name.includes("/site-")).length), 0);

    await tab.scrollToMiddle(".compare");
    // Seen while it moves: the handle goes a little to the left.
    const least = await tab.run(async () => {
      const frame = document.querySelector(".compare-frame").getBoundingClientRect();
      let smallest = 100;
      for (const end = performance.now() + 1700; performance.now() < end; ) {
        const { left } = document.querySelector(".compare-line").getBoundingClientRect();
        smallest = Math.min(smallest, ((left - frame.left) / frame.width) * 100);
        await new Promise(requestAnimationFrame);
      }
      return smallest;
    });
    check(`${width}: the handle moves a little by itself`, least, (percent) => percent > 40 && percent < 46);
    check(`${width}: and comes back to the middle`, await state(tab), at(50));
    await tab.scrollTo(0);
    await tab.scrollToMiddle(".compare");
    await sleep(500);
    check(`${width}: only once`, await tab.run(() => window.nudges), 1);

    const screen = width <= 520 ? "phone" : "desktop";
    check(`${width}: both pictures load, for a ${screen}`, await tab.until((name) =>
      [...document.querySelectorAll(".shot img")].every((image) => image.naturalWidth > 0 && image.currentSrc.includes(`-${name}-`)), screen));
    check(`${width}: loading them moves nothing`, await tab.run(() => [document.body.offsetHeight, window.shifted]),
      ([length, shifted]) => length === before[0] && shifted - before[1] < 0.001);
    check(`${width}: as big as each other`, await tab.run(() => {
      const [one, two] = [...document.querySelectorAll(".shot img")].map((image) => image.getBoundingClientRect());
      return Math.abs(one.width - two.width) < 1 && Math.abs(one.height - two.height) < 1;
    }));

    await mouseDrag(tab, 0.5, 0.2);
    check(`${width}: drag to the left`, await state(tab), at(20));
    await mouseDrag(tab, 0.2, 0.9);
    check(`${width}: drag to the right`, await state(tab), at(90));
    await mouseDrag(tab, 0.3, 0.6, 0.1);
    check(`${width}: drag from the picture, far from the handle`, await state(tab), at(60));
    await mouseDrag(tab, 0.6, 1.2);
    check(`${width}: past the edge stops at the edge`, await state(tab), at(100));
  }

  // Keyboard
  await tab.view(1280, 800);
  await tab.open();
  await checkChapter(tab, check);
  await tab.scrollToMiddle(".compare");
  await nudgeDone(tab);
  await tab.focus(".compare input");
  await tab.press("ArrowRight");
  await tab.press("ArrowRight");
  check("right arrow, twice", await state(tab), at(52));
  await tab.press("ArrowLeft");
  check("left arrow", await state(tab), at(51));
  check("keyboard focus shows on the card", await tab.run(() => getComputedStyle(document.querySelector(".compare")).outlineStyle), "solid");
  const { nodes } = await tab.send("Accessibility.getFullAXTree");
  const slider = nodes.find((node) => node.role?.value === "slider");
  check("screen readers get a named slider with its position",
    [slider?.name?.value, slider?.value?.value], [build.compare.aria, 51]);

  // Touch
  await tab.view(390, 844, { touch: true });
  await tab.open();
  await tab.scrollToMiddle(".compare");
  await nudgeDone(tab);
  const start = await tab.run(() => scrollY);
  await swipe(tab, 0, -200);
  check("a finger that moves up scrolls the page", (await tab.run(() => scrollY)) - start, (distance) => distance > 100);
  check("and leaves the handle alone", await state(tab), at(50));
  await tab.scrollToMiddle(".compare");
  const middle = await tab.run(() => scrollY);
  await swipe(tab, 70, 0);
  check("a finger that moves sideways drags the handle", (await state(tab)).line, (line) => line > 65 && line < 80);
  check("and the page stays", await tab.run(() => scrollY), middle);

  // Safari on iPhone only drags a range input by its handle, so the picture has to do it.
  check("touches go to the picture, not to the range input", await tab.run(() => {
    const { left, top } = document.querySelector(".compare-frame").getBoundingClientRect();
    return [getComputedStyle(document.querySelector(".compare input")).pointerEvents,
      getComputedStyle(document.querySelector(".compare-frame")).touchAction,
      document.elementFromPoint(left + 30, top + 60).closest(".compare-frame") !== null];
  }), ["none", "pan-y", true]);
  const width = await tab.run(() => document.querySelector(".compare-frame").getBoundingClientRect().width);
  await swipe(tab, width * 0.3, 0, 0.1, 0.2);
  check("a finger far from the handle drags it too", (await state(tab)).line, (line) => Math.abs(line - 40) <= 1);
  const before = await state(tab);
  const from = await tab.run(() => scrollY);
  await swipe(tab, 8, -200, 0.8, 0.6);
  check("a finger far from the handle that moves up scrolls the page", (await tab.run(() => scrollY)) - from, (distance) => distance > 100);
  check("and leaves the handle alone too", await state(tab), before);

  // Reduced motion
  await tab.view(1280, 800, { motion: "reduce" });
  await tab.open();
  await tab.scrollToMiddle(".compare");
  await sleep(600);
  check("reduced motion: the handle keeps still", [await tab.run(() => window.nudges), await state(tab)], [0, at(50)]);
  await mouseDrag(tab, 0.5, 0.3);
  check("reduced motion: dragging works", await state(tab), at(30));

  await tab.javaScript(false);
  for (const [width, height] of [[1280, 800], [390, 844]]) {
    await tab.view(width, height);
    await tab.open("/", { javaScript: false });
    check(`${width}, no JavaScript: both pictures in full, with their labels`, await tab.run(() => {
      const shots = [...document.querySelectorAll(".shot")].map((shot) => {
        const picture = shot.querySelector("img").getBoundingClientRect();
        const label = shot.querySelector("figcaption").getBoundingClientRect();
        return { picture, label, name: shot.textContent };
      });
      const [one, two] = shots.map(({ picture }) => picture);
      return [
        shots.map(({ name }) => name),
        one.right <= two.left || one.bottom <= two.top,
        shots.every(({ picture, label }) => label.left >= picture.left && label.right <= picture.right && label.bottom <= picture.bottom),
        getComputedStyle(document.querySelector(".compare input")).display,
      ];
    }), [[build.compare.before.label, build.compare.after.label], true, true, "none"]);
  }
}
