/** The contact form. Every answer here is made up by the test: nothing is sent to Formspree. */
import { site } from "../../src/content/site.ts";
import { sleep } from "../lib/tab.mjs";
import { storyState } from "../lib/story.mjs";

const { form } = site.contact;
const field = (name) => form.fields.find((item) => item.name === name);
const MESSAGE = { name: "Test Person", email: "a@example.com", subject: "Hi", message: "Hello there" };

/** Made-up answers: status, body and content type. */
const ANSWERS = {
  accepted: [200, '{"ok":true}'],
  badEmail: [422, '{"errors":[{"code":"TYPE_EMAIL","field":"email","message":"should be an email"}]}'],
  blocked: [403, '{"errors":[{"code":"BLOCKED","message":"Form is blocked"}]}'],
  broken: [500, "<h1>Server error</h1>", "text/html"],
};

/** Catches every request to the form's address inside the browser, before it can leave. */
async function fakeFormspree(tab) {
  const fake = { answer: "accepted", wait: 0, requests: [] };
  tab.on("Fetch.requestPaused", async ({ requestId, request }) => {
    const body = (request.postDataEntries ?? []).map(({ bytes }) => Buffer.from(bytes ?? "", "base64").toString()).join("");
    fake.requests.push({ method: request.method, headers: request.headers, body: request.postData ?? body });
    await sleep(fake.wait);
    if (fake.answer === "offline") {
      return tab.send("Fetch.failRequest", { requestId, errorReason: "InternetDisconnected" });
    }
    const [responseCode, text, type = "application/json"] = ANSWERS[fake.answer];
    return tab.send("Fetch.fulfillRequest", {
      requestId,
      responseCode,
      responseHeaders: [
        { name: "access-control-allow-origin", value: "*" },
        { name: "content-type", value: type },
      ],
      body: Buffer.from(text).toString("base64"),
    });
  });
  await tab.send("Fetch.enable", { patterns: [{ urlPattern: "*formspree.io*" }] });
  return fake;
}

const formState = (tab) =>
  tab.run(() => {
    const form = document.querySelector(".contact-form");
    return {
      errors: [...form.querySelectorAll(".field-error")].map((error) => error.textContent),
      focus: document.activeElement.name || document.activeElement.tagName,
      status: form.querySelector(".form-status").textContent,
      button: form.querySelector("button").textContent,
      values: ["name", "email", "subject", "message"].map((name) => form.elements[name].value),
    };
  });

