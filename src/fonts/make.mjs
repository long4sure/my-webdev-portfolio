/**
 * Makes the font files in this folder. Only needed to change what they contain;
 * the site itself never runs it. How to use it: docs/content-guide.md, "Fonts".
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

// Installed in the folder this runs from, so the project itself does not need it.
const subsetFont = createRequire(path.join(process.cwd(), "x.js"))("subset-font");

const characters = (...ranges) =>
  ranges.map(([from, to = from]) => String.fromCodePoint(...Array.from({ length: to - from + 1 }, (_, i) => from + i))).join("");

// The same characters as `unicode-range` in src/app/fonts.ts.
const BASIC = characters([0x20, 0x7e], [0xa0], [0xa9], [0xd7], [0x2013, 0x2014], [0x2018, 0x2019], [0x201c, 0x201d], [0x2026], [0x2191]);
const ACCENTS = characters([0xa1, 0xa8], [0xaa, 0xd6], [0xd8, 0xff], [0x152, 0x153], [0x20ac]);

const keepFeatures = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "rlig", "clig", "tnum"];

// The site uses weights 400 to 770 and widths 76 to 100. Text sizes run from 10 to 250 px, so "opsz" stays whole.
const bricolage = { wght: { min: 400, max: 770 }, wdth: { min: 76, max: 100 } };

const FILES = [
  ["bricolage-basic.woff2", "bricolage.ttf", BASIC, bricolage],
  ["bricolage-accents.woff2", "bricolage.ttf", ACCENTS, bricolage],
  // Only used in weight 400, from 16 to 20 px.
  ["source-serif.woff2", "source-serif.ttf", BASIC, { wght: 400, opsz: { min: 16, max: 20 } }],
  // One line, at 18 px.
  ["source-serif-italic.woff2", "source-serif-italic.ttf", BASIC, { wght: 400, opsz: 18 }],
];

for (const [name, source, text, variationAxes] of FILES) {
  const font = await subsetFont(readFileSync(source), text, { targetFormat: "woff2", variationAxes, keepFeatures });
  writeFileSync(path.join(import.meta.dirname, name), font);
  console.log(name, `${Math.round(font.length / 1024)} KB`);
}
