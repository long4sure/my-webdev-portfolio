import localFont from "next/font/local";

/*
 * Cut-down copies of the Google fonts, with only the characters, weights and
 * widths this site uses. See src/fonts/make.mjs. A character outside these
 * ranges shows in the visitor's own font, and `npm test -- fonts` reports it.
 */

export const display = localFont({
  src: "../fonts/bricolage-basic.woff2",
  weight: "400 770",
  variable: "--font-bricolage",
  // globals.css has its own, because the headline is much narrower than the rest.
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+20-7E, U+A0, U+A9, U+D7, U+2013-2014, U+2018-2019, U+201C-201D, U+2026, U+2191" }],
});

// Loads only when someone types one of these in the form, the menu or a chapter needs it.
export const displayAccents = localFont({
  src: "../fonts/bricolage-accents.woff2",
  weight: "400 770",
  variable: "--font-bricolage-accents",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+A1-A8, U+AA-D6, U+D8-FF, U+152-153, U+20AC" }],
});

export const text = localFont({
  src: "../fonts/source-serif.woff2",
  weight: "400",
  variable: "--font-source-serif",
  adjustFontFallback: "Times New Roman",
  declarations: [{ prop: "unicode-range", value: "U+20-7E, U+A0, U+A9, U+D7, U+2013-2014, U+2018-2019, U+201C-201D, U+2026, U+2191" }],
});

// Only one line near the end of the page is italic, so this file is not preloaded.
export const italic = localFont({
  src: "../fonts/source-serif-italic.woff2",
  weight: "400",
  style: "italic",
  variable: "--font-source-serif-italic",
  adjustFontFallback: "Times New Roman",
  preload: false,
  declarations: [{ prop: "unicode-range", value: "U+20-7E, U+A0, U+A9, U+D7, U+2013-2014, U+2018-2019, U+201C-201D, U+2026, U+2191" }],
});
