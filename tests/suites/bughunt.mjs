/** The bug hunt and the tab title, with a mouse and by touch. */
import { site } from "../../src/content/site.ts";
import { BUG_IDS, bugCounter, findBug, startFresh, toast } from "../lib/story.mjs";

const { bugs, awayTitle, awayTitleNoBugs } = site.extras;
const progress = (count) => bugs.progress.replace("{count}", count).replace("{total}", BUG_IDS.length);
const bugsLeft = (tab) => tab.run(() => document.querySelectorAll(".bug:not(.squashed)").length);

async function hunt(tab, check, name, hit) {
  await startFresh(tab);
  check(`${name}: five bugs and no counter at first`, [await bugsLeft(tab), await bugCounter(tab)], [5, ""]);
  check(`${name}: hidden from screen readers and the Tab key`, await tab.run(() =>
    [...document.querySelectorAll(".bug")].every((bug) => bug.ariaHidden === "true" && bug.tabIndex === -1 && !bug.querySelector("a, button, [tabindex]"))));

  for (const [i, id] of BUG_IDS.entries()) {
    const bug = await findBug(tab, id);
    check(`${name}: ${id} can be hit, at least 40 px`, bug, (b) => b.onTop && b.width >= 40 && b.height >= 40);
    const place = await tab.run(() => scrollY);
    await hit(bug);
    check(`${name}: ${id} counts`, [await toast(tab), await bugCounter(tab)], [progress(i + 1), progress(i + 1)]);
    // The last one opens the card, which may scroll into view.
    if (i < 4) check(`${name}: the page does not move`, await tab.run(() => scrollY), place);
    if (i === 2) {
      await tab.reload();
      check(`${name}: a reload keeps the score`, [await bugCounter(tab), await bugsLeft(tab)], [progress(3), 2]);
    }
    check(`${name}: the card comes only after the last`, await tab.exists(".finale"), i === 4);
  }

  check(`${name}: card text`, await tab.text(".finale"), (text) => text.includes(bugs.finaleTitle) && text.includes(bugs.finaleText));
  check(`${name}: confetti that cannot be clicked`, await tab.run(() => {
    const confetti = document.querySelector(".confetti");
    return [confetti.children.length > 0, getComputedStyle(confetti).pointerEvents];
  }), [true, "none"]);
}

const setHidden = (tab, hidden) =>
  tab.run((value) => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => value });
    document.dispatchEvent(new Event("visibilitychange"));
    return document.title;
  }, hidden);

export async function run({ tab, check }) {
  await tab.view(1280, 800);
  await hunt(tab, check, "mouse", ({ x, y }) => tab.click(x, y));
  await tab.press("Escape");
  check("mouse: Esc closes the card", await tab.exists(".finale"), false);
  await tab.scrollTo(1e6);
  await tab.clickOn(".footer-extras .footer-button");
  check("mouse: the footer button brings them back", [await bugsLeft(tab), await bugCounter(tab)], [5, ""]);

  await tab.view(390, 844, { theme: "dark", touch: true });
  await hunt(tab, check, "touch", ({ x, y }) => tab.tap(x, y));
  await tab.settled();
  const button = await tab.middle(".finale .btn");
  await tab.tap(button.x, button.y);
  check("touch: the card's button brings them back", [await bugsLeft(tab), await bugCounter(tab)], [5, ""]);

  await tab.view(1280, 800, { motion: "reduce" });
  await startFresh(tab);
  check("the title calls visitors back", await setHidden(tab, true), awayTitle);
  check("and is restored", await setHidden(tab, false), site.meta.title);
  check("reduced motion: the bugs keep still", await tab.run(() => document.querySelector(".bug svg").getAnimations().length), 0);
  for (const id of BUG_IDS) {
    const { x, y } = await findBug(tab, id);
    await tab.click(x, y);
  }
  check("reduced motion: the hunt works, without confetti", await tab.run(() => [
    document.querySelector(".finale") !== null, getComputedStyle(document.querySelector(".confetti")).display,
  ]), [true, "none"]);
  check("the title once all are squashed", await setHidden(tab, true), awayTitleNoBugs);

  await tab.run(() => localStorage.setItem("bugs-squashed", '{"x":1}'));
  await tab.open();
  check("damaged saved data is ignored", await bugsLeft(tab), 5);

  await tab.beforeLoad(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("blocked", "SecurityError");
      },
    });
  });
  await tab.open();
  const { x, y } = await findBug(tab, "about");
  await tab.click(x, y);
  check("blocked storage: it still counts", await bugCounter(tab), progress(1));

  await tab.javaScript(false);
  await tab.open("/", { javaScript: false });
  check("no JavaScript: no bugs", await tab.run(() => getComputedStyle(document.querySelector(".bug")).display), "none");
}
