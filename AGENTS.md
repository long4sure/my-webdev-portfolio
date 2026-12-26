<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project rules

Read [docs/architecture.md](docs/architecture.md) before changing the page, and [docs/content-guide.md](docs/content-guide.md) before changing its content.

- All text lives in `src/content/site.ts`. Do not write visible text in components.
- Do not add a dependency without asking first.
- Test both themes at 1280 and 390 px wide.
- Respect reduced motion, and keep the page complete without JavaScript. The HTML holds the finished state; scripts only add movement.
- Read the layout only in `onMeasure`, never while scrolling or moving the mouse.
- Run `npm run lint`, `npm run build` and `npm test` before calling a change done.
- Update the docs and the [Unreleased] part of `CHANGELOG.md` with every change.
- Never commit `reference/`, or anything from it. This repository is public.
- Never name a client, a coworker or a private contact detail in code, docs or commits.
- Never send a real message to Formspree. The tests answer the form with made-up replies.
