import { isDarkTheme, subscribeToTheme } from "@/lib/theme";
import { onUpdate, type Unsubscribe } from "./engine";

const COLOURS = ["#ffffff", "#d0e4ff", "#ffe8d0", "#e8ffee"];

/** One star for this many square pixels of screen, over both layers. */
const AREA_PER_STAR = 3000;

/** Stars behind the text column are dimmed, so they are not mistaken for full stops. */
const BEHIND_TEXT = 0.45;

/** Far to near: share of the stars, radius range, and how far the layer moves over the whole page, in screen heights. */
const LAYERS = [
  { share: 0.7, minRadius: 0.3, maxRadius: 1.1, travel: 0.08 },
  { share: 0.3, minRadius: 0.9, maxRadius: 1.8, travel: 0.22 },
];

/** Repeatable random numbers, so the sky looks the same after a resize. */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/**
 * Night sky for the dark theme. The stars are drawn once per layer; scrolling
 * only moves the finished layers. Nothing here runs in the light theme.
 */
export function setupStarfield(): Unsubscribe {
  const sky = document.querySelector<HTMLElement>(".stars");
  const shootingStar = document.querySelector<HTMLElement>(".shooting-star");
  const layers = [...document.querySelectorAll<HTMLElement>(".star-layer")];
  if (!sky || !shootingStar || layers.length !== LAYERS.length) return () => {};

  const listeners = new AbortController();
  const { signal } = listeners;
  let reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let drawnWidth = 0;
  let drawnHeight = 0;
  let textLeft = 0;
  let textRight = 0;
  let timer = 0;
  let flight: Animation | null = null;

  function drawLayer(layer: HTMLElement, index: number) {
    const canvas = layer.querySelector("canvas");
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const { share, minRadius, maxRadius, travel } = LAYERS[index];
    const ratio = Math.min(1.5, devicePixelRatio || 1);
    const height = Math.ceil(drawnHeight * (1 + travel));
    canvas.width = drawnWidth * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${drawnWidth}px`;
    canvas.style.height = `${height}px`;
    context.scale(ratio, ratio);

    const random = createRandom(index + 1);
    const count = Math.round(((drawnWidth * height) / AREA_PER_STAR) * share);
    for (let i = 0; i < count; i++) {
      const x = random() * drawnWidth;
      const y = random() * height;
      const radius = minRadius + random() * (maxRadius - minRadius);
      const colour = COLOURS[Math.floor(random() * COLOURS.length)];
      const behindText = x > textLeft && x < textRight;
      const alpha = (0.15 + random() * 0.75) * (behindText ? BEHIND_TEXT : 1);
      context.fillStyle = colour;
      if (radius > 1.3) {
        // Soft halo around the biggest stars.
        context.globalAlpha = alpha * 0.16;
        context.beginPath();
        context.arc(x, y, radius * 2.6, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = alpha;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  /** Draws the sky if it is needed and does not already cover the screen. */
  function drawSky() {
    // A phone's address bar changes only the height, by a little: draw for the tallest seen.
    if (!isDarkTheme() || (innerWidth === drawnWidth && innerHeight <= drawnHeight)) return;
    drawnWidth = innerWidth;
    drawnHeight = innerHeight;
    const text = document.querySelector(".hero-grid")?.getBoundingClientRect();
    textLeft = text?.left ?? 0;
    textRight = text?.right ?? 0;
    layers.forEach(drawLayer);
  }

  function stopShooting() {
    clearTimeout(timer);
    timer = 0;
    flight?.cancel();
    flight = null;
  }

  function shoot() {
    const angle = 20 + Math.random() * 30;
    const distance = 450 + Math.random() * 500;
    const x = -100 + Math.random() * (innerWidth * 0.7 + 100);
    const y = -30 + Math.random() * innerHeight * 0.4;
    const at = (travelled: number) =>
      `translate3d(${x}px,${y}px,0) rotate(${angle}deg) translateX(${travelled}px)`;
    flight = shootingStar!.animate(
      [
        { transform: at(0), opacity: 0.85 },
        { transform: at(distance), opacity: 0 },
      ],
      { duration: 700 + Math.random() * 600 },
    );
    scheduleShot();
  }

  function scheduleShot() {
    timer = window.setTimeout(shoot, 3000 + Math.random() * 5000);
  }

  /** Shooting stars only fly in the dark theme, in a visible tab, with motion allowed. */
  function refresh() {
    drawSky();
    const active = isDarkTheme() && !document.hidden && !reduced;
    if (!active) stopShooting();
    else if (!timer) scheduleShot();
  }

  addEventListener("resize", drawSky, { signal });
  document.addEventListener("visibilitychange", refresh, { signal });
  refresh();

  const stop = [
    subscribeToTheme(refresh),
    onUpdate(({ scrollY, viewportHeight, maxScroll, reducedMotion }) => {
      if (reducedMotion !== reduced) {
        reduced = reducedMotion;
        refresh();
      }
      const progress = reduced ? 0 : Math.min(1, Math.max(0, scrollY / maxScroll));
      layers.forEach((layer, i) => {
        const y = -progress * LAYERS[i].travel * viewportHeight;
        layer.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
      });
    }),
  ];

  return () => {
    stop.forEach((unsubscribe) => unsubscribe());
    listeners.abort();
    stopShooting();
    for (const layer of layers) layer.style.transform = "";
  };
}
