/** Controls one browser tab over the Chrome DevTools Protocol, with nothing but Node. */

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const KEY_CODES = { Enter: 13, Escape: 27, Tab: 9, ArrowUp: 38, ArrowDown: 40, k: 75, "`": 192 };
const KEY_NAMES = { k: "KeyK", "`": "Backquote" };
const KEY_TEXT = { Enter: "\r", "`": "`" };
export const CTRL = 2;
export const META = 4;
export const SHIFT = 8;

export async function openTab(port, base) {
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => reject(new Error("Could not connect to Chrome."));
  });

  let lastId = 0;
  const waiting = new Map();
  const listeners = new Map();
  /** Console errors, warnings and crashes on the page. */
  const problems = [];

  const on = (method, listener) => listeners.set(method, listener);

  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++lastId;
      waiting.set(id, { resolve, reject, method });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }

  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) return listeners.get(message.method)?.(message.params);
    const { resolve, reject, method } = waiting.get(message.id);
    waiting.delete(message.id);
    if (message.error) reject(new Error(`${method}: ${message.error.message}`));
    else resolve(message.result);
  };

  on("Runtime.exceptionThrown", ({ exceptionDetails }) => {
    problems.push(exceptionDetails.exception?.description ?? exceptionDetails.text);
  });
  on("Runtime.consoleAPICalled", ({ type, args }) => {
    if (type === "error" || type === "warning") problems.push(args.map((arg) => arg.value ?? arg.description).join(" "));
  });
  on("Log.entryAdded", ({ entry }) => {
    if (entry.level === "error" || entry.level === "warning") problems.push(`${entry.text} ${entry.url ?? ""}`.trim());
  });
  for (const domain of ["Page", "Runtime", "Log"]) await send(`${domain}.enable`);

  /** Runs a function in the page and returns its result. It cannot use anything from outside itself. */
  async function run(action, ...values) {
    const { result, exceptionDetails } = await send("Runtime.evaluate", {
      expression: `(${action})(...${JSON.stringify(values)})`,
      returnByValue: true,
      awaitPromise: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }

  /** Waits until a function in the page returns something true. Returns the last result either way. */
  async function until(action, ...values) {
    let result;
    for (const end = Date.now() + 4000; Date.now() < end; await sleep(40)) {
      result = await run(action, ...values);
      if (result) break;
    }
    return result;
  }

  /** Waits for the page to draw what has just changed. */
  const drawn = () =>
    run(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));

  /** Waits for smooth scrolling to end. On a busy computer it can pause just before the end, so this waits a bit longer. */
  async function settled() {
    let last = -1;
    let still = 0;
    await sleep(120);
    for (let tries = 0; tries < 100 && still < 7; tries++) {
      await drawn();
      const y = await run(() => scrollY);
      still = y === last ? still + 1 : 0;
      last = y;
      await sleep(50);
    }
  }

  async function loaded({ javaScript = true, home = true } = {}) {
    await until(() => document.readyState === "complete");
    if (!javaScript || !home) return void (await sleep(150));
    const ready = await until(
      () =>
        document.fonts.status === "loaded" &&
        // Set by the scroll engine on its first run, and removed again after a load (see beforePaint.ts).
        document.querySelector(".commits.placed") !== null &&
        document.documentElement.style.overflowAnchor === "",
    );
    if (!ready) throw new Error("The page's scripts did not start.");
    await drawn();
  }

  async function navigate(command, params, options) {
    const committed = new Promise((resolve) => on("Page.frameNavigated", resolve));
    await send(command, params);
    await committed;
    await loaded(options);
  }

  const open = (address = "/", options) => navigate("Page.navigate", { url: base + address }, options);
  const reload = () => navigate("Page.reload");

  /** Screen size, theme and motion setting. Changes at once, also on an open page. */
  async function view(width, height, { theme = "light", motion = "no-preference", touch = false } = {}) {
    await send("Emulation.setTouchEmulationEnabled", { enabled: touch, maxTouchPoints: touch ? 1 : undefined });
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: touch });
    await send("Emulation.setEmulatedMedia", {
      features: [
        { name: "prefers-color-scheme", value: theme },
        { name: "prefers-reduced-motion", value: motion },
      ],
    });
  }

  const javaScript = (allowed) => send("Emulation.setScriptExecutionDisabled", { value: !allowed });

  /** Runs source code on every new page, before the page's own scripts. */
  const beforeLoad = (action) => send("Page.addScriptToEvaluateOnNewDocument", { source: `(${action})()` });

  async function press(key, modifiers = 0) {
    const shared = { key, code: KEY_NAMES[key] ?? key, windowsVirtualKeyCode: KEY_CODES[key], modifiers };
    const text = modifiers ? undefined : KEY_TEXT[key];
    await send("Input.dispatchKeyEvent", { type: "keyDown", text, ...shared });
    await send("Input.dispatchKeyEvent", { type: "keyUp", ...shared });
    await drawn();
  }

  async function type(text) {
    await send("Input.insertText", { text });
    await drawn();
  }

  const moveMouse = (x, y) => send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });

  async function click(x, y) {
    for (const type of ["mousePressed", "mouseReleased"]) {
      await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
    }
    await drawn();
  }

  async function tap(x, y) {
    await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await sleep(100);
  }

  /** Middle of an element on the screen. */
  const middle = (selector) =>
    run((wanted) => {
      const box = document.querySelector(wanted).getBoundingClientRect();
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    }, selector);

  async function clickOn(selector) {
    const { x, y } = await middle(selector);
    await click(x, y);
  }

  async function scrollTo(y) {
    await run((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await drawn();
  }

  async function scrollToMiddle(selector) {
    await run(
      (wanted) => document.querySelector(wanted).scrollIntoView({ block: "center", behavior: "instant" }),
      selector,
    );
    await drawn();
  }

  const focus = (selector) => run((wanted) => document.querySelector(wanted).focus({ preventScroll: true }), selector);
  const text = (selector) => run((wanted) => document.querySelector(wanted)?.textContent ?? null, selector);
  const exists = (selector) => run((wanted) => document.querySelector(wanted) !== null, selector);

  return {
    problems, on, send, run, until, drawn, settled, open, reload, view, javaScript, beforeLoad,
    press, type, moveMouse, click, tap, middle, clickOn, scrollTo, scrollToMiddle, focus, text, exists,
  };
}
