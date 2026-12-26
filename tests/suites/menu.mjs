/** The command menu: Ctrl or Cmd + K, or the button in the bar. */
import { site } from "../../src/content/site.ts";
import { CTRL, META } from "../lib/tab.mjs";
import { toast } from "../lib/story.mjs";

const { labels } = site;

const menuState = (tab) =>
  tab.run(() => {
    const menu = document.querySelector(".palette");
    return {
      open: menu !== null,
      items: [...(menu?.querySelectorAll("li span") ?? [])].map((item) => item.textContent),
      selected: menu?.querySelector(".sel span")?.textContent ?? null,
      typing: document.activeElement.classList.contains("palette-input"),
      expanded: document.querySelector(".now").getAttribute("aria-expanded"),
    };
  });

/** Opens the menu, types and presses Enter. */
async function choose(tab, text) {
  await tab.press("k", CTRL);
  await tab.type(text);
  await tab.press("Enter");
}

async function checkKeysAndMouse(tab, check, name) {
  const isOpen = async () => (await menuState(tab)).open;
  await tab.press("k", CTRL);
  const state = await menuState(tab);
  check(`${name}: Ctrl+K opens it, ready to type`, [state.open, state.typing, state.expanded], [true, true, "true"]);
  check(`${name}: the first item is selected at the top`, state.selected, state.items[0]);
  await tab.press("ArrowUp");
  check(`${name}: up goes round to the last item`, (await menuState(tab)).selected, state.items.at(-1));
  await tab.press("ArrowDown");
  check(`${name}: down goes back to the first`, (await menuState(tab)).selected, state.items[0]);
  await tab.press("Tab");
  check(`${name}: Tab stays in the menu`, (await menuState(tab)).typing);
  await tab.press("k", CTRL);
  check(`${name}: Ctrl+K again closes it`, await isOpen(), false);
  await tab.press("k", META);
  check(`${name}: Cmd+K opens it`, await isOpen());
  await tab.press("Escape");
  check(`${name}: Esc closes it`, await isOpen(), false);

  await tab.clickOn(".now");
  check(`${name}: the button opens it`, await isOpen());
  await tab.clickOn(".palette-hint");
  check(`${name}: a click on the hint changes nothing`, [await isOpen(), (await menuState(tab)).typing], [true, true]);
  await tab.type("zzz");
  check(`${name}: nothing found`, await tab.text(".palette-list"), labels.menuNoResults);
  await tab.press("ArrowDown");
  await tab.press("Enter");
  check(`${name}: Enter on nothing does nothing`, await isOpen());
  await tab.click(5, 700);
  check(`${name}: a click outside closes it`, await isOpen(), false);
  return state.items;
}

async function checkJumps(tab, check, name, chapters) {
  for (const chapter of chapters) {
    await choose(tab, chapter);
    await tab.settled();
    const place = await tab.run(() => {
      const heading = document.querySelector(location.hash).querySelector("h1, h2").getBoundingClientRect();
      return {
        inView: heading.top >= document.querySelector(".bar").getBoundingClientRect().bottom && heading.bottom <= innerHeight,
        label: document.querySelector(".now-label").textContent,
      };
    });
    const label = chapter === labels.menuStart ? labels.menu : chapter;
    check(`${name}: jump to ${chapter}`, place, { inView: true, label });
    await tab.press("k", CTRL);
    check(`${name}: ${chapter} is selected when the menu opens there`, (await menuState(tab)).selected, chapter);
    await tab.press("Escape");
  }
}

async function checkActions(tab, check) {
  await choose(tab, labels.menuCopyEmail);
  await tab.until(() => document.querySelector(".toast.show") !== null);
  const email = site.contact.details.find(({ href }) => href.startsWith("mailto:")).text;
  check("copies the email address", await tab.run(() => navigator.clipboard.readText()), email);
  check("says so", await toast(tab), labels.emailCopied);

  await tab.run(() => {
    window.opened = [];
    window.open = (...values) => window.opened.push(values);
  });
  await choose(tab, "LinkedIn");
  await choose(tab, "GitHub");
  const links = ["LinkedIn", "GitHub"].map((name) => site.contact.links.find(({ label }) => label === name).href);
  check("opens the profiles in a new tab", await tab.run(() => window.opened), links.map((link) => [link, "_blank", "noopener"]));

  await choose(tab, labels.menuSwitchTheme);
  check("switches the theme", await tab.until(() => document.documentElement.dataset.theme === "dark"));

  await tab.open();
  await tab.focus("#contact .btn");
  await tab.press("k", CTRL);
  await tab.press("Escape");
  check("closing it puts the focus back", await tab.run(() => document.activeElement.matches("#contact .btn")));
  await choose(tab, "Insurance");
  await tab.settled();
  check("a jump is not pulled back to where the focus was", await tab.run(() =>
    Math.abs(document.querySelector("#insurance").getBoundingClientRect().top) < 120));
}

export async function run({ tab, check }) {
  await tab.send("Browser.grantPermissions", { permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"] });
  for (const [width, height, theme] of [[1280, 800, "light"], [390, 844, "dark"]]) {
    await tab.view(width, height, { theme });
    await tab.open();
    const items = await checkKeysAndMouse(tab, check, String(width));
    const chapters = [
      labels.menuStart, site.chapters.about, site.chapters.value, ...site.projects.map(({ name }) => name),
      site.chapters.process, site.chapters.build, site.chapters.toolbox, site.chapters.contact,
    ];
    check(`${width}: every chapter is listed first, in order`, items.slice(0, chapters.length), chapters);
    await checkJumps(tab, check, String(width), chapters);
  }
  await tab.view(1280, 800);
  await tab.open();
  await checkActions(tab, check);

  await tab.press("k", CTRL);
  const { nodes } = await tab.send("Accessibility.getFullAXTree");
  const named = (role) => nodes.filter((node) => !node.ignored && node.role?.value === role).map((node) => node.name?.value);
  check("screen readers get a named dialog, field and list",
    [named("dialog"), named("combobox"), named("listbox")],
    [[labels.paletteAria], [labels.paletteInputAria], [labels.paletteAria]]);
}
