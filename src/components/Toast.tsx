"use client";

import { useSyncExternalStore } from "react";
import { getToast, NO_TOAST, subscribeToToast } from "@/lib/toast";

export default function Toast() {
  const { message, visible } = useSyncExternalStore(subscribeToToast, getToast, () => NO_TOAST);
  return (
    <div className={visible ? "toast show" : "toast"} role="status" aria-live="polite">
      {message}
    </div>
  );
}
