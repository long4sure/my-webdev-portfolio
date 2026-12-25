/** Whether the command menu is open, shared by the header button and the menu itself. */

let open = false;
const listeners = new Set<() => void>();

export const isMenuOpen = () => open;

export function setMenuOpen(next: boolean) {
  open = next;
  listeners.forEach((listener) => listener());
}

export function subscribeToMenu(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
