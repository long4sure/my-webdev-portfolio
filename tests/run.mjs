/**
 * Runs the tests against the built site in out/. See docs/testing.md.
 *
 *   npm test                   every suite
 *   npm test -- menu form      only these suites
 *   npm test -- --online       also asks the outside links if they still work
 */
import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createChecks } from "./lib/checks.mjs";
import { findChrome, startChrome } from "./lib/chrome.mjs";
import { serve } from "./lib/server.mjs";

/** Browsers running side by side. More makes the timing on the page unreliable. */
const AT_ONCE = 3;
const SUITE_LIMIT = 150_000;

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(here);
const out = path.join(root, "out");

function stop(message) {
  console.error(`\n${message}\n\nTESTS DID NOT RUN`);
  process.exit(1);
}

function newestChange(folder) {
  return Math.max(
    ...readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => statSync(path.join(entry.parentPath, entry.name)).mtimeMs),
  );
}

async function runSuite(name, chrome, base, online) {
  const started = Date.now();
  const { check, failures, count } = createChecks();
  let browser = null;
  let timer;
  try {
    const suite = await import(pathToFileURL(path.join(here, "suites", `${name}.mjs`)));
    if (suite.browser !== false) browser = await startChrome(chrome, base);
    const tab = browser?.tab;
    if (tab && !suite.showOpening) await tab.beforeLoad(() => sessionStorage.setItem("booted", "1"));
    const limit = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`stopped after ${SUITE_LIMIT / 1000} seconds`)), SUITE_LIMIT);
    });
    await Promise.race([suite.run({ tab, check, root, out, online }), limit]);
    if (tab) check("no errors in the browser console", tab.problems, []);
  } catch (error) {
    failures.push(`the suite stopped early: ${error.stack ?? error}`);
  } finally {
    clearTimeout(timer);
    await browser?.close();
  }

  const seconds = Math.round((Date.now() - started) / 1000);
  console.log(`${failures.length ? "FAIL" : "PASS"}  ${name.padEnd(10)} ${count()} checks, ${seconds} s`);
  for (const failure of failures) console.log(`      - ${failure}`);
  return { name, failed: failures.length > 0, checks: count() };
}

const options = process.argv.slice(2);
const online = options.includes("--online");
const wanted = options.filter((option) => !option.startsWith("--"));
const all = readdirSync(path.join(here, "suites")).map((file) => path.basename(file, ".mjs"));

const unknown = wanted.filter((name) => !all.includes(name));
if (unknown.length) stop(`There is no suite called ${unknown.join(", ")}. The suites are: ${all.join(", ")}.`);
if (!existsSync(path.join(out, "index.html"))) stop('There is no built site in out/. Run "npm run build" first.');
if (Math.max(newestChange(path.join(root, "src")), newestChange(path.join(root, "public"))) > statSync(path.join(out, "index.html")).mtimeMs) {
  stop('The site changed after the last build. Run "npm run build" first.');
}

let chrome;
try {
  chrome = findChrome();
} catch (error) {
  stop(error.message);
}

const started = Date.now();
const server = await serve(out);
const queue = wanted.length ? wanted : all;
const waiting = [...queue];
const results = [];
await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    while (waiting.length) results.push(await runSuite(waiting.shift(), chrome, server.base, online));
  }),
);
server.stop();

const failed = results.filter((result) => result.failed).map((result) => result.name);
const checks = results.reduce((sum, result) => sum + result.checks, 0);
const seconds = Math.round((Date.now() - started) / 1000);
console.log(
  failed.length
    ? `\nTESTS FAILED: ${failed.join(", ")} (${seconds} s)`
    : `\nALL TESTS PASSED: ${results.length} suites, ${checks} checks (${seconds} s)`,
);
process.exitCode = failed.length ? 1 : 0;
