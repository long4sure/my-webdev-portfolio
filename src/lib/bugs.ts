import { site, type BugId } from "@/content/site";

/** Bug hunt progress, saved in this browser. */

export const BUGS = Object.keys(site.extras.bugs.hints) as BugId[];

const STORAGE_KEY = "bugs-squashed";
export const NO_BUGS: BugId[] = [];

/** Null until storage has been read. */
let squashed: BugId[] | null = null;
/** The last bug and its place on screen, while the finish card is open. */
let finale: { id: BugId; x: number; y: number } | null = null;
const listeners = new Set<() => void>();

function load(): BugId[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? BUGS.filter((id) => saved.includes(id)) : NO_BUGS;
  } catch {
    return NO_BUGS;
  }
}

function changed() {
  listeners.forEach((listener) => listener());
}

function save(next: BugId[]) {
  squashed = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage is blocked: the progress lasts until the page is reloaded.
  }
}

export const getSquashedBugs = () => (squashed ??= load());
export const getFinale = () => finale;

export function bugProgress(count = getSquashedBugs().length): string {
  return site.extras.bugs.progress
    .replace("{count}", String(count))
    .replace("{total}", String(BUGS.length));
}

/** `at` is the bug's place on screen, for the confetti. */
export function squashBug(id: BugId, at: { x: number; y: number }) {
  if (getSquashedBugs().includes(id)) return;
  save([...getSquashedBugs(), id]);
  if (getSquashedBugs().length === BUGS.length) finale = { id, ...at };
  changed();
}

export function closeFinale() {
  finale = null;
  changed();
}

export function releaseBugs() {
  save(NO_BUGS);
  finale = null;
  changed();
}

export function subscribeToBugs(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
