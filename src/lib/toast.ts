/** Short message at the bottom of the screen. */

export interface ToastState {
  message: string;
  visible: boolean;
}

export const NO_TOAST: ToastState = { message: "", visible: false };

let toast = NO_TOAST;
let timer = 0;
const listeners = new Set<() => void>();

function set(next: ToastState) {
  toast = next;
  listeners.forEach((listener) => listener());
}

export const getToast = () => toast;

export function showToast(message: string) {
  set({ message, visible: true });
  clearTimeout(timer);
  timer = window.setTimeout(() => set({ message, visible: false }), 1800);
}

export function subscribeToToast(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
