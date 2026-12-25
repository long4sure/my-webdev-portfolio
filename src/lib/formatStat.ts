export function formatStat(value: number, suffix = ""): string {
  return value.toLocaleString("en-US") + suffix;
}
