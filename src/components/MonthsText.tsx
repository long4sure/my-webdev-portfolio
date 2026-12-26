"use client";

import { useSyncExternalStore } from "react";
import { fillMonths, monthsSince } from "@/lib/months";

const subscribe = () => () => {};

interface Props {
  text: string;
  since: string;
  /** Count at build time. Used for the static HTML and hydration, so both always match. */
  buildMonths: number;
}

/** Text with {months} filled in from the visitor's own date. */
export default function MonthsText({ text, since, buildMonths }: Props) {
  const months = useSyncExternalStore(
    subscribe,
    () => monthsSince(since),
    () => buildMonths,
  );
  return fillMonths(text, months);
}
