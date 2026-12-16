"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { parseTrainsView, VIEW_COOKIE, type TrainsView } from "@/lib/preferences";
import { usePreference, writePreference } from "@/lib/preferences-client";
import type { Punctuality } from "@/lib/types";
import { TrainFlags } from "./TrainNotices";

export type RunningTrain = {
  id: string;
  number: string;
  routeName: string;
  routeSlug: string;
  from: string;
  to: string;
  location?: string;
  speedMph?: number;
  punctuality: Punctuality;
  hasAlert: boolean;
  quietMinutes?: number;
};

/** Below the lg breakpoint the list always shows: the table needs the width. */
export function RunningTrains({
  trains,
  savedView,
}: {
  trains: RunningTrain[];
  savedView: TrainsView;
}) {
  const view = parseTrainsView(usePreference(VIEW_COOKIE, savedView));

  if (trains.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="rounded-2xl border border-line/80 bg-paper/90 px-4 py-5 text-sm text-ink-soft">
          No trains are out in this update.
        </p>
      </div>
    );
  }

  const table = view === "table";
  return (
    <>
      <div className="mx-auto mb-3 hidden max-w-6xl justify-end px-6 lg:flex">
        <div
          role="group"
          aria-label="Train view"
          className="inline-flex rounded-xl border border-line/80 bg-paper/90 p-1"
        >
          <ViewButton active={!table} onClick={() => writePreference(VIEW_COOKIE, "list")}>List</ViewButton>
          <ViewButton active={table} onClick={() => writePreference(VIEW_COOKIE, "table")}>Compact table</ViewButton>
        </div>
      </div>
      <div className={`mx-auto max-w-6xl px-4 sm:px-6 ${table ? "lg:hidden" : ""}`}>
        <TrainList trains={trains} />
      </div>
      {table ? (
        <div className="hidden px-6 lg:block">
          <TrainTable trains={trains} />
        </div>
      ) : null}
    </>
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

function TrainList({ trains }: { trains: RunningTrain[] }) {
  return (
    <ul className="divide-y divide-line/50 overflow-hidden rounded-2xl border border-line/80 bg-paper/90">
      {trains.map((train) => (
        <li key={train.id}>
          <Link
            href={`/trains/${train.id}`}
            className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-3 transition hover:bg-rail/[0.04] sm:px-5"
          >
            <span className="shrink-0 font-mono text-base font-semibold text-ink">
              {train.number}
              <span className="ml-1.5 text-xs font-normal text-ink-soft">
                {train.id}
              </span>
            </span>
            <span className="min-w-40 flex-1 text-sm text-ink-soft">
              {train.routeName}
            </span>
            <span className="text-sm text-ink">
              {train.from} → {train.to}
            </span>
            <span className="text-sm text-ink-soft">
              {train.location ?? "No position yet"}
            </span>
            <TrainFlags
              hasAlert={train.hasAlert}
              quietMinutes={train.quietMinutes}
              punctuality={train.punctuality}
            />
            {typeof train.speedMph === "number" ? (
              <span className="ml-auto font-mono text-xs font-semibold text-signal">
                {train.speedMph} mph
              </span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}

type SortKey = "number" | "route" | "from" | "to" | "location" | "status" | "speed";
type Sort = { key: SortKey; descending: boolean };

const columns: { key: SortKey; label: string; right?: boolean }[] = [
  { key: "number", label: "Train" },
  { key: "route", label: "Route" },
  { key: "from", label: "From" },
  { key: "to", label: "To" },
  { key: "location", label: "Position" },
  { key: "status", label: "Status" },
  { key: "speed", label: "Speed", right: true },
];

/** Undefined means "unknown", which sorts last in both directions. */
function sortValue(train: RunningTrain, key: SortKey): string | number | undefined {
  switch (key) {
    case "number":
      return train.id;
    case "route":
      return train.routeName;
    case "from":
      return train.from;
    case "to":
      return train.to;
    case "location":
      return train.location;
    case "speed":
      return train.speedMph;
    case "status":
      switch (train.punctuality.kind) {
        case "late":
          return train.punctuality.minutes;
        case "early":
          return -train.punctuality.minutes;
        case "on_time":
          return 0;
        case "scheduled":
          return undefined;
      }
  }
}

function sortTrains(trains: RunningTrain[], { key, descending }: Sort): RunningTrain[] {
  return [...trains].sort((a, b) => {
    const x = sortValue(a, key);
    const y = sortValue(b, key);
    if (x === undefined || y === undefined) {
      return Number(x === undefined) - Number(y === undefined);
    }
    const order = typeof x === "number" && typeof y === "number"
      ? x - y
      : String(x).localeCompare(String(y), "en-US", { numeric: true });
    return descending ? -order : order;
  });
}

function TrainTable({ trains }: { trains: RunningTrain[] }) {
  // The server already sorts by route, then train number.
  const [sort, setSort] = useState<Sort>({ key: "route", descending: false });
  const rows = useMemo(() => sortTrains(trains, sort), [trains, sort]);

  function sortBy(key: SortKey) {
    setSort((current) =>
      current.key === key
        ? { key, descending: !current.descending }
        // Latest and fastest first: that is what those columns are for.
        : { key, descending: key === "status" || key === "speed" });
  }

  return (
    <div className="matrix-scroll overflow-x-auto rounded-2xl border border-line/80 bg-paper/90">
      <table className="w-full text-left text-[13px]">
        <caption className="sr-only">Running trains</caption>
        <thead className="bg-mist/50 text-ink-soft">
          <tr>
            {columns.map(({ key, label, right }) => {
              const sorted = sort.key === key;
              return (
                <th
                  key={key}
                  scope="col"
                  aria-sort={sorted ? (sort.descending ? "descending" : "ascending") : undefined}
                  className={`p-0 ${right ? "text-right" : ""}`}
                >
                  <button
                    type="button"
                    onClick={() => sortBy(key)}
                    className={`whitespace-nowrap px-3 py-2.5 text-xs font-semibold hover:text-ink ${sorted ? "text-ink" : ""}`}
                  >
                    {label}
                    <span aria-hidden="true" className="ml-1 inline-block w-2.5">
                      {sorted ? (sort.descending ? "↓" : "↑") : ""}
                    </span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((train) => (
            <tr
              key={train.id}
              className="border-t border-line/50 transition-colors hover:bg-rail/[0.04]"
            >
              <td className="whitespace-nowrap px-3 py-1">
                <Link
                  href={`/trains/${train.id}`}
                  prefetch={false}
                  className="inline-block py-0.5 font-mono text-sm font-semibold text-ink underline-offset-2 hover:text-rail-deep hover:underline"
                >
                  {train.number}
                  <span className="ml-1.5 text-xs font-normal text-ink-soft">{train.id}</span>
                </Link>
              </td>
              <td className="px-3 py-1">
                <Link
                  href={`/routes/${train.routeSlug}`}
                  prefetch={false}
                  className="text-ink-soft underline-offset-2 hover:text-rail-deep hover:underline"
                >
                  {train.routeName}
                </Link>
              </td>
              <td className="px-3 py-1 text-ink">{train.from}</td>
              <td className="px-3 py-1 text-ink">{train.to}</td>
              <td className="px-3 py-1 text-ink-soft">{train.location ?? "No position yet"}</td>
              <td className="px-3 py-1">
                <TrainFlags
                  hasAlert={train.hasAlert}
                  quietMinutes={train.quietMinutes}
                  punctuality={train.punctuality}
                />
              </td>
              <td className="whitespace-nowrap px-3 py-1 text-right font-mono text-xs font-semibold tabular-nums text-signal">
                {typeof train.speedMph === "number" ? `${train.speedMph} mph` : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
