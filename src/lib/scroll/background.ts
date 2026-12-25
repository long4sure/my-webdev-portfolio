import { onMeasure, onUpdate, type Unsubscribe } from "./engine";
import { cssNumber } from "./utils";

/** Reach of the mouse over the dots, in pixels. */
const RADIUS = 170;

function toRgb(value: string): number[] {
  const colour = value.trim();
  if (colour.startsWith("#")) {
    const digits = colour.length === 4 ? [...colour.slice(1)].map((c) => c + c).join("") : colour.slice(1);
    return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16));
  }
  return colour.match(/\d+/g)?.slice(0, 3).map(Number) ?? [0, 0, 0];
}

/**
 * Moves the glows and the dot grid with the page, and draws the dots near the
 * mouse. The grid itself is a CSS pattern; the canvas only draws while the
 * mouse or the page is moving.
 */
export function setupBackground(): Unsubscribe {
  const glows = document.querySelector<HTMLElement>(".glows");
  const dots = document.querySelector<HTMLElement>(".dots");
  const canvas = document.querySelector<HTMLCanvasElement>("#field");
  if (!glows || !dots || !canvas) return () => {};

  const listeners = new AbortController();
  const { signal } = listeners;
  const context = matchMedia("(hover: hover) and (pointer: fine)").matches
    ? canvas.getContext("2d")
    : null;

  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0, on: false };
  let gap = 28;
  let gridOffset = 0;
  let reduced = false;
  let width = 0;
  let height = 0;
  let accent = "0,0,0";
  let frameId = 0;

  function draw() {
    frameId = 0;
    if (!context) return;
    context.clearRect(0, 0, width, height);
    if (!mouse.on || reduced) return;

    mouse.x += (mouse.targetX - mouse.x) * 0.18;
    mouse.y += (mouse.targetY - mouse.y) * 0.18;
    const half = gap / 2;
    const firstColumn = Math.floor((mouse.x - RADIUS - half) / gap);
    const lastColumn = Math.ceil((mouse.x + RADIUS - half) / gap);
    const firstRow = Math.floor((mouse.y - RADIUS + gridOffset - half) / gap);
    const lastRow = Math.ceil((mouse.y + RADIUS + gridOffset - half) / gap);

    context.lineWidth = 1;
    for (let row = firstRow; row <= lastRow; row++) {
      for (let column = firstColumn; column <= lastColumn; column++) {
        const x = half + column * gap;
        const y = half + row * gap - gridOffset;
        const dx = x - mouse.x;
        const dy = y - mouse.y;
        const distance = Math.hypot(dx, dy);
        if (distance >= RADIUS) continue;
        const pull = (1 - distance / RADIUS) ** 2;
        const px = x + (distance ? (dx / distance) * pull * 14 : 0);
        const py = y + (distance ? (dy / distance) * pull * 14 : 0);
        context.fillStyle = `rgba(${accent},${(0.2 + pull * 0.65).toFixed(2)})`;
        context.beginPath();
        context.arc(px, py, 1.1 + pull * 2, 0, 6.283);
        context.fill();
        if (pull > 0.12) {
          context.strokeStyle = `rgba(${accent},${(pull * 0.35).toFixed(2)})`;
          context.beginPath();
          context.moveTo(px, py);
          context.lineTo(mouse.x, mouse.y);
          context.stroke();
        }
      }
    }
    if (Math.abs(mouse.targetX - mouse.x) + Math.abs(mouse.targetY - mouse.y) > 0.3) requestDraw();
  }

  function requestDraw() {
    if (context && !frameId) frameId = requestAnimationFrame(draw);
  }

  function resizeCanvas() {
    if (!context) return;
    const ratio = Math.min(1.5, devicePixelRatio || 1);
    width = innerWidth;
    height = innerHeight;
    canvas!.width = width * ratio;
    canvas!.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    requestDraw();
  }

  function readAccent() {
    accent = toRgb(getComputedStyle(document.documentElement).getPropertyValue("--branch")).join(",");
    requestDraw();
  }

  if (context) {
    addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType !== "mouse") return;
        mouse.targetX = event.clientX;
        mouse.targetY = event.clientY;
        if (!mouse.on) {
          mouse.on = true;
          mouse.x = mouse.targetX;
          mouse.y = mouse.targetY;
        }
        requestDraw();
      },
      { passive: true, signal },
    );
    document.documentElement.addEventListener(
      "mouseleave",
      () => {
        mouse.on = false;
        requestDraw();
      },
      { signal },
    );
    addEventListener("resize", resizeCanvas, { signal });
    // The theme button sends "themechange"; the media query covers the system setting.
    addEventListener("themechange", readAccent, { signal });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", readAccent, { signal });
    readAccent();
    resizeCanvas();
  }

  const stop = [
    onMeasure(() => {
      gap = cssNumber(document.documentElement, "--gap") || 28;
    }),
    onUpdate(({ scrollY, maxScroll, reducedMotion }) => {
      reduced = reducedMotion;
      glows.style.transform = reduced
        ? ""
        : `translate3d(0,${((-scrollY / maxScroll) * 18).toFixed(2)}vh,0)`;
      gridOffset = reduced ? 0 : (scrollY * 0.25) % gap;
      dots.style.transform = `translate3d(0,${(-gridOffset).toFixed(1)}px,0)`;
      if (mouse.on) requestDraw();
    }),
  ];

  return () => {
    stop.forEach((unsubscribe) => unsubscribe());
    listeners.abort();
    cancelAnimationFrame(frameId);
    context?.clearRect(0, 0, width, height);
    glows.style.transform = "";
    dots.style.transform = "";
  };
}
