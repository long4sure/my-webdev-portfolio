# Jerome Misa: portfolio

My personal portfolio: one page that tells who I am, what I have built and how I work. The story runs along a git branch line that grows as you scroll.

**Live site: [jeromemisa.jcmd.online](https://jeromemisa.jcmd.online)**

![The top of the page in the dark theme: the headline, three stats and a framed portrait on a starry background](docs/images/home.jpg)

## Main features

- Light theme, and a dark space theme with stars. It follows the system until you choose one.
- Four project illustrations that play forward and backward with the scroll.
- "How I work" stays on screen while its steps light up, on windows where it fits.
- A before and after slider that compares the first version of this site with the current one.
- Command menu with Ctrl or Cmd + K, to jump to a chapter or run an action.
- Contact form that also works without JavaScript.
- For fun: a bug hunt, a small terminal (press the backtick key) and a 404 page with a bug on it.
- Works with a keyboard, with a screen reader, with reduced motion and without JavaScript.

## Built with

- [Next.js](https://nextjs.org) 16 (App Router), exported as a static site, with React 19 and TypeScript
- Plain CSS in one file
- A small scroll engine of its own, with no animation library
- [Formspree](https://formspree.io) for the contact form
- GitHub Actions and GitHub Pages for hosting

## Run it

You need Node.js 24. The deployment uses version 24.15.0.

```
npm ci
npm run dev
```

Then open http://localhost:3000.

## Check and build it

```
npm run lint
npm run build
npm test
```

The static site is written to `out/`. The tests open that build in Chrome, so build first. More in [docs/testing.md](docs/testing.md).

## Folders

| Folder | What is in it |
|---|---|
| `src/content/` | `site.ts`: every text and link on the site |
| `src/app/` | The page, the 404 page, the styles, the icons, the sitemap and robots.txt |
| `src/components/` | The parts of the page. `chapters/` has one file per section, `illustrations/` the project drawings |
| `src/fonts/` | The font files, their licences, and the script that makes them |
| `src/lib/` | Theme, menu, bug hunt and mouse effects. `scroll/` has the scroll engine and its effects |
| `public/` | Files copied to the site as they are: images, `CNAME` and the Google verification file |
| `tests/` | The browser tests |
| `docs/` | The guides below |

## Guides

- [How the page is put together](docs/architecture.md)
- [How to change the content](docs/content-guide.md)
- [How to release and deploy](docs/deployment.md)
- [How to test](docs/testing.md)
- [Why it is built this way](docs/decisions.md)
- [What changed in each version](CHANGELOG.md)

## Copyright

The code and content are © Jerome Misa, all rights reserved. The repository is public so you can read it, not to be copied or reused. The fonts are under the SIL Open Font License, which is next to them in `src/fonts/`. The tool logos belong to their owners.
