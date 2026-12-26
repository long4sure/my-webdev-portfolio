/** Which dialog is open: the command menu, the terminal or none. Only one at a time. */

type Dialog = "menu" | "terminal";

let open: Dialog | null = null;
let returnFocus: HTMLElement | null = null;
const listeners = new Set<() => void>();

function show(dialog: Dialog | null) {
  open = dialog;
  listeners.forEach((listener) => listener());
}

function setOpen(dialog: Dialog, next: boolean) {
  if (next) {
    // Going from one dialog to the other keeps the place the first one was opened from.
    if (!open) returnFocus = document.activeElement as HTMLElement | null;
    show(dialog);
  } else if (open === dialog) {
    // Without preventScroll, this could pull the page back while it moves to a chapter.
    returnFocus?.focus({ preventScroll: true });
    returnFocus = null;
    show(null);
  }
}

export const isMenuOpen = () => open === "menu";
export const isTerminalOpen = () => open === "terminal";
export const isDialogOpen = () => open !== null;

export const setMenuOpen = (next: boolean) => setOpen("menu", next);
export const setTerminalOpen = (next: boolean) => setOpen("terminal", next);

export function subscribeToMenu(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
