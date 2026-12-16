import type { Metadata } from "next";
import { getStation } from "@/lib/amtrak/board";
import { stations as catalogStations } from "@/lib/data/stations";
import { shareMetadata } from "@/lib/share-metadata";
import type { Station } from "@/lib/types";

/** The catalog answers without waiting for the feed. It does not have every station. */
export async function findStation(rawCode: string): Promise<Station | undefined> {
  const code = rawCode.toUpperCase();
  return catalogStations.find((s) => s.code === code) ?? (await getStation(code));
}

export async function stationMetadata(code: string): Promise<Metadata> {
  const station = await findStation(code);
  if (!station) return { title: "Station not found" };
  return shareMetadata({
    title: `${station.name} (${station.code})`,
    description:
      `Amtrak arrivals and departures at ${station.name}, with live delays. Unofficial Amtrak status.`,
    path: `/stations/${station.code}`,
    imageAlt: `${station.name}: live Amtrak arrivals and departures · Rail`,
  });
}
