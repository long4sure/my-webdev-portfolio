# Architecture

The site is one static page. Next.js renders it to HTML at build time, and small scripts add the movement afterwards. Everything is readable before those scripts run.

## The page

[`src/app/page.tsx`](../src/app/page.tsx) puts the parts in order:

1. Structured data for search engines, the opening sequence, the background, the top bar and the command menu.
2. The story: the branch line, then one component per chapter from [`src/components/chapters/`](../src/components/chapters).
3. The footer, the playful extras, and `ScrollEffects`, which renders nothing and starts all the movement.

[`src/lib/chapters.ts`](../src/lib/chapters.ts) lists the chapters in page order. The dots on the top bar and the footer links come from it. The command menu reads the chapters from the page itself, from every section with `data-chapter`.

All text comes from [`src/content/site.ts`](../src/content/site.ts). All styles are in [`src/app/globals.css`](../src/app/globals.css).

Most components are rendered at build time only. The ones that react to the visitor start with `"use client"`: the menu, the theme button, the form, the comparison slider, the bugs, the terminal and a few small texts, such as the local time.

## The scroll engine

[`src/lib/scroll/engine.ts`](../src/lib/scroll/engine.ts) works in two steps: **measure once, then update**.

- **Measure** reads where things are on the page and stores the numbers. It runs at the start, when the fonts are ready, when the window's width or the page's height changes, and when the motion setting changes.
- **Update** runs at most once per frame while the page scrolls, and after every measure. It gets the scroll position and works from the stored numbers. It never reads the layout.

Asking the browser for a position makes it work out the layout again. Doing that during a scroll is what makes pages stutter, so the engine keeps the two apart.

Each effect is a `setup` function in [`src/lib/scroll/`](../src/lib/scroll). It returns a function that undoes it. [`ScrollEffects.tsx`](../src/components/ScrollEffects.tsx) calls them all and then starts the engine. `setupPinnedProcess` goes first, because pinning "How I work" changes the height that the others measure.

The mouse effects in [`src/lib/pointerEffects.ts`](../src/lib/pointerEffects.ts) are separate. They run only with a real mouse and with motion allowed.

### The pinned section

"How I work" is held with CSS `position: sticky`, inside a section that is 3.25 screens tall. The script only decides whether to pin and which step is lit.

It pins when the window is at least 861 px wide, motion is allowed, and the content fits the height with 32 px to spare. Otherwise it is a normal section with every step shown. The class `process-pinned` on `<html>` switches between the two.

## Add an effect

1. Build the finished state in the component and the CSS. That is what visitors see without JavaScript or with reduced motion.
2. Add a file to `src/lib/scroll/`:

   ```ts
   import { onMeasure, onUpdate, type Unsubscribe } from "./engine";
   import { clamp01, documentTop } from "./utils";

   /** Slides the example in from the left. */
   export function setupExample(): Unsubscribe {
     const element = document.querySelector<HTMLElement>(".example");
     if (!element) return () => {};
     let top = 0;
     let last = -1;

     const stop = [
       // Read the layout here, and only here.
       onMeasure(() => {
         top = documentTop(element);
       }),
       // Only write here. Always handle reduced motion.
       onUpdate(({ scrollY, viewportHeight, reducedMotion }) => {
         const progress = reducedMotion ? 1 : clamp01((scrollY + viewportHeight - top) / (viewportHeight * 0.5));
         if (progress === last) return;
         last = progress;
         element.style.transform = `translate3d(${((progress - 1) * 40).toFixed(1)}px,0,0)`;
       }),
     ];

     // Back to the finished state.
     return () => {
       stop.forEach((unsubscribe) => unsubscribe());
       element.style.removeProperty("transform");
     };
   }
   ```

3. Call it in [`ScrollEffects.tsx`](../src/components/ScrollEffects.tsx), before `startScrollEngine()`.
4. Try it while scrolling down and up, after a reload half way, after a resize, in both themes, with reduced motion and without JavaScript.
5. Add a check for it in `tests/suites/`. See [testing.md](testing.md).

`documentTop` also gives the right place for something inside the pinned section, wherever the page is scrolled to. Do not replace it with `getBoundingClientRect` alone.

## Themes

The colours are CSS variables at the top of [`globals.css`](../src/app/globals.css). The dark ones are written twice, and both blocks must stay the same:

- `:root:not([data-theme="light"])` inside `prefers-color-scheme: dark`: the system is dark and the visitor has not chosen light.
- `:root[data-theme="dark"]`: the visitor chose dark.

A few later sections add their own variables in the same two ways. Search for `data-theme` to find them.

[`src/lib/theme.ts`](../src/lib/theme.ts) switches the theme, saves the choice in the browser and sends a `themechange` event. The stars and the dots near the mouse are drawn on a canvas, so they listen for that event.

## Before the first paint

Two small scripts sit in the HTML itself, so they run before the visitor sees anything:

1. [`src/lib/beforePaint.ts`](../src/lib/beforePaint.ts), in the `<head>`. It sets the saved theme, skips the opening sequence if it was already shown in this browser session, and stops the page from jumping while the fonts load.
2. `pinProcessScript` in [`src/lib/scroll/pinnedProcess.ts`](../src/lib/scroll/pinnedProcess.ts), right after "How I work". Pinning makes the page longer, so it has to happen before the browser returns to the old scroll position on a reload. **Its rule for pinning must match `fits()` in the same file.**

The opening sequence is CSS only. It never blocks clicks and clears by itself.

## Performance rules

- Read the layout only in `onMeasure`. Never in `onUpdate` or in a mouse move.
- While scrolling, change only `transform`, `opacity`, stroke offsets and classes.
- Skip the work when nothing changed since the last frame, as the example does with `last`.
- No loops that run all the time. Ask for a frame only while something moves.
- Give images a `width` and `height`, so nothing shifts when they load.
- Load code for rare extras when it is needed, as the terminal does.
- Preload only the fonts seen at the top of the page. [`fonts.ts`](../src/app/fonts.ts) decides that.
- Keep large drawings out of the HTML. Next.js writes the page's content into it twice. The tool logos are in `tool-logos.svg`, which [`route.ts`](../src/app/tool-logos.svg/route.ts) makes during the build.
- Paint the headline at once. It is in place behind the opening sequence and only goes down when its turn to rise comes.
