import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LiveUpdates } from "@/components/LiveUpdates";
import { SaveButton } from "@/components/SaveButton";
import { StationBoard } from "@/components/StationBoard";
import { getStation, stationBoard } from "@/lib/amtrak/board";
import { stations as catalogStations } from "@/lib/data/stations";
import { SAVED_COOKIE } from "@/lib/preferences";
import { stationMetadata } from "@/lib/station-preview";

export function generateStaticParams() {
  return catalogStations.slice(0, 40).map((station) => ({
    code: station.code,
  }));
}

export async function generateMetadata({
  params,
}: PageProps<"/stations/[code]">): Promise<Metadata> {
  const { code } = await params;
  return stationMetadata(code);
}

async function StationFromParams({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <StationBody code={code} />;
}

async function StationBody({ code }: { code: string }) {
  const station = await getStation(code);
  if (!station) notFound();

  const board = await stationBoard(station.code);
  const savedCookie = (await cookies()).get(SAVED_COOKIE)?.value ?? "";
  const arriving = board.filter((i) => i.kind === "arriving");
  const departed = board.filter((i) => i.kind === "departed");

  return (
    <>
      <LiveUpdates />
      <p className="font-mono text-sm font-semibold text-rail">{station.code}</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink">
          {station.name}
        </h1>
        <SaveButton
          item={{ kind: "station", key: station.code }}
          name={station.name}
          savedCookie={savedCookie}
        />
      </div>
      <p className="mt-3 text-base text-ink-soft">
        Arrivals and departures.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <StationBoard title="Upcoming trains" items={arriving} />
        <StationBoard title="Departed trains" items={departed} />
      </div>

      {station.connections?.length ? (
        <section className="mt-10">
          <h2 className="font-display text-xl font-semibold text-ink">
            Connecting services
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {station.connections.map((c) => (
              <li
                key={c}
                className="rounded-full border border-line bg-paper px-3 py-1 text-sm text-ink-soft"
              >
                {c}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

export default function StationDetailPage({
  params,
}: PageProps<"/stations/[code]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <Suspense
        fallback={<p className="text-sm text-ink-soft">Loading station...</p>}
      >
        <StationFromParams params={params} />
      </Suspense>
    </div>
  );
}
