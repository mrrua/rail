import type { Metadata } from "next";
import { currentVersion, releases } from "@/lib/releases";

export const metadata: Metadata = {
  title: "Release notes",
  description: "What changed in each version of Rail.",
};

const dateFormat = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

export default function ReleasesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">
        Version {currentVersion}
      </p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-ink">
        Release notes
      </h1>

      <ol className="mt-10 space-y-6">
        {releases.map((release) => (
          <li
            key={release.version}
            id={`v${release.version}`}
            className="scroll-mt-24 rounded-2xl border border-line/80 bg-paper/90 p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 className="font-mono text-xl font-semibold text-ink">
                v{release.version}
              </h2>
              <time dateTime={release.date} className="text-sm text-ink-soft">
                {dateFormat.format(new Date(`${release.date}T00:00:00Z`))}
              </time>
            </div>
            <p className="mt-2 text-[15px] text-ink">{release.summary}</p>
            <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-soft">
              {release.changes.map((change) => (
                <li key={change}>{change}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
