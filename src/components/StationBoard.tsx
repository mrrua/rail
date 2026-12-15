import Link from "next/link";
import type { StationBoardItem } from "@/lib/types";
import { TrainFlags } from "./TrainNotices";
import { LocalTime } from "./LocalTime";

export function StationBoard({
  title,
  items,
}: {
  title: string;
  items: StationBoardItem[];
}) {
  if (items.length === 0) {
    return (
      <section className="rounded-2xl border border-line/80 bg-paper/90 p-5">
        <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
        <p className="mt-3 text-sm text-ink-soft">
          No trains here in this update.
        </p>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-line/80 bg-paper/90">
      <div className="border-b border-line/60 bg-mist/40 px-4 py-3 sm:px-5">
        <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
      </div>
      <ul className="divide-y divide-line/50">
        {items.map((item) => (
          <li
            key={`${item.kind}-${item.trainId ?? item.trainNumber}`}
            className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3.5 transition-colors hover:bg-rail/[0.04] sm:px-5"
          >
            <div className="min-w-0 flex-[1_1_12rem]">
              <div className="flex items-center gap-2">
                <Link
                  href={`/trains/${item.trainId ?? item.trainNumber}`}
                  className="min-h-11 inline-flex items-center font-mono text-base font-semibold text-ink hover:text-rail-deep"
                >
                  {item.trainNumber}
                </Link>
                <span className="min-w-0 text-sm text-ink-soft">
                  {item.routeName}
                  {item.fromLabel && item.toLabel
                    ? ` · ${item.fromLabel} → ${item.toLabel}`
                    : null}
                </span>
              </div>
            </div>
            <div className="flex flex-[0_1_15rem] flex-col gap-1">
              <p className="text-sm text-ink">
                {item.kind === "arriving" ? (
                  <span className="mr-1.5 text-xs text-ink-soft">
                    {item.terminates ? "Arrives" : "Departs"}
                  </span>
                ) : null}
                <span className="font-mono tabular-nums"><LocalTime value={item.time} /></span>
              </p>
              {item.atStation ? (
                <p className="text-xs font-semibold text-signal">At station now</p>
              ) : item.arrivalTime ? (
                <p className="text-xs text-ink-soft">
                  Arrives <LocalTime value={item.arrivalTime} />
                </p>
              ) : null}
              <TrainFlags
                hasAlert={item.hasAlert}
                quietMinutes={item.quietMinutes}
                punctuality={item.punctuality}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
