"use client";

import { useSyncExternalStore } from "react";

const format = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Manila",
  hour: "numeric",
  minute: "2-digit",
});

const MINUTE = 60_000;

/** Calls back at the start of every minute. */
function subscribe(onChange: () => void) {
  let timer = 0;
  const wait = () => {
    timer = window.setTimeout(() => {
      onChange();
      wait();
    }, MINUTE - (Date.now() % MINUTE) + 50);
  };
  wait();
  return () => clearTimeout(timer);
}

/** Current time in the Philippines. Empty in the static HTML, so hydration always matches. */
export default function LocalTime({ label }: { label: string }) {
  const time = useSyncExternalStore(subscribe, () => format.format(Date.now()), () => "");
  return <span className="local-time">{time && `${time} ${label}`}</span>;
}
