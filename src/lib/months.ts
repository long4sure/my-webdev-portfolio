/** Calendar months from `since` (YYYY-MM-DD) until today, at least 1. */
export function monthsSince(since: string): number {
  const start = new Date(since);
  const now = new Date();
  return Math.max(
    1,
    (now.getFullYear() - start.getFullYear()) * 12 + now.getMonth() - start.getMonth(),
  );
}

/** Replaces {months} in `text`, writing "One month" for a single month. */
export function fillMonths(text: string, months: number): string {
  return text
    .replace("{months}", months === 1 ? "One" : String(months))
    .replace(/^One months/, "One month");
}
