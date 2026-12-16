import Link from "next/link";
import { getLiveBoard, stationBoard, type LiveBoard } from "@/lib/amtrak/board";
import { currentPunctuality } from "@/lib/amtrak/map";
import { stations as catalogStations } from "@/lib/data/stations";
import { parseSaved } from "@/lib/preferences";
import type { Train } from "@/lib/types";
import { LocalTime } from "./LocalTime";
import { SaveButton } from "./SaveButton";
import { TrainFlags } from "./TrainNotices";

const STATION_TRAINS = 3;
const cardClass = "rounded-2xl border border-line/80 bg-paper/90 py-2 pl-4 pr-2 sm:pl-5";
const rowClass =
  "flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg py-2 pr-2 text-sm hover:underline underline-offset-2";

export async function SavedSection({ savedCookie }: { savedCookie: string }) {
  const items = parseSaved(savedCookie);
  if (items.length === 0) return null;
  const board = await getLiveBoard();

  return (
    <section className="mx-auto mb-12 max-w-6xl px-4 sm:mb-14 sm:px-6">
      <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-[1.75rem]">
        Saved
      </h2>
      <ul className="mt-5 grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={`${item.kind}-${item.key}`} className={cardClass}>
            {item.kind === "train" ? (
              <SavedTrain number={item.key} board={board} savedCookie={savedCookie} />
            ) : (
              <SavedStation code={item.key} board={board} savedCookie={savedCookie} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Every trip that is out or about to leave; long routes have several. Else the last to finish. */
function tripsToShow(trains: Train[]): Train[] {
  const byDeparture = [...trains].sort(
    (a, b) => (Date.parse(a.originTime) || 0) - (Date.parse(b.originTime) || 0),
  );
  const current = byDeparture.filter((train) => train.status !== "complete");
  return current.length > 0 ? current : byDeparture.slice(-1);
}

function SavedTrain({
  number,
  board,
  savedCookie,
}: {
  number: string;
  board: LiveBoard;
  savedCookie: string;
}) {
  const trips = tripsToShow(board.trains.filter((train) => train.number === number));
  const routeName = trips[0]?.routeName ??
    board.routes.find((route) => route.trainNumbers.includes(number))?.name;
  const city = (code: string) => board.stationByCode[code]?.city ?? code;

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h3 className="min-w-0 font-semibold text-ink">
          <Link href={`/trains/${number}`} className="underline-offset-2 hover:underline">
            <span className="font-mono">{number}</span>
            {routeName ? ` ${routeName}` : null}
          </Link>
        </h3>
        <SaveButton
          item={{ kind: "train", key: number }}
          name={`train ${number}`}
          savedCookie={savedCookie}
          iconOnly
        />
      </div>
      {trips.length === 0 ? (
        <p className="py-2 text-sm text-ink-soft">Not in the latest update.</p>
      ) : (
        <>
          <p className="text-sm text-ink-soft">
            {city(trips[0].originCode)} → {city(trips[0].destinationCode)}
          </p>
          <ul className="mt-1 divide-y divide-line/50">
            {trips.map((train) => (
              <li key={train.id}>
                <Link href={`/trains/${train.id}`} className={rowClass}>
                  <span className="font-mono text-xs text-ink-soft">{train.id}</span>
                  <span className="text-ink">
                    {train.status === "pending" ? (
                      <>Departs <LocalTime value={train.originTime} /></>
                    ) : (
                      train.locationLabel ?? "No position yet"
                    )}
                  </span>
                  <TrainFlags
                    hasAlert={Boolean(train.alerts?.length)}
                    quietMinutes={train.quietMinutes}
                    punctuality={currentPunctuality(train)}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

async function SavedStation({
  code,
  board,
  savedCookie,
}: {
  code: string;
  board: LiveBoard;
  savedCookie: string;
}) {
  const name = board.stationByCode[code]?.name ??
    catalogStations.find((station) => station.code === code)?.name ?? code;
  const upcoming = (await stationBoard(code)).filter((item) => item.kind === "arriving");

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h3 className="min-w-0 font-semibold text-ink">
          <Link href={`/stations/${code}`} className="underline-offset-2 hover:underline">
            {name}
          </Link>
        </h3>
        <SaveButton
          item={{ kind: "station", key: code }}
          name={name}
          savedCookie={savedCookie}
          iconOnly
        />
      </div>
      {upcoming.length === 0 ? (
        <p className="py-2 text-sm text-ink-soft">No trains on the way in this update.</p>
      ) : (
        <ul className="divide-y divide-line/50">
          {upcoming.slice(0, STATION_TRAINS).map((item) => (
            <li key={item.trainId ?? item.trainNumber}>
              <Link href={`/trains/${item.trainId ?? item.trainNumber}`} className={rowClass}>
                <span className="font-mono font-semibold text-ink">{item.trainNumber}</span>
                <span className="text-ink">
                  {item.terminates ? "Arrives" : "Departs"} <LocalTime value={item.time} />
                </span>
                <TrainFlags
                  hasAlert={item.hasAlert}
                  quietMinutes={item.quietMinutes}
                  punctuality={item.punctuality}
                />
                <span className="w-full text-xs text-ink-soft">
                  {item.terminates ? `From ${item.fromLabel}` : `To ${item.toLabel}`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
