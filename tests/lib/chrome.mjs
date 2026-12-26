import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import path from "node:path";
import { openTab } from "./tab.mjs";

const HELP = `Google Chrome was not found.

The tests need Chrome or Chromium. Install it from https://www.google.com/chrome/,
or set CHROME_PATH to the program if it is somewhere unusual, for example:

  PowerShell:  $env:CHROME_PATH = "D:\\Apps\\chrome.exe"; npm test
  Bash:        CHROME_PATH=/opt/chrome/chrome npm test`;

/** The usual places Chrome is installed, per system. */
function usualPlaces() {
  if (process.platform === "win32") {
    return [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA]
      .filter(Boolean)
      .map((folder) => path.join(folder, "Google/Chrome/Application/chrome.exe"));
  }
  if (process.platform === "darwin") {
    const app = "Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
    return [`/${app}`, path.join(homedir(), app)];
  }
  const names = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"];
  return (process.env.PATH ?? "").split(":").flatMap((folder) => names.map((name) => path.join(folder, name)));
}

/** Path of the Chrome to use. Throws an error that explains what to do if there is none. */
export function findChrome() {
  const chosen = process.env.CHROME_PATH;
  if (chosen) {
    if (existsSync(chosen)) return chosen;
    throw new Error(`CHROME_PATH is set to "${chosen}", but there is no file there.`);
  }
  const found = usualPlaces().find((place) => existsSync(place));
  if (!found) throw new Error(HELP);
  return found;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Starts Chrome without a window, with a new empty profile. */
export async function startChrome(program, base) {
  const profile = mkdtempSync(path.join(tmpdir(), "portfolio-tests-"));
  const chrome = spawn(
    program,
    [
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--hide-scrollbars",
      // Only the local copy of the site can be reached. Nothing goes to Formspree or anyone else.
      "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost",
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  let startError = null;
  chrome.on("error", (error) => {
    startError = error;
  });

  async function close() {
    // On Windows, Chrome's helper processes only end together with the whole tree.
    if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(chrome.pid), "/T", "/F"]);
    else chrome.kill("SIGKILL");
    // Chrome holds on to its files for a moment, so the profile may take a few tries.
    for (let tries = 0; tries < 25 && existsSync(profile); tries++) {
      try {
        rmSync(profile, { recursive: true, force: true });
      } catch {
        await sleep(200);
      }
    }
  }

  // Chrome writes the port it chose into its profile.
  const portFile = path.join(profile, "DevToolsActivePort");
  for (let tries = 0; ; tries++) {
    if (startError || tries > 150) {
      await close();
      throw startError ?? new Error("Chrome did not start within 15 seconds.");
    }
    const port = existsSync(portFile) && readFileSync(portFile, "utf8").split("\n")[0];
    if (port) {
      const tab = await openTab(port, base);
      return { tab, close };
    }
    await sleep(100);
  }
}
