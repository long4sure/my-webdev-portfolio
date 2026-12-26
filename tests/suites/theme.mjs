/** The theme before the first paint and after a click, and the opening sequence. */
import { site } from "../../src/content/site.ts";

const DARK = "rgb(4, 4, 24)";
const LIGHT = "rgb(241, 243, 240)";

/** Every background the page has had since it opened, and what the button says now. */
const themeState = (tab) =>
  tab.run(() => ({
    backgrounds: window.backgrounds,
    button: document.querySelector(".theme-toggle").getAttribute("aria-label"),
  }));

const isDark = (tab, wanted) =>
  tab.until((colour) => getComputedStyle(document.documentElement).backgroundColor === colour, wanted ? DARK : LIGHT);

/** Other suites skip the opening sequence. */
export const showOpening = true;

export async function run({ tab, check }) {
  await tab.beforeLoad(() => {
    window.backgrounds = [];
    const watch = () => {
      if (document.body) {
        const colour = getComputedStyle(document.documentElement).backgroundColor;
        if (window.backgrounds.at(-1) !== colour) window.backgrounds.push(colour);
      }
      requestAnimationFrame(watch);
    };
    watch();
  });

  await tab.view(1280, 800);
  await tab.open();
  const opening = () => tab.run(() => getComputedStyle(document.querySelector(".boot")).display);
  check("first visit: the opening sequence shows", await opening(), "grid");
  check("it lets clicks through", await tab.run(() => getComputedStyle(document.querySelector(".boot")).pointerEvents), "none");
  check("it clears by itself", await tab.until(() => document.querySelector(".boot").getBoundingClientRect().bottom <= 0));
  check("the stats end at their real numbers", await tab.until((wanted) =>
    [...document.querySelectorAll(".stat-number")].map((stat) => stat.textContent).join() === wanted,
  site.hero.stats.map(({ value, suffix = "" }) => value.toLocaleString("en-US") + suffix).join()));
  await tab.reload();
  check("same session: it does not show again", await opening(), "none");

  for (const [width, height] of [[1280, 800], [390, 844]]) {
    for (const system of ["light", "dark"]) {
      await tab.view(width, height, { theme: system });
      await tab.run(() => localStorage.clear());
      await tab.open();
      const { labels } = site;
      const expected = (theme) => ({
        backgrounds: [theme === "dark" ? DARK : LIGHT],
        button: theme === "dark" ? labels.themeToLight : labels.themeToDark,
      });
      check(`${width}: follows a ${system} system`, await themeState(tab), expected(system));
      for (const saved of ["light", "dark"]) {
        await tab.run((theme) => localStorage.setItem("theme", theme), saved);
        await tab.open();
        check(`${width}: saved ${saved} on a ${system} system, right from the first frame`, await themeState(tab), expected(saved));
      }
    }
  }

  await tab.view(1280, 800);
  await tab.run(() => localStorage.clear());
  await tab.open();
  await tab.view(1280, 800, { theme: "dark" });
  check("follows the system live", await isDark(tab, true));
  await tab.clickOn(".theme-toggle");
  check("the button switches it", await isDark(tab, false));
  check("and saves it", await tab.run(() => localStorage.getItem("theme")), "light");

  await tab.view(1280, 800);
  await tab.javaScript(false);
  await tab.open("/404.html", { home: false });
  check("404 page, light", await tab.run(() => getComputedStyle(document.documentElement).backgroundColor), LIGHT);
  await tab.javaScript(true);
  await tab.run(() => localStorage.setItem("theme", "dark"));
  await tab.open("/no-such-page", { home: false });
  check("unknown address: the 404 page, in the saved theme", [await tab.text("h1"), await isDark(tab, true)], [site.notFound.title, true]);
  // The missing page itself is the only thing that should be reported.
  const others = tab.problems.filter((problem) => !problem.includes("/no-such-page"));
  tab.problems.splice(0, Infinity, ...others);

  await tab.beforeLoad(() => {
    for (const storage of ["localStorage", "sessionStorage"]) {
      Object.defineProperty(window, storage, {
        get() {
          throw new DOMException("blocked", "SecurityError");
        },
      });
    }
  });
  await tab.open();
  await tab.clickOn(".theme-toggle");
  check("blocked storage: the button still works", await isDark(tab, true));
}
