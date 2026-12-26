"use client";

import { useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { site } from "@/content/site";
import { setTerminalOpen } from "@/lib/menu";
import { runCommand, type Line } from "@/lib/terminalCommands";

interface Entry {
  /** What was typed, or null for the welcome message. */
  typed: string | null;
  lines: Line[];
}

function OutputLine({ text, label, href, drawing }: Line) {
  if (drawing) return <pre aria-hidden="true">{text}</pre>;
  const external = href?.startsWith("http");
  return (
    <p>
      {label && <><b>{label}</b>{" "}</>}
      {href ? <a href={href} {...(external && { target: "_blank", rel: "noopener" })}>{text}</a> : text}
    </p>
  );
}

/** A small pretend terminal. Loaded the first time it is opened. */
export default function Terminal() {
  const { terminal } = site.extras;
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const [entries, setEntries] = useState<Entry[]>([{ typed: null, lines: [{ text: terminal.welcome }] }]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  /** Place in the history. Its length means the line being typed. */
  const [place, setPlace] = useState(0);

  const close = () => setTerminalOpen(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = runCommand(value);
    const nextHistory = value.trim() ? [...history, value] : history;
    setHistory(nextHistory);
    setPlace(nextHistory.length);
    setValue("");
    if (result === "exit") close();
    else if (result === "clear") setEntries([]);
    else setEntries([...entries, { typed: value, lines: result }]);
  }

  function recall(step: number) {
    const next = Math.max(0, Math.min(history.length, place + step));
    setPlace(next);
    setValue(history[next] ?? "");
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") {
      // Keep the focus inside.
      const stops = [...box.current!.querySelectorAll<HTMLElement>("a, button, input")];
      const [from, to] = event.shiftKey ? [stops[0], stops[stops.length - 1]] : [stops[stops.length - 1], stops[0]];
      if (document.activeElement !== from) return;
      event.preventDefault();
      to.focus();
    } else if (event.target === input.current && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      recall(event.key === "ArrowUp" ? -1 : 1);
    }
  }

  useLayoutEffect(() => {
    output.current!.scrollTop = output.current!.scrollHeight;
  }, [entries]);

  return (
    <div
      className="palette terminal"
      onKeyDown={onKeyDown}
      onMouseDown={(event) => {
        // Pressing the backdrop would take the focus out of the dialog.
        if (event.target === event.currentTarget) event.preventDefault();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
        // Clicking the output goes back to typing, unless it was to select or follow something.
        else if (!(event.target as Element).closest("a, button") && getSelection()?.isCollapsed) {
          input.current?.focus();
        }
      }}
    >
      <div ref={box} className="palette-box terminal-box" role="dialog" aria-modal="true" aria-label={terminal.aria}>
        <div className="terminal-head">
          <span>{terminal.title}</span>
          <button type="button" aria-label={terminal.close} onClick={close}>
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div ref={output} className="terminal-output" role="log" tabIndex={-1}>
          {entries.map(({ typed, lines }, i) => (
            <div key={i}>
              {typed !== null && (
                <p className="terminal-typed"><b aria-hidden="true">{terminal.prompt}</b> {typed}</p>
              )}
              {lines.map((line, j) => (
                <OutputLine key={j} {...line} />
              ))}
            </div>
          ))}
        </div>
        <form className="terminal-line" onSubmit={submit}>
          <b aria-hidden="true">{terminal.prompt}</b>
          <input
            ref={input}
            type="text"
            aria-label={terminal.inputAria}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            autoFocus
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
        </form>
      </div>
    </div>
  );
}
