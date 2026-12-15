import type { Punctuality, TrainStatus } from "./types";

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const rest = minutes % 60;
  return rest ? `${Math.floor(minutes / 60)}h ${rest}m` : `${Math.floor(minutes / 60)}h`;
}

export function formatPunctuality(p: Punctuality): string {
  switch (p.kind) {
    case "on_time":
      return "On time";
    case "early":
    case "late":
      return `${formatDuration(p.minutes)} ${p.kind}`;
    case "scheduled":
      return "Scheduled";
  }
}

export function punctualityTone(
  p: Punctuality,
): "good" | "warn" | "bad" | "neutral" {
  switch (p.kind) {
    case "on_time":
    case "early":
      return "good";
    case "late":
      return p.minutes >= 30 ? "bad" : "warn";
    case "scheduled":
      return "neutral";
  }
}

export function countLine(
  counts: { n: number; label: string }[],
  empty = "Nothing out.",
): string {
  const parts = counts
    .filter((count) => count.n > 0)
    .map((count) => `${count.n} ${count.label}`);
  if (parts.length === 0) return empty;
  return `${parts.join(", ")}.`;
}

export function statusLabel(status: TrainStatus): string {
  switch (status) {
    case "active":
      return "Active";
    case "complete":
      return "Complete";
    case "pending":
      return "Pending";
  }
}

export function formatUpdatedAt(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
    timeZone: "America/New_York",
  });
}
