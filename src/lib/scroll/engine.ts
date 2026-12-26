/**
 * Scroll engine. Positions are measured once and cached; while scrolling, every
 * update callback runs at most once per animation frame.
 *
 * Measure callbacks may read layout. Update callbacks must not: they only write
 * transforms, opacity and stroke offsets, using what was measured.
 */

export interface ScrollFrame {
  scrollY: number;
  viewportHeight: number;
  /** Furthest the page can scroll, at least 1. */
  maxScroll: number;
  reducedMotion: boolean;
}

export type MeasureCallback = () => void;
export type UpdateCallback = (frame: ScrollFrame) => void;
export type Unsubscribe = () => void;

const measureCallbacks = new Set<MeasureCallback>();
const updateCallbacks = new Set<UpdateCallback>();

let running = false;
let frameId = 0;
let measureNeeded = false;
let reducedMotion = false;
let viewportWidth = 0;
let viewportHeight = 0;
let pageHeight = 0;
let bodyHeight = 0;

function measure() {
  measureNeeded = false;
  viewportWidth = innerWidth;
  viewportHeight = innerHeight;
  measureCallbacks.forEach((callback) => callback());
  // Read last, so the sizes include anything the callbacks changed.
  pageHeight = document.documentElement.scrollHeight;
  bodyHeight = document.body.offsetHeight;
}

function update() {
  const frame: ScrollFrame = {
    scrollY,
    viewportHeight,
    maxScroll: Math.max(1, pageHeight - viewportHeight),
    reducedMotion,
  };
  updateCallbacks.forEach((callback) => callback(frame));
}

function run() {
  if (measureNeeded) measure();
  update();
}

function schedule() {
  if (!running || frameId) return;
  frameId = requestAnimationFrame(() => {
    frameId = 0;
    run();
  });
}

/** Measures everything again on the next frame, then updates. */
export function requestMeasure() {
  measureNeeded = true;
  schedule();
}

/** Runs `callback` whenever positions need measuring. Works before or after the engine starts. */
export function onMeasure(callback: MeasureCallback): Unsubscribe {
  measureCallbacks.add(callback);
  requestMeasure();
  return () => {
    measureCallbacks.delete(callback);
  };
}

/** Runs `callback` once per frame while scrolling, and after every measure. */
export function onUpdate(callback: UpdateCallback): Unsubscribe {
  updateCallbacks.add(callback);
  schedule();
  return () => {
    updateCallbacks.delete(callback);
  };
}

/** Starts listening and runs the first measure and update at once. Returns a stop function. */
export function startScrollEngine(): Unsubscribe {
  if (running) throw new Error("The scroll engine is already running.");
  running = true;

  const listeners = new AbortController();
  const { signal } = listeners;
  const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
  reducedMotion = motionQuery.matches;

  addEventListener("scroll", schedule, { passive: true, signal });

  addEventListener(
    "resize",
    () => {
      if (innerWidth !== viewportWidth) return requestMeasure();
      // Height only, such as a phone's address bar hiding. If this changes the
      // layout, the page height changes too and the observer below measures again.
      viewportHeight = innerHeight;
      schedule();
    },
    { signal },
  );

  motionQuery.addEventListener(
    "change",
    () => {
      reducedMotion = motionQuery.matches;
      requestMeasure();
    },
    { signal },
  );

  // Comparing with the height seen by the last measure keeps this from looping.
  const observer = new ResizeObserver(() => {
    if (document.body.offsetHeight !== bodyHeight) requestMeasure();
  });
  observer.observe(document.body);

  document.fonts.ready.then(() => {
    if (!signal.aborted) requestMeasure();
  });

  measure();
  update();

  return () => {
    running = false;
    listeners.abort();
    observer.disconnect();
    cancelAnimationFrame(frameId);
    frameId = 0;
  };
}
