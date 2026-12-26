/** The floating bar with its chapter dots, and the footer. */
import { site } from "../../src/content/site.ts";

async function checkDots(tab, check) {
  const ids = await tab.run(() => [...document.querySelectorAll(".commits a")].map((link) => link.hash.slice(1)));
  check("one dot per chapter", ids, [
    "intro", "about", "value", "payments", "insurance", "conversions", "reporting", "process", "build", "toolbox", "contact",
  ]);
  const height = () => tab.run(() => document.body.offsetHeight);
  const before = await height();
  // Browsers show keyboard focus only once a key has been used.
  await tab.press("Tab");

  for (const [i, id] of ids.entries()) {
    const link = `.commits li:nth-child(${i + 1}) a`;
    await tab.focus(link);
    // Looked at before the jump: following the link takes the focus away from it.
    const named = await tab.until(
      (selector) => getComputedStyle(document.querySelector(`${selector} .commit-name`)).opacity === "1", link);
    check(`${id}: the dot shows its name on focus`, named);

    await tab.press("Enter");
    await tab.settled();
    const result = await tab.run((chapter, place) => {
      const box = (element) => element.getBoundingClientRect();
      const heading = box(document.getElementById(chapter).querySelector("[data-commit]"));
      const dot = box(document.querySelectorAll(".commits li")[place]);
      return {
        headingClear: heading.top >= box(document.querySelector(".bar")).bottom && heading.bottom < innerHeight,
        filled: document.querySelectorAll(".commits .passed").length,
        lineEndsAtDot: Math.abs(dot.left + dot.width / 2 - box(document.querySelector(".progress")).right) <= 2,
        bigEnough: Math.min(dot.width, dot.height) >= 24,
      };
    }, id, i);
    check(`${id}: the dot jumps there, and the line ends at it`, result,
      { headingClear: true, filled: i + 1, lineEndsAtDot: true, bigEnough: true });
  }

  check("jumping does not change the page length", await height(), before);
  check("names stay on the screen", await tab.run(() =>
    [...document.querySelectorAll(".commit-name")].every((name) => {
      const { left, right } = name.getBoundingClientRect();
      return left >= 0 && right <= innerWidth;
    })));
}

async function checkBar(tab, check) {
  check("smaller after scrolling", await tab.until(() =>
    document.querySelector(".site-header").classList.contains("scrolled") &&
    getComputedStyle(document.querySelector(".bar")).transform.startsWith("matrix(0.97,")));

  const blinks = () => tab.run(() => document.querySelector(".logo-cursor").getAnimations().length);
  check("the logo is still", await blinks(), 0);
  const { x, y } = await tab.middle(".brand .logo");
  await tab.moveMouse(x, y);
  await tab.drawn();
  check("the logo blinks under the mouse", await blinks(), 1);
  await tab.moveMouse(600, 500);
}

async function checkFooter(tab, check) {
  await tab.scrollTo(1e6);
  check("the name is full at the end of the page", await tab.until(() =>
    /^translate3d\(-?0(\.0+)?%/.test(document.querySelector(".name-fill").style.transform)));
  check("chapter links, contact links and back to top",
    await tab.run(() => document.querySelectorAll(".site-footer a").length), Object.keys(site.chapters).length + site.contact.links.length + 1);

  const shown = await tab.text(".local-time");
  const time = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit" });
  // The minute may just have changed.
  const possible = [0, 60_000].map((ago) => time.format(Date.now() - ago));
  check("local time in the Philippines", shown, (text) => possible.some((right) => text.startsWith(right)));

  await tab.focus(".footer-end .btn");
  await tab.press("Enter");
  await tab.settled();
  check("back to top, by keyboard", await tab.run(() => scrollY), 0);
  check("full size again at the top", await tab.run(() => document.querySelector(".site-header").className), "site-header");
}

export async function run({ tab, check }) {
  await tab.view(1280, 800);
  await tab.open();
  await checkDots(tab, check);
  await checkBar(tab, check);
  await checkFooter(tab, check);

  await tab.open();
  const order = [];
  for (let i = 0; i < 5; i++) {
    await tab.press("Tab");
    order.push(await tab.run(() => document.activeElement.className));
  }
  check("Tab goes through the bar in order", order, ["skip", "brand", "now", "theme-toggle", "header-cta"]);

  await tab.view(1280, 800, { theme: "dark", motion: "reduce" });
  check("reduced motion: solid bar, full name", await tab.until(() =>
    getComputedStyle(document.querySelector(".bar"), "::after").opacity === "1" &&
    /^translate3d\(-?0(\.0+)?%/.test(document.querySelector(".name-fill").style.transform)));

  await tab.view(390, 844, { theme: "dark" });
  await tab.open();
  check("phone: no dots and no name, but the line is there", await tab.run(() => [
    getComputedStyle(document.querySelector(".commits")).display,
    getComputedStyle(document.querySelector(".brand-name")).display,
    document.querySelector(".progress-track").offsetWidth > 300,
  ]), ["none", "none", true]);

  await tab.javaScript(false);
  await tab.view(1280, 800, { theme: "dark" });
  await tab.open("/", { javaScript: false });
  check("no JavaScript: dots shown, solid bar, full line and name, no time", await tab.run(() => {
    const style = (selector, part) => getComputedStyle(document.querySelector(selector), part);
    return [
      style(".commits").display, style(".bar", "::after").opacity, style(".progress").transform,
      style(".name-fill").transform, document.querySelector(".local-time").textContent,
    ];
  }), ["block", "1", "none", "none", ""]);
}
