import { site } from "@/content/site";
import { bugProgress, BUGS, getSquashedBugs } from "./bugs";
import { isDarkTheme, toggleTheme } from "./theme";

export interface Line {
  text: string;
  /** Goes before the text, in the accent colour. */
  label?: string;
  href?: string;
  /** Keeps its spaces and line breaks. */
  drawing?: boolean;
}

export type Result = Line[] | "clear" | "exit";

const say = (...texts: string[]): Line[] => texts.map((text) => ({ text }));

/** A Map, so words like "constructor" are not taken for commands. */
const COMMANDS = new Map<string, () => Result>([
  ["help", () => site.extras.terminal.help.map(({ command, text }) => ({ label: command, text }))],
  ["whoami", () => say(site.labels.fullName, site.hero.intro)],
  ["skills", () => site.toolbox.groups.map(({ name, items }) => ({ label: name, text: items.join(", ") }))],
  [
    "projects",
    () =>
      site.projects.map(({ name, title, clientName, context }) => ({
        label: name,
        text: `${title}. ${site.labels.projectFor} ${clientName || context}.`,
      })),
  ],
  [
    "contact",
    () => [
      ...site.contact.details,
      ...site.contact.links
        .filter(({ external }) => external)
        .map(({ label, href }) => ({ text: label, href })),
    ],
  ],
  [
    "theme",
    () => {
      const { theme, themeDark, themeLight } = site.extras.terminal;
      const next = isDarkTheme() ? themeLight : themeDark;
      toggleTheme();
      return say(theme.replace("{theme}", next));
    },
  ],
  [
    "bugs",
    () => {
      const next = BUGS.find((id) => !getSquashedBugs().includes(id));
      const { bugs, terminal } = site.extras;
      return say(`${bugProgress()}.`, next ? bugs.hints[next] : terminal.allBugsSquashed);
    },
  ],
  ["coffee", () => say(site.extras.terminal.coffee)],
  ["clear", () => "clear"],
  ["exit", () => "exit"],
]);

export function runCommand(typed: string): Result {
  const { terminal } = site.extras;
  const command = typed.trim();
  const words = command.toLowerCase().split(/\s+/);
  if (!words[0]) return [];
  if (words.join(" ") === "sudo make coffee") {
    return [{ text: terminal.sudoCoffee }, { text: terminal.coffeeCup, drawing: true }];
  }
  if (words[0] === "sudo") return say(terminal.sudo);
  // A function, because "$&" and the like in typed text would be special in a string.
  return COMMANDS.get(words[0])?.() ?? say(terminal.unknown.replace("{command}", () => command));
}
