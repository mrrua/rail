"use client";

import { useSyncExternalStore } from "react";
import { PREFERENCE_MAX_AGE, type PreferenceName } from "./preferences";

const CHANGE_EVENT = "rail:preferences";

// Values written here but not yet confirmed by the server. They win over the
// cookie, which an earlier, slower response may briefly set back.
const unconfirmed = new Map<PreferenceName, string>();
let queue: Promise<unknown> = Promise.resolve();

export function readPreference(name: PreferenceName): string {
  const pending = unconfirmed.get(name);
  if (pending !== undefined) return pending;
  const entry = document.cookie.split("; ").find((part) => part.startsWith(`${name}=`));
  return entry?.slice(name.length + 1) ?? "";
}

/**
 * Takes effect at once, even offline. The server then sets the same cookie,
 * because Safari deletes cookies set by scripts after seven days.
 * Resolves to whether the server has it.
 */
export function writePreference(name: PreferenceName, value: string): Promise<boolean> {
  unconfirmed.set(name, value);
  document.cookie = `${name}=${value}; path=/; max-age=${PREFERENCE_MAX_AGE}; samesite=lax`;
  window.dispatchEvent(new Event(CHANGE_EVENT));

  const sent = queue.then(async () => {
    try {
      const res = await fetch("/api/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, value }),
      });
      return res.ok;
    } catch {
      return false;
    } finally {
      if (unconfirmed.get(name) === value) unconfirmed.delete(name);
    }
  });
  queue = sent;
  return sent;
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

/** `serverValue` is the cookie the server rendered with, so hydration matches. */
export function usePreference(name: PreferenceName, serverValue: string): string {
  return useSyncExternalStore(subscribe, () => readPreference(name), () => serverValue);
}
