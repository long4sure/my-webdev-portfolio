# Testing

The tests open the built site in Chrome and use it like a visitor: they scroll, click, type and tap.

```
npm run build
npm test
```

It takes about a minute and a half, and ends with `ALL TESTS PASSED` or `TESTS FAILED` and what went wrong. If the site changed after the last build, the tests stop and ask you to build first.

You need Node.js 24 and Google Chrome or Chromium. Chrome is found by itself. If it is somewhere unusual, set `CHROME_PATH` to the program.

## Run a part

```
npm test -- menu form
npm test -- files --online
```

The first runs only the named suites. `--online` also asks the outside links on the page if they still work. LinkedIn refuses such requests, so check that link by hand.

## What each suite covers

| Suite | Covers |
|---|---|
| `files` | Needed files, search and preview tags, structured data, links, the Google file, photos without hidden data, imports that match the file names on Linux, and links in these guides |
| `theme` | The right theme from the first frame, the theme button, the opening sequence, the 404 page, blocked storage |
| `topbar` | Chapter dots, the smaller bar, the footer, local time, back to top, Tab order |
| `menu` | Opening and closing, searching, a jump to every chapter, copying the email address, focus |
| `pinned` | "How I work": when it pins, every step down and up, reloading, resizing |
| `mouse` | The ring, leaning buttons, lifting letters, tilting cards, and no layout reads while the mouse moves |
| `compare` | "This site": its texts and links, and the comparison slider by mouse, touch and arrow keys, its one small movement, and scrolling past it with a finger |
| `photos` | The graduation photos: from stack to row, loading without a shift, hovering |
| `fonts` | Small files, what is preloaded, every character on the site, no jump when they arrive, and the headline as the first large paint |
| `form` | Messages for wrong fields, every kind of answer, sending once, sending without JavaScript |
| `bughunt` | All five bugs by mouse and by touch, the score, the finish card, the tab title |
| `terminal` | Every command, the history, the keyboard and focus, and opening it offline |
| `overlaps` | Nothing covers anything else or leaves the screen, from 320 to 1920 px |

Most suites also check reduced motion or the page without JavaScript. Every browser suite fails on an unexpected error in the console.

## Nothing leaves your computer

Chrome is started so that it can only reach the local copy of the site. The contact form suite also catches each message and answers it with a made-up reply. **No test contacts Formspree.** Only `--online` uses the internet, and it does not touch the form.

## What it does not cover

- How things look. Check that yourself, at 1280 and 390 px, in both themes.
- Speed. Use Lighthouse in Chrome's developer tools.
- Other browsers. Try Safari and Firefox by hand after a big change.

## Add a check

Each file in [`tests/suites/`](../tests/suites) is one suite and exports a `run` function. A new file is picked up by itself.

```js
export async function run({ tab, check }) {
  await tab.view(390, 844, { theme: "dark" });
  await tab.open();
  check("one headline", await tab.run(() => document.querySelectorAll("h1").length), 1);
}
```

- `check(name, actual, expected)` compares two values. `expected` can also be a function that returns true or false.
- `tab.run` runs a function inside the page. It can only use what you pass to it as extra values.
- `tab.until` waits until a function returns something true. Use it instead of a fixed pause.
- Take texts from `src/content/site.ts`, so that changing a word does not break a test.

The helpers are in [`tests/lib/`](../tests/lib). The tests are not part of the deploy workflow yet.
