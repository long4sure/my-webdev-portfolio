import type { Unsubscribe } from "./scroll/engine";

/** Reach of the mouse over the headline's letters, in pixels. */
const LETTER_RADIUS = 170;

interface Box {
  centreX: number;
  centreY: number;
  width: number;
  height: number;
}

/**
 * Where an element sits when nothing moves it: offsets ignore transforms. From
 * the top of the document, or of the screen for anything in the fixed header.
 */
function restingBox(element: HTMLElement): Box {
  let left = 0;
  let top = 0;
  for (let node: HTMLElement | null = element; node; node = node.offsetParent as HTMLElement | null) {
    left += node.offsetLeft;
    top += node.offsetTop;
  }
  const { offsetWidth: width, offsetHeight: height } = element;
  return { centreX: left + width / 2, centreY: top + height / 2, width, height };
}

/**
 * Calls `move` with the mouse's distance from the element's centre. The box is
 * read when the mouse enters and again only after the page's layout changes.
 */
function trackMouse(
  area: HTMLElement,
  target: HTMLElement,
  signal: AbortSignal,
  move: (x: number, y: number, box: Box) => void,
  leave: () => void,
) {
  const fixed = area.closest(".site-header") !== null;
  let box: Box | null = null;
  const forget = () => {
    box = null;
  };

  area.addEventListener("pointerenter", forget, { signal });
  area.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      box ??= restingBox(target);
      move(event.clientX - box.centreX, event.clientY + (fixed ? 0 : scrollY) - box.centreY, box);
    },
    { passive: true, signal },
  );
  area.addEventListener("pointerleave", leave, { signal });
  signal.addEventListener("abort", leave);

  const observer = new ResizeObserver(forget);
  observer.observe(document.body);
  signal.addEventListener("abort", () => observer.disconnect());
}

/** Ring that trails the mouse. Its loop stops as soon as it catches up. */
function startRing(signal: AbortSignal) {
  const ring = document.querySelector<HTMLElement>(".cursor");
  if (!ring) return;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;
  let placed = false;
  let frameId = 0;

  function follow() {
    x += (targetX - x) * 0.22;
    y += (targetY - y) * 0.22;
    ring!.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    const moving = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.2;
    frameId = moving ? requestAnimationFrame(follow) : 0;
  }

  addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!placed) {
        placed = true;
        x = targetX;
        y = targetY;
      }
      if (!frameId) frameId = requestAnimationFrame(follow);
      const over = event.target instanceof Element ? event.target : null;
      ring.classList.toggle("on", !over?.closest("input, textarea, select"));
      ring.classList.toggle("hover", Boolean(over?.closest("a, button, .palette-list li")));
    },
    { passive: true, signal },
  );
  document.documentElement.addEventListener("mouseleave", () => ring.classList.remove("on"), { signal });

  signal.addEventListener("abort", () => {
    cancelAnimationFrame(frameId);
    ring.classList.remove("on", "hover");
    ring.style.transform = "";
  });
}

/** Buttons lean towards the mouse. */
function startMagnets(signal: AbortSignal) {
  document.querySelectorAll<HTMLElement>(".btn, .header-cta, .theme-toggle, .now").forEach((button) => {
    trackMouse(
      button,
      button,
      signal,
      (x, y) => {
        button.style.transform = `translate(${(x * 0.25).toFixed(1)}px,${(y * 0.35).toFixed(1)}px)`;
      },
      () => {
        button.style.transform = "";
      },
    );
  });
}

/** Tilts `target` while the mouse is over `area`, and places the glare where the CSS has one. */
function startTilt(area: HTMLElement, target: HTMLElement, signal: AbortSignal) {
  trackMouse(
    area,
    target,
    signal,
    (fromX, fromY, { width, height }) => {
      // From -0.5 to 0.5. The portrait's badges reach outside its box, so hold it there.
      const x = Math.max(-0.5, Math.min(0.5, fromX / width));
      const y = Math.max(-0.5, Math.min(0.5, fromY / height));
      target.classList.add("tilting");
      target.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
      target.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
      target.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg)`;
    },
    () => {
      target.classList.remove("tilting");
      target.style.transform = "";
    },
  );
}

/** Headline letters lift and take the accent colour as the mouse passes. */
function startLetters(signal: AbortSignal) {
  const hero = document.querySelector<HTMLElement>("#intro");
  if (!hero) return;
  const letters = [...hero.querySelectorAll<HTMLElement>(".ch")].map((element) => ({
    element,
    x: 0,
    y: 0,
    strength: 0,
  }));
  let measured: Box | null = null;
  let mouseX = 0;
  let mouseY = 0;
  let frameId = 0;

  function draw() {
    frameId = 0;
    for (const letter of letters) {
      const distance = Math.hypot(letter.x - mouseX, letter.y - mouseY);
      const strength =
        distance < LETTER_RADIUS ? Math.round((1 - distance / LETTER_RADIUS) ** 2 * 10) / 10 : 0;
      if (strength === letter.strength) continue;
      letter.strength = strength;
      const { style } = letter.element;
      style.transform = strength
        ? `translateY(${(-strength * 0.12).toFixed(3)}em) scale(${(1 + strength * 0.06).toFixed(3)})`
        : "";
      style.color = strength > 0.25 ? "var(--branch)" : "";
    }
  }

  trackMouse(
    hero,
    hero,
    signal,
    (x, y, box) => {
      // A new box means the layout may have changed, so the letters are read again too.
      if (box !== measured) {
        measured = box;
        for (const letter of letters) {
          const { centreX, centreY } = restingBox(letter.element);
          letter.x = centreX;
          letter.y = centreY;
        }
      }
      mouseX = box.centreX + x;
      mouseY = box.centreY + y;
      if (!frameId) frameId = requestAnimationFrame(draw);
    },
    () => {
      cancelAnimationFrame(frameId);
      frameId = 0;
      for (const letter of letters) {
        letter.strength = 0;
        letter.element.style.transform = "";
        letter.element.style.color = "";
      }
    },
  );
}

/** Mouse effects. They run only with a real mouse and motion allowed, and follow either setting if it changes. */
export function setupPointerEffects(): Unsubscribe {
  const queries = ["(hover: hover) and (pointer: fine)", "(prefers-reduced-motion: no-preference)"].map(
    (query) => matchMedia(query),
  );
  let running: AbortController | null = null;

  function refresh() {
    const allowed = queries.every(({ matches }) => matches);
    if (allowed === Boolean(running)) return;
    if (!allowed) {
      running?.abort();
      running = null;
      return;
    }
    running = new AbortController();
    const { signal } = running;
    startRing(signal);
    startMagnets(signal);
    document.querySelectorAll<HTMLElement>(".illo").forEach((card) => startTilt(card, card, signal));
    const portrait = document.querySelector<HTMLElement>(".portrait");
    const picture = portrait?.querySelector<HTMLElement>("picture");
    // Only the picture tilts, so the badges keep floating undisturbed.
    if (portrait && picture) startTilt(portrait, picture, signal);
    startLetters(signal);
  }

  queries.forEach((query) => query.addEventListener("change", refresh));
  refresh();

  return () => {
    queries.forEach((query) => query.removeEventListener("change", refresh));
    running?.abort();
    running = null;
  };
}
