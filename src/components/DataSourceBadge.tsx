import { LocalTime } from "./LocalTime";

export function DataSourceBadge({
  source,
  updatedAt,
  error,
}: {
  source: "live" | "fallback";
  // Successful feed receipt time, never the newest train-report timestamp.
  updatedAt: string;
  error?: string;
}) {
  const live = source === "live";

  return (
    <div className="inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl border border-line/80 bg-paper/90 px-3 py-2 text-xs font-medium text-ink-soft">
      <span
        aria-hidden="true"
        className={`h-2 w-2 shrink-0 rounded-full ${live && !error ? "live-dot bg-lamp" : "bg-warn"}`}
      />
      <span className="min-w-0">
        {live ? "Data from " : "Amtraker is unavailable. "}
        {live ? (
          <a
            href="https://amtraker.com"
            className="font-semibold text-rail-deep underline-offset-2 hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            Amtraker
          </a>
        ) : (
          "Empty board."
        )}
      </span>
      {live && updatedAt ? (
        <>
          <span aria-hidden="true" className="hidden text-ink-soft/50 sm:inline">·</span>
          <span
            className="w-full font-mono text-[11px] text-ink-soft/90 sm:w-auto"
            title="When Rail successfully retrieved this feed, displayed in your browser’s timezone. Reusing cached data does not change this time."
          >
            Feed fetched at <LocalTime value={updatedAt} full />
          </span>
          <span className="w-full text-[11px] font-normal text-ink-soft">
            Individual train reports may be older. See each train’s last reported time.
          </span>
        </>
      ) : null}
      {error ? (
        <span className="text-bad" title={error}>
          {live ? "Refresh failed; showing cached data" : "Update failed"}
        </span>
      ) : null}
    </div>
  );
}
