/** Mouse effects: the ring, leaning buttons, lifting letters and tilting cards. */

const ring = (tab) => tab.run(() => document.querySelector(".cursor").className);
const moveOf = (tab, selector) => tab.run((wanted) => document.querySelector(wanted).style.transform, selector);

/** Moves the mouse to a point beside the middle of an element, in two steps so the page sees it arrive. */
async function hover(tab, selector, right = 0, down = 0) {
  const { x, y } = await tab.middle(selector);
  await tab.moveMouse(x + right - 2, y + down);
  await tab.moveMouse(x + right, y + down);
  await tab.drawn();
  return { x: x + right, y: y + down };
}

/** Is it moved towards the mouse, by about these pixels? */
const movedBy = (x, y) => (transform) => {
  const [, right, down] = transform.match(/^translate\((-?[\d.]+)px, (-?[\d.]+)px\)$/) ?? [];
  return Math.abs(right - x) <= 0.3 && Math.abs(down - y) <= 0.3;
};

const letters = (tab) =>
  tab.run(() => {
    const lifted = [...document.querySelectorAll(".ch")].filter((letter) => letter.style.transform);
    const accent = document.createElement("i");
    accent.style.color = "var(--branch)";
    document.body.append(accent);
    const colour = getComputedStyle(accent).color;
    accent.remove();
    return { lifted: lifted.length, coloured: lifted.filter((l) => getComputedStyle(l).color === colour).length };
  });

export async function run({ tab, check }) {
  // Counts what costs time: reading the layout, and asking for frames.
  await tab.beforeLoad(() => {
    window.layoutReads = 0;
    window.frames_ = 0;
    const { requestAnimationFrame: request } = window;
    window.requestAnimationFrame = (callback) => {
      window.frames_++;
      return request(callback);
    };
    const offset = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetLeft");
    Object.defineProperty(HTMLElement.prototype, "offsetLeft", {
      get() {
        window.layoutReads++;
        return offset.get.call(this);
      },
    });
    const { getBoundingClientRect } = Element.prototype;
    Element.prototype.getBoundingClientRect = function read() {
      window.layoutReads++;
      return getBoundingClientRect.call(this);
    };
  });

  for (const theme of ["dark", "light"]) {
    await tab.view(1280, 800, { theme });
    await tab.open();
    for (const button of [".header-cta", ".theme-toggle", ".now"]) {
      await hover(tab, button, 8, 4);
      check(`${theme}: ${button} leans to the mouse`, await moveOf(tab, button), movedBy(2, 1.4));
      check(`${theme}: the ring grows over ${button}`, await ring(tab), "cursor on hover");
    }
    await tab.moveMouse(640, 700);
    await tab.drawn();
    check(`${theme}: the button goes back`, await moveOf(tab, ".now"), "");
    await hover(tab, ".hero h1 .ch", 40);
    const nearMouse = await tab.until(() =>
      [...document.querySelectorAll(".ch")].filter((letter) => letter.style.transform).length > 3);
    check(`${theme}: letters near the mouse lift`, nearMouse);
    await tab.run(() => new Promise((resolve) => setTimeout(resolve, 400)));
    check(`${theme}: some take the accent colour`, await letters(tab), ({ coloured }) => coloured > 1);
  }

  const start = await hover(tab, ".hero h1 .ch", 40);
  const reads = await tab.run(() => window.layoutReads);
  for (let i = 0; i < 30; i++) await tab.moveMouse(start.x + i * 6, start.y + i);
  check("moving over the headline reads no layout", (await tab.run(() => window.layoutReads)) - reads, 0);
  const requested = await tab.run(async () => {
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    await wait(1500);
    const before = window.frames_;
    await wait(1000);
    return window.frames_ - before;
  });
  check("no frames are asked for while the mouse is still", requested, 0);

  await hover(tab, ".portrait picture", 60, -60);
  check("the picture tilts, its badges do not", [await moveOf(tab, ".portrait picture"), await moveOf(tab, ".portrait")],
    ([picture, frame]) => /rotateX\([1-9]/.test(picture) && frame === "");

  await tab.scrollToMiddle(".illo");
  await hover(tab, ".illo", 50, 40);
  check("an illustration card tilts", await moveOf(tab, ".illo"), (transform) => transform.includes("perspective"));
  check("and gets its shine", await tab.until(() => getComputedStyle(document.querySelector(".illo"), "::after").opacity === "1"));

  await tab.scrollToMiddle(".contact-form");
  await hover(tab, ".field input");
  check("no ring over a text field", await ring(tab), "cursor");
  await hover(tab, ".form-foot .btn", 10);
  check("the send button leans too", await moveOf(tab, ".form-foot .btn"), movedBy(2.5, 0));
  check("the normal mouse pointer stays", await tab.run(() => getComputedStyle(document.body).cursor), "auto");

  await tab.view(1280, 800, { motion: "reduce" });
  await tab.drawn();
  await hover(tab, ".form-foot .btn", 5);
  check("reduced motion, switched on live: all off", [await moveOf(tab, ".form-foot .btn"), await ring(tab)], ["", "cursor"]);

  await tab.view(1180, 820, { touch: true });
  await tab.open();
  await tab.tap(300, 200);
  await tab.tap(900, 300);
  check("touch screen: all off", await tab.run(() => [
    document.querySelector(".cursor").className,
    document.querySelectorAll('.ch[style*="transform"], .tilting').length,
  ]), ["cursor", 0]);
}