/** Fills fields in the way React notices. */
const fill = (tab, values) =>
  tab.run((wanted) => {
    const form = document.querySelector(".contact-form");
    for (const [name, value] of Object.entries(wanted)) {
      const input = form.elements[name];
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value").set.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }, values);

const pressSend = (tab) => tab.run(() => document.querySelector(".contact-form button").click());

/** Presses the button and waits for an answer. */
async function send(tab) {
  await pressSend(tab);
  await tab.until((sending) => document.querySelector(".form-status").textContent !== sending, form.status.sending);
  await tab.drawn();
  return formState(tab);
}

async function checkBeforeSending(tab, check, fake) {
  const empty = await send(tab);
  check("empty: a message for each required field", empty.errors,
    form.fields.filter(({ required }) => required).map(({ requiredMessage }) => requiredMessage));
  check("empty: focus on the first, and a status", [empty.focus, empty.status], ["name", form.status.incomplete]);
  check("messages are tied to their fields", await tab.run(() =>
    [...document.querySelectorAll("[aria-invalid]")].every((input) => document.getElementById(input.getAttribute("aria-describedby")))));
  check("the branch line still fits the longer page", (await storyState(tab)).lineIsRight);

  await fill(tab, { ...MESSAGE, email: "not-an-email" });
  await tab.drawn();
  check("typing clears the messages", (await formState(tab)).errors, []);
  const wrong = await send(tab);
  check("wrong email address", [wrong.errors, wrong.focus], [[field("email").invalidMessage], "email"]);
  check("nothing was sent so far", fake.requests.length, 0);
}

async function checkFailures(tab, check, fake) {
  const typed = Object.values(MESSAGE);
  await fill(tab, MESSAGE);

  fake.answer = "badEmail";
  let state = await send(tab);
  check("Formspree refuses the address", [state.errors, state.focus, state.status, state.values],
    [[field("email").invalidMessage], "email", form.status.failed, typed]);
  fake.answer = "blocked";
  state = await send(tab);
  check("Formspree gives a reason", [state.errors, state.status, state.values], [[], "Form is blocked", typed]);
  fake.answer = "broken";
  state = await send(tab);
  check("Formspree is broken", [state.errors, state.status, state.values], [[], form.status.failed, typed]);
  fake.answer = "offline";
  state = await send(tab);
  check("no connection: text kept, can try again", [state.status, state.values, state.button],
    [form.status.offline, typed, form.submit]);
}

async function checkSuccess(tab, check, fake) {
  fake.answer = "accepted";
  fake.wait = 600;
  fake.requests.length = 0;
  await tab.focus(".contact-form button");
  for (let i = 0; i < 3; i++) await pressSend(tab);
  await tab.drawn();
  const sending = await formState(tab);
  check("while sending", [sending.button, sending.status, sending.focus], [form.submitting, form.status.sending, "BUTTON"]);
  await tab.until((done) => document.querySelector(".form-status").textContent === done, form.status.success);
  const done = await formState(tab);
  check("sent: thanked and cleared", [done.status, done.values, done.errors], [form.status.success, ["", "", "", ""], []]);
  check("three presses send one message", fake.requests.length, 1);
  const [request] = fake.requests;
  check("what is sent", [
    request.method, request.headers.Accept, request.body.includes('name="message"\r\n\r\nHello there'),
    request.body.includes('name="_gotcha"\r\n\r\n\r\n'),
  ], ["POST", "application/json", true, true]);

  fake.wait = 0;
  await fill(tab, MESSAGE);
  await tab.focus('[name="email"]');
  await tab.press("Enter");
  await tab.until((text) => document.querySelector(".form-status").textContent === text, form.status.success);
  check("Enter sends too", fake.requests.length, 2);
  check("the trap for bots is hidden", await tab.run(() => getComputedStyle(document.querySelector('[name="_gotcha"]')).display), "none");
}

async function checkWithoutJavaScript(tab, check, fake) {
  await tab.javaScript(false);
  await tab.open("/", { javaScript: false });
  fake.requests.length = 0;
  const { root } = await tab.send("DOM.getDocument");
  const typeInto = async (name, text) => {
    const { nodeId } = await tab.send("DOM.querySelector", { nodeId: root.nodeId, selector: `[name="${name}"]` });
    await tab.send("DOM.focus", { nodeId });
    if (text) await tab.send("Input.insertText", { text });
  };
  // No drawn() here: it needs the page's JavaScript.
  const enter = async () => {
    const key = { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 };
    await tab.send("Input.dispatchKeyEvent", { type: "keyDown", text: "\r", ...key });
    await tab.send("Input.dispatchKeyEvent", { type: "keyUp", ...key });
    await sleep(500);
  };
  await typeInto("name", "No Script");
  await enter();
  check("no JavaScript: the browser asks for missing fields", fake.requests.length, 0);
  await typeInto("message", "plain");
  await typeInto("email", "c@example.com");
  await enter();
  check("no JavaScript: the browser posts the form",
    fake.requests.filter(({ method }) => method === "POST").map(({ body }) => body),
    ["name=No+Script&email=c%40example.com&subject=&message=plain&_gotcha="]);
}

export async function run({ tab, check }) {
  const fake = await fakeFormspree(tab);
  for (const [width, height, theme] of [[1280, 800, "dark"], [390, 844, "light"]]) {
    await tab.javaScript(true);
    fake.requests.length = 0;
    await tab.view(width, height, { theme });
    await tab.open();
    await tab.scrollToMiddle(".contact-form");
    const at = (name, ...rest) => check(`${width}: ${name}`, ...rest);
    at("text fields are big enough not to zoom on phones", await tab.run(() =>
      [...document.querySelectorAll(".field input, .field textarea")].every((input) => parseFloat(getComputedStyle(input).fontSize) >= 16)));
    await checkBeforeSending(tab, at, fake);
    await checkFailures(tab, at, fake);
    await checkSuccess(tab, at, fake);
    await checkWithoutJavaScript(tab, at, fake);
  }
  // The refusals above are meant to show up in the console. Anything else is not.
  const expected = /^Failed to load resource: (the server responded with a status of (422|403|500)|net::ERR_INTERNET_DISCONNECTED)/;
  const others = tab.problems.filter((problem) => !expected.test(problem));
  tab.problems.splice(0, Infinity, ...others);
}
