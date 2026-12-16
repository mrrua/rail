/** Viewer preferences. They live in cookies so the server can render them without a flash. */

/** How a train page lays out its stops. */
export type StopsView = "list" | "table";

export const VIEW_COOKIE = "rail-stops-view";
export const SAVED_COOKIE = "rail-saved";
export type PreferenceName = typeof VIEW_COOKIE | typeof SAVED_COOKIE;

/** Browsers cap cookie lifetimes at 400 days. */
export const PREFERENCE_MAX_AGE = 400 * 24 * 60 * 60;

export function parseStopsView(value: string | undefined): StopsView {
  return value === "table" ? "table" : "list";
}

/**
 * Saved items are stored as "T5.SCHI": train 5 and station CHI. Trains are
 * saved by number, not by trip, so a saved train still works tomorrow.
 */
export type SavedItem = { kind: "train" | "station"; key: string };

const MAX_SAVED = 50;

export function parseSaved(value: string | undefined): SavedItem[] {
  const seen = new Set<string>();
  const items: SavedItem[] = [];
  for (const token of (value ?? "").split(".")) {
    if (!/^(T\d{1,5}|S[A-Z0-9]{2,5})$/.test(token) || seen.has(token)) continue;
    seen.add(token);
    items.push({ kind: token[0] === "T" ? "train" : "station", key: token.slice(1) });
  }
  return items.slice(-MAX_SAVED);
}

export function serializeSaved(items: SavedItem[]): string {
  return items
    .slice(-MAX_SAVED)
    .map((item) => `${item.kind === "train" ? "T" : "S"}${item.key}`)
    .join(".");
}

export function isSaved(items: SavedItem[], { kind, key }: SavedItem): boolean {
  return items.some((item) => item.kind === kind && item.key === key);
}

/** Returns a clean value, or undefined when `name` is not a preference. */
export function cleanPreference(name: unknown, value: unknown):
  | { name: PreferenceName; value: string }
  | undefined {
  if (typeof value !== "string") return undefined;
  if (name === VIEW_COOKIE) return { name, value: parseStopsView(value) };
  if (name === SAVED_COOKIE) return { name, value: serializeSaved(parseSaved(value)) };
  return undefined;
}
