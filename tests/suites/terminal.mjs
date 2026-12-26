/** The small terminal: opening, every command, the keyboard and the focus. */
import { site } from "../../src/content/site.ts";
import { toast } from "../lib/story.mjs";
import { CTRL, SHIFT, sleep } from "../lib/tab.mjs";

const { terminal, bugs } = site.extras;
const isOpen = (tab) => tab.exists(".terminal-box");
const focusOn = (tab, selector) => tab.run((wanted) => document.activeElement.matches(wanted), selector);

async function openWithKey(tab) {
  await tab.press("`");
  return tab.until(() => document.querySelector(".terminal-box") !== null);
}

/** Runs a command and returns what it prints. */
async function command(tab, text) {
  await tab.type(text);
  await tab.press("Enter");
  return tab.run(() =>
    [...document.querySelectorAll(".terminal-output > div:last-child > *")].map((line) => line.textContent).join("\n"));
}

async function checkCommands(tab, check) {
  const unknown = (text) => terminal.unknown.replace("{command}", () => text);
  const html = '<img src=x onerror="window.hacked = 1"><b>hi</b>';
  const cup = terminal.coffeeCup.split("\n")[2].trim();
  const expected = [
    ["help", terminal.help.map((item) => item.command)],
    ["whoami", [site.labels.fullName, site.hero.intro]],
    ["skills", site.toolbox.groups.map(({ items }) => items.join(", "))],
    ["projects", site.projects.map(({ title }) => title)],
    ["contact", [...site.contact.details.map(({ text }) => text), "LinkedIn", "GitHub"]],
    ["bugs", [bugs.hints.about]],
    ["coffee", [terminal.coffee]],
    ["sudo rm -rf /", [terminal.sudo]],
    ["sudo make coffee", [terminal.sudoCoffee, cup]],
    ["SUDO  Make  Coffee", [cup]],
    ["  HELP ", ["whoami"]],
    ["constructor", [unknown("constructor")]],
    ["hello $& there", [unknown("hello $& there")]],
    [html, [html]],
  ];
  for (const [typed, words] of expected) {
    const printed = await command(tab, typed);
    check(`command: ${typed}`, printed, () => words.every((word) => printed.includes(word)));
  }
  check("typed HTML stays text", await tab.run(() => [
    document.querySelector(".terminal-output img"), window.hacked ?? null,
  ]), [null, null]);
  check("the newest line is in view", await tab.run(() => {
    const output = document.querySelector(".terminal-output");
    return output.scrollHeight - output.scrollTop - output.clientHeight < 2;
  }));

  for (const [name, theme] of [[terminal.themeDark, "dark"], [terminal.themeLight, "light"]]) {
    const printed = await command(tab, "theme");
    check(`command: theme, to ${theme}`, printed, (text) => text.includes(terminal.theme.replace("{theme}", name)));
    check(`the page turns ${theme}`, await tab.until((wanted) => document.documentElement.dataset.theme === wanted, theme));
    // The circle that shows the new theme takes a moment.
    await sleep(800);
  }

  const line = () => tab.run(() => document.querySelector(".terminal-line input").value);
  const recalled = [];
  for (const key of ["ArrowUp", "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowDown"]) {
    await tab.press(key);
    recalled.push(await line());
  }
  check("up and down go through the history", recalled, ["theme", "theme", html, "theme", "theme", ""]);
  await command(tab, "clear");
  check("command: clear", await tab.text(".terminal-output"), "");
}

async function checkKeyboard(tab, check) {
  await command(tab, "contact");
  const stops = new Set();
  for (let i = 0; i < 9; i++) {
    await tab.press("Tab");
    stops.add(await tab.run(() => (document.activeElement.closest(".terminal-box") ? document.activeElement.tagName : "OUTSIDE")));
  }
  check("Tab stays inside", [...stops].sort(), ["A", "BUTTON", "INPUT"]);
  await tab.press("Tab", SHIFT);
  check("Shift+Tab stays inside", await tab.run(() => document.activeElement.closest(".terminal-box") !== null));
  await tab.press("Escape");
  check("Esc closes it, and the focus goes back", [await isOpen(tab), await focusOn(tab, ".header-cta")], [false, true]);

  await openWithKey(tab);
  await command(tab, "exit");
  check("exit closes it, and the focus goes back", [await isOpen(tab), await focusOn(tab, ".header-cta")], [false, true]);

  await openWithKey(tab);
  await tab.press("k", CTRL);
  check("Ctrl+K changes to the menu", [await isOpen(tab), await tab.exists(".palette-input")], [false, true]);
  await tab.press("`");
  check("a backtick typed in the menu is text", await tab.run(() => document.querySelector(".palette-input").value), "`");
  await tab.press("Escape");
  await tab.press("k", CTRL);
  await tab.type(site.labels.menuOpenTerminal);
  await tab.press("Enter");
  check("the menu opens it", await isOpen(tab));
  await tab.press("Escape");
  check("the focus goes back to where it all started", await focusOn(tab, ".header-cta"));

  await tab.focus(".contact-form textarea");
  await tab.press("`");
  check("a backtick typed in the form is text", [await isOpen(tab), await tab.run(() => document.activeElement.value)], [false, "`"]);
}

export async function run({ tab, check }) {
  const scripts = () => tab.run(() => performance.getEntriesByType("resource").filter(({ name }) => name.includes(".js")).length);
  await tab.view(1280, 800);
  await tab.open();
  await tab.focus(".header-cta");
  const before = await scripts();
  check("the backtick key opens it", await openWithKey(tab));
  check("its code loads only then", (await scripts()) > before);
  check("ready to type, without the backtick", await tab.run(() =>
    [document.activeElement.ariaLabel, document.activeElement.value]), [terminal.inputAria, ""]);
  await checkCommands(tab, check);
  await checkKeyboard(tab, check);

  await tab.scrollTo(1e6);
  await tab.clickOn(".terminal-button");
  check("the footer button opens it", await isOpen(tab));
  await tab.click(20, 500);
  check("a click outside closes it", [await isOpen(tab), await focusOn(tab, ".terminal-button")], [false, true]);

  await tab.view(390, 844, { theme: "dark" });
  await tab.open();
  await openWithKey(tab);
  check("phone: fits above the keyboard, and does not zoom", await tab.run(() => {
    const { left, right, bottom } = document.querySelector(".terminal-box").getBoundingClientRect();
    const size = parseFloat(getComputedStyle(document.querySelector(".terminal-line input")).fontSize);
    return left >= 0 && right <= innerWidth && bottom < innerHeight * 0.55 && size >= 16;
  }));

  // Last, because the browser reports the failed download as a problem.
  check("no errors before going offline", tab.problems, []);
  const connection = (offline) =>
    tab.send("Network.emulateNetworkConditions", { offline, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await tab.send("Network.enable");
  await tab.send("Network.setCacheDisabled", { cacheDisabled: true });
  await tab.open();
  await connection(true);
  await tab.press("`");
  await tab.until(() => document.querySelector(".toast.show") !== null);
  check("offline: it says it could not load", [await toast(tab), await isOpen(tab)], [terminal.loadFailed, false]);
  await connection(false);
  const others = tab.problems.filter((problem) => !problem.includes("ERR_INTERNET_DISCONNECTED"));
  tab.problems.splice(0, Infinity, ...others);
}
