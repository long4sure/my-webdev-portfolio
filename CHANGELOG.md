# Changelog

This project uses [semantic versioning](https://semver.org/).

## [Unreleased]

## [2.1.0] - 2026-12-26

### Added

- "This site" chapter: how the site was built, with a slider that compares the first version with this one.
- Browser tests for the built site, run with `npm test`.
- Name of the website, first and last name, and a short description in the data for search engines.
- Guides in `docs/`: architecture, content, deployment, decisions and testing.
- Project rules in `AGENTS.md`.

### Changed

- The README shows the site and links to the guides.
- Faster first load on phones: the font files are about 70% smaller, and the headline is painted before the opening sequence ends.
- The page moves far less when its fonts arrive late.
- The tool logos are in one file of their own, which makes the page itself smaller.
- The About statement starts with what I do and where I am from.

### Removed

- The `start` command, which does not work with a static export, and some unused code.

## [2.0.1] - 2026-12-26

### Added

- Google Search Console verification file.

## [2.0.0] - 2026-12-26

### Added

- Next.js project with the App Router and TypeScript, exported as a static site.
- Site content in one typed file, `src/content/site.ts`.
- The new design as a static page: every chapter, the header, footer and background, with light and dark colours.
- Bricolage Grotesque and Source Serif 4, served from the site itself.
- A month count in the About timeline that follows the visitor's date.
- Scroll effects: the git branch line, header progress line, current chapter name, moving background, word-by-word About statement, heading reveals and the toolbox marquee. With reduced motion on, everything shows in its finished state.
- Four project illustrations that play forward and backward with the scroll, and show complete without JavaScript.
- Light and dark theme button. The choice is saved; without one, the site follows the system setting.
- Command menu (Ctrl or Cmd + K, or the header button) to jump to a chapter, copy the email address, open LinkedIn or GitHub, or switch the theme.
- Opening sequence, shown once per browser session.
- New logo in the header, a framed portrait with floating badges, and three stats that count up in the hero.
- Space theme for dark mode: deep navy, lime accent, stars with depth, a few that twinkle, and an occasional shooting star.
- Browser and phone icons made from the new logo.
- Floating top bar with the name beside the logo, which turns smaller and more solid with the scroll. On wide screens, its progress line has a dot for each chapter that shows the name and jumps there.
- Footer with links to the chapters and contact details, the local time in Calamba City, a back to top button, and a large name that fills with colour at the end of the page.
- Two graduation photos in the About chapter, a small stack of prints that fans out into a row with the scroll.
- Tech logos on most Toolbox chips, with a soft highlight on hover.
- "How I work" stays on screen on wide windows while its steps light up one by one and the branch graph fills in. It also fits short laptop screens, and the waiting steps stay readable.
- Mouse effects: a ring that follows the cursor, buttons that lean towards it, tilting illustration cards and portrait, and headline letters that lift. They are off on touch screens and with reduced motion.
- Bug hunt: five small bugs hide in the chapters. Squashing them shows the progress, and a card with confetti after the fifth. The progress is saved in the browser.
- Small terminal with its own commands, opened from the command menu, the footer or the backtick key.
- The tab title asks visitors to come back while they are on another tab.
- Search and link preview details: canonical address, Open Graph and Twitter tags, structured data about me, a sitemap and robots.txt.
- Link preview image in the dark space theme.
- 404 page with a bug on it.
- Automatic deployment to GitHub Pages when `main` changes.
- Contact form that sends to Formspree, checks the fields first, keeps what was typed if sending fails, and still works without JavaScript.

### Changed

- The home page shows the new design.
- The year in the footer is set when the site is built.
- The headline now says my full name.
- The page title is now "Jerome Misa | Frontend and Fullstack Developer".
- Darker grey text in light mode, so it is easier to read over the coloured background.

### Removed

- The original `index.html`, `style.css`, `script.js` and `jeromemisa.jpg`.

## [1.0.0] - 2026-05-24

### Added

- Original static HTML, CSS and JavaScript site, with a skills section and a Formspree contact form.
