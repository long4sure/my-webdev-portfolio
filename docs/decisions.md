# Decisions

The main choices and why they were made, oldest first.

## 2026-12-25

- **Static export.** The site is one page that rarely changes, so it needs no server. GitHub Pages hosts the finished files for free, and there is little that can break.
- **Content in one file.** All text is in `src/content/site.ts`. Changing a word never means searching through components, and TypeScript notices a missing field.
- **Clients are described, not named.** The repository is public, so a client's name may only appear once it is cleared for public use. The site shows `context` until `clientName` is filled in.
- **No animation library.** The effects need little code, and writing it keeps the page light. It also gives one rule for speed: measure once, then only move things.
- **Finished first.** The HTML has every part in its final state, and scripts only add the movement. That is why the page works without JavaScript and with reduced motion.
- **Dark mode is the space theme.** The old site had a starry look with lime accents. Making it the dark theme keeps that identity, and the light theme stays calm to read.
- **Formspree for the contact form.** A static site cannot send email itself. A normal HTML form also works when JavaScript does not.

## 2026-12-26

- **CSS sticky for the pinned section.** The browser holds "How I work" in place, so it cannot lag behind the scroll. The script only chooses which step is lit.
- **Pin only when it fits.** On small or short windows a held section would cut off its own text, so there it is a normal section.
- **No logos that need a visible credit.** The Git and PHP logos were removed for this reason, so the footer needs no list of credits. Those tools show their names only.
- **Playful extras stay optional.** The bug hunt and the terminal never cover text or stand between a visitor and the content. The bugs are hidden from screen readers, and the terminal's code loads only when it is opened.
- **Deployment through GitHub Actions.** Only a build that passes lint goes live, and the built files stay out of the repository.
- **Tests without a new dependency.** They steer Chrome directly from Node. That is a bit more code, but nothing extra to install or update.
- **The comparison slider is a range input.** The browser then handles dragging, the arrow keys and screen readers. Without JavaScript the two pictures stand one after the other.
- **Lighthouse scores are typed in, not measured.** The "This site" chapter shows them as plain text, so they have to be checked before each release.

## Open items

- **Updated CV.** The button opens a file on Google Drive. It needs the latest version.
- **Mobile first load.** In Lighthouse, version 2.0.0 scored 72 to 77 for performance on a simulated slow phone, against 97 to 98 on desktop. The largest item appeared after about 4.5 seconds. Skipping the opening sequence gained only a few points, so the main cause is elsewhere and still has to be found.
- **Real quotes.** Add a few words from people I have worked with, once they agree to it.
