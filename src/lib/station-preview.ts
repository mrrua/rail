import type { Metadata } from "next";
import { getStation } from "@/lib/amtrak/board";
import { stations as catalogStations } from "@/lib/data/stations";

export async function stationMetadata(rawCode: string): Promise<Metadata> {
  const code = rawCode.toUpperCase();
  // The catalog answers without waiting for the feed. It does not have every station.
  const station = catalogStations.find((s) => s.code === code) ?? (await getStation(code));
  if (!station) return { title: "Station not found" };

  const title = `${station.name} (${code})`;
  const description =
    `Amtrak arrivals and departures at ${station.name}, with live delays. Unofficial Amtrak status.`;
  const path = `/stations/${code}`;
  const image = { url: "/og.png", width: 1200, height: 630, alt: "Rail: live Amtrak train status" };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Rail",
      locale: "en_US",
      url: path,
      title: `${title} · Rail`,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · Rail`,
      description,
      images: [{ url: image.url, alt: image.alt }],
    },
  };
}
