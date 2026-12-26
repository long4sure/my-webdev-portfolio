/** The font files: small, preloaded where needed, and with every character the site shows. */
import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { site } from "../../src/content/site.ts";

/** Every text in site.ts. */
const texts = (value) => (typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(texts) : []);

/** Shown in the visitor's own font since the first version, because Google's file does not have it either. */
const OWN_FONT = ["→", "⌘"];

/** The last check needs the opening sequence. */
export const showOpening = true;

export async function run({ tab, check, out }) {
  const media = path.join(out, "_next/static/media");
  const files = readdirSync(media).filter((file) => file.endsWith(".woff2"));
  check("four font files", files.length, 4);
  check("under 150 KB together", files.reduce((sum, file) => sum + statSync(path.join(media, file)).size, 0) / 1024, (size) => size < 150);

  await tab.view(390, 844);
  await tab.open();
  await tab.run(() => document.fonts.ready.then(() => true));
  const { faces, preloaded, loaded } = await tab.run(() => ({
    faces: [...document.fonts].map(({ family, status, unicodeRange }) => ({ family, status, unicodeRange })),
    preloaded: [...document.querySelectorAll('link[rel="preload"][as="font"]')].map((link) => link.href.match(/media\/([a-z_]+)/)[1]).sort(),
    loaded: performance.getEntriesByType("resource").filter(({ name }) => name.endsWith(".woff2")).length,
  }));
  check("only the two fonts of the first screen are preloaded", preloaded, ["bricolage_basic", "source_serif"]);
  check("the accents do not load until they are needed", [loaded, faces.find(({ family }) => family === "displayAccents")?.status], [3, "unloaded"]);

  const ranges = faces.filter(({ family }) => ["display", "displayAccents"].includes(family))
    .flatMap(({ unicodeRange }) => unicodeRange.split(","))
    .map((range) => range.trim().replace(/^U\+/i, "").split("-").map((code) => parseInt(code, 16)))
    .map(([from, to = from]) => [from, to]);
  const covered = (character) => ranges.some(([from, to]) => character.codePointAt(0) >= from && character.codePointAt(0) <= to);
  const all = [...new Set(texts(site).join(""))].filter((character) => character !== "\n");
  check("every character in site.ts is in the fonts", all.filter((character) => !covered(character) && !OWN_FONT.includes(character)), []);

  await tab.run(() => {
    document.querySelector("#contact input").value = "Señor";
  });
  check("an accent typed in the form loads its font", await tab.until(() =>
    [...document.fonts].some(({ family, status }) => family === "displayAccents" && status === "loaded")));

  for (const width of [390, 1280]) {
    await tab.view(width, 844);
    await tab.open();
    await tab.run(() => document.fonts.ready.then(() => true));
    const withFonts = await tab.run(() => document.querySelector("h1").offsetHeight);
    const without = await tab.run(() => {
      document.fonts.clear();
      for (const sheet of document.styleSheets) {
        for (let i = sheet.cssRules.length - 1; i >= 0; i--) {
          if (sheet.cssRules[i] instanceof CSSFontFaceRule && sheet.cssRules[i].cssText.includes(".woff2")) sheet.deleteRule(i);
        }
      }
      return document.querySelector("h1").offsetHeight;
    });
    check(`${width}: the headline is as tall before its font arrives`, without, withFonts);
  }

  // The headline is behind the opening sequence from the start, so the browser can paint it at once.
  await tab.run(() => sessionStorage.clear());
  await tab.beforeLoad(() => {
    window.largest = [];
    new PerformanceObserver((list) => {
      for (const { element, startTime } of list.getEntries()) window.largest.push([element?.className, startTime]);
    }).observe({ type: "largest-contentful-paint", buffered: true });
  });
  await tab.view(390, 844);
  await tab.open();
  const last = await tab.until(() => performance.now() > 4500 && window.largest.at(-1));
  check("the headline is the largest paint, before the opening sequence ends", last, ([name, time]) => name === "ln-in" && time < 1250);
}
