"use client";

import { useSyncExternalStore } from "react";
import { formatDuration } from "@/lib/format";
import { LocalTime } from "./LocalTime";

const MINUTE_MS = 60_000;
/** The feed refreshes about once a minute, so older than this means the page needs a reload. */
const PAGE_OLD_AFTER_MINUTES = 5;

// Count whole minutes so the snapshot is stable between ticks.
const currentMinute = () => Math.floor(Date.now() / MINUTE_MS);
const serverMinute = (): number | null => null;
function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 10_000);
  // Timers are throttled in background tabs; catch up as soon as it is visible.
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

function minutesSince(iso: string, minute: number): number {
  return Math.max(0, minute - Math.floor(Date.parse(iso) / MINUTE_MS));
}

function ago(minutes: number): string {
  return minutes < 1 ? "just now" : `${formatDuration(minutes)} ago`;
}

export function LastReported({
  reportedAt,
  fetchedAt,
}: {
  reportedAt: string;
  /** When the feed behind this page was fetched. Pass it only while the train is running. */
  fetchedAt?: string;
}) {
  const minute = useSyncExternalStore(subscribe, currentMinute, serverMinute);
  const pageAge = fetchedAt && minute !== null ? minutesSince(fetchedAt, minute) : 0;

  return (
    <>
      Last reported{" "}
      {minute !== null ? (
        <>
          <span className="font-semibold text-ink">
            {ago(minutesSince(reportedAt, minute))}
          </span>
          {" · "}
        </>
      ) : null}
      <LocalTime value={reportedAt} full />
      {pageAge >= PAGE_OLD_AFTER_MINUTES ? (
        <span className="mt-1 block">
          This page loaded its data {ago(pageAge)}.{" "}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="font-semibold text-rail underline underline-offset-2 hover:text-rail-deep"
          >
            Reload for the latest
          </button>
        </span>
      ) : null}
    </>
  );
}
