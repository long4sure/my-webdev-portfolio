"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { isMenuOpen, setMenuOpen, subscribeToMenu } from "@/lib/menu";
import { getCurrentChapterId } from "@/lib/scroll/chapterStatus";
import { toggleTheme } from "@/lib/theme";

const LIST_ID = "menu-list";
const optionId = (index: number) => `menu-option-${index}`;

/** Links from the contact chapter that the menu can open, by label. */
const MENU_LINKS = ["LinkedIn", "GitHub"];

interface MenuItem {
  label: string;
  kind: string;
  chapterId?: string;
  run: () => void;
}

function goToChapter(id: string) {
  // Setting the same hash again would not scroll.
  if (location.hash === `#${id}`) document.getElementById(id)?.scrollIntoView();
  else location.hash = id;
}

function buildItems(notify: (message: string) => void): MenuItem[] {
  const { contact, labels } = site;
  const items: MenuItem[] = [];

  document.querySelectorAll<HTMLElement>("[data-chapter]").forEach(({ id, dataset }) => {
    items.push({
      label: dataset.chapter || labels.menuStart,
      kind: labels.menuChapter,
      chapterId: id,
      run: () => goToChapter(id),
    });
  });

  const email = contact.details.find(({ href }) => href.startsWith("mailto:"));
  if (email) {
    items.push({
      label: labels.menuCopyEmail,
      kind: labels.menuAction,
      run: async () => {
        try {
          await navigator.clipboard.writeText(email.text);
          notify(labels.emailCopied);
        } catch {
          location.href = email.href;
        }
      },
    });
  }

  for (const link of contact.links) {
    if (!MENU_LINKS.includes(link.label)) continue;
    items.push({
      label: `${labels.menuOpenLink} ${link.label}`,
      kind: labels.menuAction,
      run: () => window.open(link.href, "_blank", "noopener"),
    });
  }

  items.push({ label: labels.menuSwitchTheme, kind: labels.menuAction, run: toggleTheme });
  return items;
}

function MenuDialog({ notify }: { notify: (message: string) => void }) {
  const { labels } = site;
  const list = useRef<HTMLUListElement>(null);
  const [returnFocus] = useState(() => document.activeElement as HTMLElement | null);
  const [items] = useState(() => buildItems(notify));
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(() =>
    Math.max(0, items.findIndex(({ chapterId }) => chapterId === getCurrentChapterId())),
  );

  const search = query.trim().toLowerCase();
  const matches = items.filter(({ label }) => label.toLowerCase().includes(search));

  function close() {
    // Without preventScroll, this could pull the page back while it moves to a chapter.
    returnFocus?.focus({ preventScroll: true });
    setMenuOpen(false);
  }

  function run(item: MenuItem | undefined) {
    if (!item) return;
    close();
    item.run();
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.isComposing) return;
    const count = Math.max(1, matches.length);
    if (event.key === "Escape") close();
    else if (event.key === "ArrowDown") setSelected((selected + 1) % count);
    else if (event.key === "ArrowUp") setSelected((selected - 1 + count) % count);
    else if (event.key === "Enter") run(matches[selected]);
    // The input is the only thing to focus, so Tab has nowhere else to go.
    else if (event.key !== "Tab") return;
    event.preventDefault();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, []);

  // Keep the selected item in the middle of the list.
  useLayoutEffect(() => {
    const element = list.current;
    const option = element?.children[selected] as HTMLElement | undefined;
    if (!element || !option) return;
    const middle = option.offsetTop - element.offsetTop + option.offsetHeight / 2;
    element.scrollTop = middle - element.clientHeight / 2;
  }, [selected, query]);

  return (
    <div
      className="palette"
      // Pressing anywhere but the input would take the focus away from it.
      onMouseDown={(event) => {
        if (!(event.target instanceof HTMLInputElement)) event.preventDefault();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="palette-box" role="dialog" aria-modal="true" aria-label={labels.paletteAria}>
        <input
          className="palette-input"
          type="text"
          role="combobox"
          aria-label={labels.paletteInputAria}
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls={LIST_ID}
          aria-activedescendant={optionId(selected)}
          placeholder={labels.palettePlaceholder}
          autoComplete="off"
          spellCheck={false}
          autoFocus
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelected(0);
          }}
        />
        <ul ref={list} id={LIST_ID} className="palette-list" role="listbox" aria-label={labels.paletteAria}>
          {matches.map((item, i) => (
            <li
              key={item.label}
              id={optionId(i)}
              role="option"
              className={i === selected ? "sel" : undefined}
              aria-selected={i === selected}
              onClick={() => run(item)}
            >
              <span>{item.label}</span> <em>{item.kind}</em>
            </li>
          ))}
          {!matches.length && (
            <li id={optionId(0)} role="option" className="none" aria-selected="false" aria-disabled="true">
              {labels.menuNoResults}
            </li>
          )}
        </ul>
        <p className="palette-hint">{labels.paletteHint}</p>
      </div>
    </div>
  );
}

/** Command menu (Ctrl or Cmd + K, or the header button) and the toast it uses. */
export default function CommandPalette() {
  const open = useSyncExternalStore(subscribeToMenu, isMenuOpen, () => false);
  const [toast, setToast] = useState({ message: "", visible: false });
  const toastTimer = useRef(0);

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      setMenuOpen(!isMenuOpen());
    };
    document.addEventListener("keydown", onShortcut);
    return () => {
      document.removeEventListener("keydown", onShortcut);
      clearTimeout(toastTimer.current);
    };
  }, []);

  function notify(message: string) {
    setToast({ message, visible: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast({ message, visible: false }), 1800);
  }

  return (
    <>
      {open && <MenuDialog notify={notify} />}
      <div className={toast.visible ? "toast show" : "toast"} role="status" aria-live="polite">
        {toast.message}
      </div>
    </>
  );
}
