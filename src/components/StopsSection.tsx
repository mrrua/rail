"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { parseStopsView, VIEW_COOKIE, type StopsView } from "@/lib/preferences";
import { usePreference, writePreference } from "@/lib/preferences-client";
import type { StopEvent, TrainStatus } from "@/lib/types";
import { TrainTimeline } from "./TrainTimeline";

// Matches Tailwind's lg. Narrower windows always get the list: the table needs the width.
const WIDE = "(min-width: 64rem)";
function subscribeWide(onChange: () => void) {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function StopsSection({
  stops,
  status,
  savedView,
}: {
  stops: StopEvent[];
  status: TrainStatus;
  savedView: StopsView;
}) {
  const table = parseStopsView(usePreference(VIEW_COOKIE, savedView)) === "table";
  // Only a wide window can have chosen the table, so assume wide until measured.
  const wide = useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE).matches,
    () => true,
  );

  return (
    <section className="mt-10">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <h2 className="font-display text-xl font-semibold text-ink">Stops</h2>
        <div
          role="group"
          aria-label="Stops view"
          className="hidden rounded-xl border border-line bg-paper p-1 lg:inline-flex"
        >
          <ViewButton active={!table} onClick={() => writePreference(VIEW_COOKIE, "list")}>
            List
          </ViewButton>
          <ViewButton active={table} onClick={() => writePreference(VIEW_COOKIE, "table")}>
            Compact
          </ViewButton>
        </div>
      </div>
      <div className="mt-3 rounded-xl border border-line bg-paper px-4 py-2 sm:px-5">
        <TrainTimeline stops={stops} status={status} compact={table && wide} />
      </div>
    </section>
  );
}

function ViewButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
        active ? "bg-rail text-white" : "text-ink-soft hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}
