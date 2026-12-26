# Content guide

Almost everything you can read on the site is in one file: [`src/content/site.ts`](../src/content/site.ts). TypeScript checks it, so a missing or misspelled field stops the build.

## Every change goes like this

1. Run `npm run dev` and open http://localhost:3000.
2. Make the change and look at it at 1280 and 390 px wide, in both themes.
3. Add a line under [Unreleased] in [`CHANGELOG.md`](../CHANGELOG.md).
4. Run `npm run lint`, `npm run build` and `npm test`.
5. Release it. See [deployment.md](deployment.md).

Never name a client who has not agreed to it. This repository is public, and so is its history.

## Text and links

Find the text in `site.ts` and change it. Words in curly brackets, such as `{year}`, are filled in by the site. Leave them in.

Some facts are in more than one place:

| Fact | Change it in |
|---|---|
| Job title | `meta.title`, `meta.description`, `person.jobTitle`, `person.description`, `hero.intro`, `about.statement`, `about.timeline`, and `meta.preview.alt` with its image |
| Employer | `person.employer`, `person.description`, `hero.intro`, `about.statement`, `about.timeline`, and `about.since` for the start date |
| Email address | `contact.details` (the text and the link) and `contact.links` |
| Phone number | `contact.details` (the text and the link) |
| City | `person.city`, `person.description`, `meta.description`, `about.statement`, `labels.footerPlace`, `about.timeline`, and the time zone in [`LocalTime.tsx`](../src/components/LocalTime.tsx) |
| Number of systems | `hero.stats`, `about.statement`, `about.timeline` |

`person` is what search engines read. Everything in it must also be visible on the page.

The labels "LinkedIn" and "GitHub" in `contact.links` are also used to find those links. If you rename one, change it in `person.profiles` and in `MENU_LINKS` in [`CommandPalette.tsx`](../src/components/CommandPalette.tsx) too. Otherwise it disappears from the menu and from the search data.

## CV

The button opens a file on Google Drive.

- **Same link (best):** in Google Drive, open the file's menu, choose **Manage versions** and upload the new PDF. Nothing changes on the site.
- **New file:** share it with "Anyone with the link" as a viewer. Then replace the address of "Download my CV" in `contact.links`.

Open the link in a private window to check that it works without signing in.

## Headline

`hero.lines` has one entry per line. Keep it at three short lines: the opening animation is timed for three. After a change, check 320, 360, 768, 1024, 1280 and 1920 px. `npm test -- overlaps` finds letters that touch the photo or leave the screen.

## Stats

`hero.stats` has a `value` (a plain number, as it counts up), an optional `suffix` such as `+`, and a `label`. The layout has room for three.

## Timeline

`about.timeline` has one entry per moment. `{months}` is counted from `about.since`, a date written as YYYY-MM-DD. It follows the visitor's date, so you never have to update it.

## Projects

To change a project, edit it in `projects`. `context` describes the client without a name. `clientName` replaces it, so leave it empty until the client is cleared for public use.

To add one:

1. Add it to `projects` in `site.ts`. For `illustration.type`, use one of the four that exist, or see below.
2. Add its id to `PROJECT_IDS` in [`src/lib/chapters.ts`](../src/lib/chapters.ts), **at the same position**. The id becomes the link, as in `#payments`.
3. Add its two background colours to `GLOW_COLOURS` in [`src/lib/scroll/chapterStatus.ts`](../src/lib/scroll/chapterStatus.ts).
4. Add the id to the list in [`tests/suites/topbar.mjs`](../tests/suites/topbar.mjs).

To remove one, undo the same four steps. The "conversions" project holds one of the five bugs. If you remove it, move that bug to another chapter first, or the bug hunt can never be finished.

A new kind of illustration needs a name in `IllustrationType` in `site.ts`, a drawing and a motion file in [`src/components/illustrations/`](../src/components/illustrations), and an entry in both [`Illustration.tsx`](../src/components/Illustration.tsx) and [`src/lib/scroll/illustrations.ts`](../src/lib/scroll/illustrations.ts).

## Tools

Add the name to a group in `toolbox.groups`. It also shows up in the moving text above the toolbox and in the terminal. `ai` lists the tools to highlight.

A logo is optional. Add it to `LOGOS` in [`ToolLogo.tsx`](../src/components/ToolLogo.tsx) under exactly the same name, or add short letters to `MONOGRAMS`. Without either, only the name shows. Use only logos that do not need a visible credit.

## Fonts

The font files in [`src/fonts/`](../src/fonts) hold only what the site uses: English letters, digits and common signs, weights 400 to 770 for Bricolage Grotesque, and weight 400 at 16 to 20 px for Source Serif 4. Accented letters such as ñ are in a file of their own, which loads only when one is on the page or typed. They exist for Bricolage Grotesque only.

You need this only if `npm test -- fonts` reports a missing character, or if you want another weight, width or serif size:

