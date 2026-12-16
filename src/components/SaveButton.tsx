"use client";

import { useRouter } from "next/navigation";
import {
  isSaved,
  parseSaved,
  SAVED_COOKIE,
  serializeSaved,
  type SavedItem,
} from "@/lib/preferences";
import { readPreference, usePreference, writePreference } from "@/lib/preferences-client";

export function SaveButton({
  item,
  name,
  savedCookie,
  iconOnly = false,
}: {
  item: SavedItem;
  /** What is being saved, for screen readers: "train 5" or a station name. */
  name: string;
  savedCookie: string;
  iconOnly?: boolean;
}) {
  const router = useRouter();
  const saved = isSaved(parseSaved(usePreference(SAVED_COOKIE, savedCookie)), item);

  async function toggle() {
    const current = parseSaved(readPreference(SAVED_COOKIE));
    const next = isSaved(current, item)
      ? current.filter((other) => !(other.kind === item.kind && other.key === item.key))
      : [...current, item];
    // Refreshing also drops the cached homepage, which lists what is saved.
    if (await writePreference(SAVED_COOKIE, serializeSaved(next))) router.refresh();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={`Save ${name}`}
      title={saved ? "Remove from saved" : "Save to the homepage"}
      className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition ${
        iconOnly
          ? "min-w-11 text-ink-soft hover:text-ink"
          : "border border-line bg-paper/90 px-4 text-ink hover:border-rail/40"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={`h-5 w-5 ${saved ? "fill-lamp stroke-signal" : "fill-none stroke-current"}`}
        strokeWidth="1.8"
        strokeLinejoin="round"
      >
        <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z" />
      </svg>
      {iconOnly ? null : saved ? "Saved" : "Save"}
    </button>
  );
}
