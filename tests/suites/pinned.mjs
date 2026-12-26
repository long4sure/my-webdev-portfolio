/** "How I work" stays on screen while its steps light up, on windows where it fits. */
import { site } from "../../src/content/site.ts";
import { storyState } from "../lib/story.mjs";
import { sleep } from "../lib/tab.mjs";

const NAME = site.chapters.process;
const DOWN = [0.05, 0.25, 0.45, 0.65, 0.85];

const isWhole = (state) =>
  !state.pinned && state.faintest === 1 && state.graphDots === 5 && state.lineIsRight && state.sideways <= 0;

async function checkSteps(tab, check, name) {
  const { sectionTop, travel } = await storyState(tab);
  for (const [direction, places] of [["down", DOWN], ["up", DOWN.toReversed()]]) {
    const steps = [];
    for (const place of places) {
      await tab.scrollTo(sectionTop + place * travel);
      const state = await storyState(tab);
      steps.push(state.step);
      check(`${name}, ${direction}, step ${state.step}: held, fits, line and name right`, state, (s) =>
        s.screenTop === 0 && s.graphDots === s.step && s.contentFits && s.lineIsRight && s.chapter === NAME);
    }
    check(`${name}: steps light up ${direction}`, steps, direction === "down" ? [1, 2, 3, 4, 5] : [5, 4, 3, 2, 1]);
  }
}

async function checkReload(tab, check, name) {
  const before = await storyState(tab);
  await tab.reload();
  await tab.settled();
  const after = await storyState(tab);
  check(`${name}: a reload keeps the place`, { before, after }, () =>
    Math.abs(after.scrollY - before.scrollY) < 3 && after.step === before.step &&
    after.pinned === before.pinned && after.chapter === before.chapter && after.lineIsRight);
}

/** Puts the Toolbox heading near the top of the screen. */
async function scrollToToolbox(tab) {
  const { scrollY, toolboxTop } = await storyState(tab);
  await tab.scrollTo(scrollY + toolboxTop - 200);
}

export async function run({ tab, check }) {
  for (const [width, height, theme] of [[1280, 800, "dark"], [1366, 650, "light"]]) {
    const name = `${width}x${height}`;
    await tab.view(width, height, { theme });
    await tab.open();
    const start = await storyState(tab);
    check(`${name}: pinned for 2.25 screens`, [start.pinned, start.travel, start.sideways], [true, Math.round(height * 2.25), 0]);
    await checkSteps(tab, check, name);
    await tab.scrollTo(start.sectionTop + start.travel / 2);
    await checkReload(tab, check, `${name}, half way`);
    await scrollToToolbox(tab);
    await checkReload(tab, check, `${name}, in the Toolbox`);
  }

  for (const [width, height] of [[861, 1000], [1024, 650], [1920, 1080]]) {
    await tab.view(width, height);
    await tab.open();
    const { sectionTop, travel } = await storyState(tab);
    await tab.scrollTo(sectionTop + travel / 2);
    check(`${width}x${height}: held and fits`, await storyState(tab), (s) =>
      s.pinned && s.screenTop === 0 && s.step === 3 && s.contentFits && s.lineIsRight && s.sideways <= 0);
  }

  // Too narrow or too short: a normal section, with nothing dimmed.
  for (const [width, height] of [[1280, 600], [861, 650], [860, 900], [390, 844]]) {
    await tab.view(width, height);
    await tab.open();
    check(`${width}x${height}: not pinned, all steps shown`, await storyState(tab), isWhole);
  }

  // Resizing while it is held, or further down, keeps the reader's place.
  await tab.view(1280, 800);
  await tab.open();
  const { sectionTop, travel } = await storyState(tab);
  const resize = async (width, height, options) => {
    await tab.view(width, height, options);
    await tab.settled();
    // The steps fade for .35 seconds.
    await sleep(400);
    return storyState(tab);
  };
  await tab.scrollTo(sectionTop + travel / 2);
  check("held, then narrow: not pinned, same chapter", await resize(800, 800), (s) => isWhole(s) && s.chapter === NAME);
  check("wide again: pinned, same chapter", await resize(1280, 800), (s) => s.pinned && s.screenTop === 0 && s.chapter === NAME);
  await tab.scrollTo(sectionTop + travel / 2);
  check("held, then a bit narrower: same step", await resize(1100, 820), (s) => s.pinned && s.step === 3 && s.lineIsRight);

  await resize(1280, 800);
  await scrollToToolbox(tab);
  const inToolbox = await storyState(tab);
  const samePlace = (s) => s.chapter === site.chapters.toolbox && Math.abs(s.toolboxTop - inToolbox.toolboxTop) < 120;
  check("scrolled to the Toolbox", inToolbox.chapter, site.chapters.toolbox);
  check("in the Toolbox, then short: same place", await resize(1280, 600), (s) => !s.pinned && samePlace(s));
  check("in the Toolbox, tall again: same place", await resize(1280, 800), (s) => s.pinned && samePlace(s));

  check("reduced motion, switched on live: not pinned", await resize(1280, 800, { motion: "reduce" }), isWhole);
  check("reduced motion, switched off live: pinned", (await resize(1280, 800)).pinned);

  await tab.javaScript(false);
  await tab.open("/", { javaScript: false });
  check("no JavaScript: not pinned, all steps shown", await tab.run(() => [
    document.documentElement.classList.contains("process-pinned"),
    [...document.querySelectorAll(".step")].every((step) => getComputedStyle(step).opacity === "1"),
    document.querySelectorAll(".pnode.on").length,
  ]), [false, true, 5]);
}
