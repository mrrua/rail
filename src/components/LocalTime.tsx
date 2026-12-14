"use client";

import { useSyncExternalStore } from "react";

// Do not show a server-local/UTC clock face while waiting for hydration: it
// could be mistaken for the viewer's local time. No polling or timer is needed.
const subscribe = () => () => {};
const serverZone = (): string | null => null;
function browserZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(zone: string, full: boolean) {
  const key = `${zone}:${full}`;
  let value = formatters.get(key);
  if (!value) {
    value = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      month: "short",
      day: "numeric",
      ...(full ? { year: "numeric" as const } : {}),
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    });
    formatters.set(key, value);
  }
  return value;
}

export function LocalTime({ value, full = false }: { value?: string; full?: boolean }) {
  const zone = useSyncExternalStore(subscribe, browserZone, serverZone);
  const valid = value && Number.isFinite(Date.parse(value)) && /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value);

  // Legacy retained records can contain only a clock face, with no date or
  // offset. Keep that value visible, but do not pretend it can be converted.
  if (!valid) {
    return value ? (
      <time title="Original time shown; timezone conversion is unavailable">{value} <span className="text-[10px]">(timezone unknown)</span></time>
    ) : <span title="No timestamp available">Time unavailable</span>;
  }

  const date = new Date(value);
  if (!zone) {
    return (
      <time dateTime={date.toISOString()} aria-busy="true">
        <span className="text-ink-soft">Loading local time…</span>
        <noscript> {date.toISOString()} (UTC; enable JavaScript for your local timezone)</noscript>
      </time>
    );
  }

  return (
    <time dateTime={date.toISOString()} title={`${formatter(zone, true).format(date)} (${zone})`}>
      {formatter(zone, full).format(date)}
    </time>
  );
}

export function TimezoneNote() {
  const zone = useSyncExternalStore(subscribe, browserZone, serverZone);
  return (
    <p className="text-xs leading-relaxed text-ink-soft">
      {!zone
        ? "Detecting your browser’s timezone…"
        : zone === "UTC"
          ? "Times shown in your timezone: UTC."
          : `Times shown in your timezone: ${zone.replace(/_/g, " ")}.`}
      {" "}Dates and timezone labels are included for overnight trips.
    </p>
  );
}