1. Make an empty folder outside the project and run `npm install subset-font` in it.
2. Download the original fonts from [Bricolage Grotesque](https://github.com/google/fonts/tree/main/ofl/bricolagegrotesque) and [Source Serif 4](https://github.com/google/fonts/tree/main/ofl/sourceserif4). Save them in that folder as `bricolage.ttf`, `source-serif.ttf` and `source-serif-italic.ttf`.
3. Change the characters or weights in [`make.mjs`](../src/fonts/make.mjs), and the same ones in [`src/app/fonts.ts`](../src/app/fonts.ts).
4. In that folder, run `node <path to the project>/src/fonts/make.mjs`.
5. Run `npm run build` and `npm test -- fonts`, and compare the page with the live site.

## Photos

Every photo exists in several widths, so phones do not download the big one. All are WebP files in `public/images/`, taller than wide (3:4).

| Photo | File name | Widths |
|---|---|---|
| Portrait | `jerome-misa-<width>.webp` | 320, 480, 640, 960 |
| Each graduation photo | `<file>-<width>.webp` | 280, 420, 640 |

**Photos carry hidden data, such as where and when they were taken. It must be removed before the file is committed.** The command below does that.

1. Put the original in `reference/photos/`. Git ignores that folder. Never commit an original.
2. Make the sizes, from the project folder. This uses `sharp`, which is installed together with Next.js:

   ```
   node -e "const sharp = require('sharp'); for (const w of [280, 420, 640]) sharp(process.argv[1]).rotate().resize(w, Math.round(w * 4 / 3)).webp({ quality: 80 }).toFile('public/images/' + process.argv[2] + '-' + w + '.webp')" reference/photos/my-photo.jpg my-photo
   ```

   The last two words are the original and the new file name. For the portrait, change the widths to `[320, 480, 640, 960]`. A photo with another shape is cut to 3:4 around its middle.
3. Look at the results.
4. For About photos, set `file` and `alt` in `about.photos`. For the portrait, keep the name `jerome-misa` and update `hero.photo.alt`.
5. Run `npm run build` and `npm test -- files photos`. It fails if a photo still has hidden data.

The badges around the portrait are `hero.photo.badges`. The CSS has places for four.

## This site

The chapter's text is in `build`: `steps` is the timeline, `results` the three numbers and `links` the two buttons.

**The numbers do not update by themselves.** Before a release, run Lighthouse in Chrome's developer tools, for mobile and for desktop. If a score changed, write the real one in `results`. The "0 animation libraries" is only true while `package.json` has none.

The slider shows the first screen of the old and the new site. There is one pair for wide screens and one for phones, and both pictures of a pair must have the same size:

| Picture | File name | Shape | Widths |
|---|---|---|---|
| Wide screens | `site-before-desktop-<width>.webp`, `site-after-desktop-<width>.webp` | 16:10 | 720, 1080, 1600 |
| Phones | `site-before-phone-<width>.webp`, `site-after-phone-<width>.webp` | 390:720 | 360, 540, 780 |

The "before" pictures stay as they are. They show the old site without its Facebook button and its "Best Prototype" item. To renew the "after" pictures when the top of the page changes:

1. Take a screenshot of the first screen in dark mode, after the opening sequence: 1280 by 800 px for wide screens and 390 by 720 px for phones, at twice the size. No email address, phone number or street address may be visible.
2. Put both in `reference/`, make the sizes and save them over the old files:

   ```
   node -e "const sharp = require('sharp'); const [, file, name, ...widths] = process.argv; for (const w of widths) sharp(file).resize(+w).webp({ quality: 80 }).toFile('public/images/' + name + '-' + w + '.webp')" reference/desktop.png site-after-desktop 720 1080 1600
   ```

   For phones, use `reference/phone.png site-after-phone 360 540 780`.
3. If the pictures show something else than before, update `alt` in `build.compare`.
4. Run `npm run build` and `npm test -- files compare`.

## Link preview image

This is the picture people see when they share the link: `public/images/link-preview.jpg`.

1. Make a new image of exactly 1200 by 630 px, as a JPG under 300 KB, without hidden data. The current one has the dark theme's stars, the logo, my name, my job title and the portrait.
2. Save it over the old file.
3. Describe it in `meta.preview.alt`.
4. After the release, enter the site's address in the [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/). LinkedIn keeps the old picture until you do.

## Add a chapter

This example adds a chapter with the id `quotes`.

1. In `site.ts`, add `quotes` to `ChapterNames` and to `chapters`. Add the chapter's own text, with a type, to `SiteContent` and `site`.
2. Create `src/components/chapters/Quotes.tsx`. [`Value.tsx`](../src/components/chapters/Value.tsx) is a good start. It needs:
   - a `<section>` with `id="quotes"`, `className="chapter"` and `data-chapter={chapters.quotes}`
   - an `<h2>` with `data-commit=""`, where the branch line puts its dot
3. Place it in [`src/app/page.tsx`](../src/app/page.tsx).
4. Add `named("quotes")` to `ALL_CHAPTERS` in [`src/lib/chapters.ts`](../src/lib/chapters.ts), **in the same order as on the page**. The dots and the footer follow.
5. Add its two background colours to `GLOW_COLOURS` in [`src/lib/scroll/chapterStatus.ts`](../src/lib/scroll/chapterStatus.ts).
6. Add the id to the list in [`tests/suites/topbar.mjs`](../tests/suites/topbar.mjs), and the name to the list of chapters in [`tests/suites/menu.mjs`](../tests/suites/menu.mjs).

Contact has to stay the last chapter: the branch line ends there.
