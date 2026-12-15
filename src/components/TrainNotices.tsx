import { formatDuration } from "@/lib/format";
import type { Punctuality } from "@/lib/types";
import { PunctualityPill } from "./StatusPill";

const flagClass =
  "inline-flex items-center whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px] font-semibold";

/** Compact markers for lists: alert, gone quiet, and how late the train is. */
export function TrainFlags({
  hasAlert,
  quietMinutes,
  punctuality,
}: {
  hasAlert?: boolean;
  quietMinutes?: number;
  punctuality: Punctuality;
}) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {hasAlert ? (
        <span className={`${flagClass} bg-bad text-white`}>Service alert</span>
      ) : null}
      {quietMinutes ? (
        <span className={`${flagClass} bg-warn/10 text-ink`}>
          No report for {formatDuration(quietMinutes)}
        </span>
      ) : null}
      {punctuality.kind !== "scheduled" ? <PunctualityPill value={punctuality} /> : null}
    </span>
  );
}

/** Full-width notices for the train page. */
export function TrainNotices({
  alerts = [],
  quietMinutes,
}: {
  alerts?: string[];
  quietMinutes?: number;
}) {
  if (alerts.length === 0 && !quietMinutes) return null;
  return (
    <div className="mt-6 space-y-3">
      {alerts.length > 0 ? (
        <section
          aria-label="Service alerts"
          className="rounded-xl border border-bad/40 bg-bad/10 px-4 py-3.5 sm:px-5"
        >
          <h2 className="text-sm font-semibold text-ink">
            {alerts.length === 1 ? "Service alert" : "Service alerts"}
          </h2>
          <ul className="mt-1 space-y-1.5 text-sm leading-relaxed text-ink">
            {alerts.map((alert) => (
              <li key={alert} className="whitespace-pre-line break-words">{alert}</li>
            ))}
          </ul>
        </section>
      ) : null}
      {quietMinutes ? (
        <section
          aria-label="Train not reporting"
          className="rounded-xl border border-warn/50 bg-warn/10 px-4 py-3.5 text-sm leading-relaxed text-ink sm:px-5"
        >
          <span className="font-semibold">
            This train hasn&apos;t reported for {formatDuration(quietMinutes)}.
          </span>{" "}
          Its position and estimated times may be out of date.
        </section>
      ) : null}
    </div>
  );
}
