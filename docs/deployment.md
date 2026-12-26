# Deployment

Work happens on `develop`. The live site is built from `main`. Every push to `main` starts [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml), which installs the packages, runs lint and the build, and publishes `out/` to GitHub Pages. If a step fails, the live site stays as it was.

The workflow does not run the browser tests yet. Run them yourself before a release.

## Version numbers

- **2.0.x:** a fix or a small text change.
- **2.x.0:** something new for visitors, or a new section.
- **x.0.0:** a new design or a rebuild.

[`CHANGELOG.md`](../CHANGELOG.md) lists every change. New lines go under [Unreleased], in Added, Changed, Fixed or Removed.

## Release

This example releases 2.1.0. Commit your work on `develop` first.

1. Set the version, on `develop`. This changes `package.json` and `package-lock.json`:

   ```
   git switch develop
   git pull
   npm version 2.1.0 --no-git-tag-version
   ```

2. In `CHANGELOG.md`, add a heading `## [2.1.0] - YYYY-MM-DD` under [Unreleased], so the new lines fall under it and [Unreleased] is empty.
3. Check it. All three must pass:

   ```
   npm run lint
   npm run build
   npm test
   ```

4. Commit the version and the changelog, then push `develop`:

   ```
   git add package.json package-lock.json CHANGELOG.md
   git commit
   git push origin develop
   ```

5. Merge into `main`, tag it and push both. This puts it live:

   ```
   git switch main
   git pull
   git merge --no-ff develop -m "Release version 2.1.0"
   git tag v2.1.0
   git push origin main v2.1.0
   git switch develop
   ```

6. Wait for the green check in the repository's Actions tab, then open the live site.

`--no-ff` keeps each release as one merge on `main`. The steps below need that.

## Undo a bad release

First put the previous version back online:

```
git switch main
git pull
git revert --no-edit -m 1 HEAD
git push origin main
```

This works when the bad release is the last commit on `main`. The site is back after the workflow finishes. Do not force push, and do not delete the tag.

Git now treats those changes as undone. A later merge would leave them out, so bring them back on `develop` before you fix the problem:

```
git switch develop
git merge --no-edit main
git log --oneline -5
git revert --no-edit <id of the revert commit>
```

Fix the problem, and release it with the next number, such as 2.1.1.

## Deploy without a change

In the repository's Actions tab, choose "Deploy to GitHub Pages", then "Run workflow" on `main`.

**Do this every January.** The copyright year in the footer is set when the site is built, so it stays on the old year until then.

## GitHub Pages settings

In the repository, under Settings > Pages:

- **Source:** GitHub Actions
- **Custom domain:** `jeromemisa.jcmd.online`
- **Enforce HTTPS:** on

## Custom domain

The DNS of `jcmd.online` has a CNAME record that points `jeromemisa` to `long4sure.github.io`. That record and the setting above make the address work. [`public/CNAME`](../public/CNAME) holds the same address, and the tests compare it with `meta.url`.

To move to another address, change all of these: the DNS record, the setting, `public/CNAME` and `meta.url` in [`site.ts`](../src/content/site.ts). The search and preview tags, the sitemap and robots.txt follow `meta.url`.

## Google Search Console

[`public/googlef73f9c3542d16a23.html`](../public/googlef73f9c3542d16a23.html) proves to Google that the site is mine. **Do not rename, edit or delete it.** Google checks it again from time to time, and access is lost if it is gone.

## Contact form

The form posts to Formspree, which sends the messages on by email. The address is `contact.form.endpoint` in [`site.ts`](../src/content/site.ts). It is public by design and is not a password.

- Messages, spam and the receiving email address are managed in the account at [formspree.io](https://formspree.io).
- To use another form, create it there and replace the endpoint.
- The hidden field `_gotcha` catches bots. Leave it in.
- The tests never send a real message. After changing the endpoint, send one yourself from the live site.
