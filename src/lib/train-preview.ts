import type { Metadata } from "next";
import { getLiveBoard, getTrain } from "@/lib/amtrak/board";

/** Share cards deliberately omit volatile ETAs: social sites cache previews. */
export async function getTrainPreview(key: string) {
  const train = await getTrain(key);
  const board = await getLiveBoard();
  const number = train?.number ?? key.split("-")[0].slice(0, 12);
  const route = train?.routeName ?? board.routes.find((r) =>
    r.trainNumbers.includes(number),
  )?.name;
  const origin = train
    ? board.stationByCode[train.originCode]?.city ?? train.originCode
    : undefined;
  const destination = train
    ? board.stationByCode[train.destinationCode]?.city ?? train.destinationCode
    : undefined;
  const journey = origin && destination ? `${origin} → ${destination}` : undefined;
  const title = `Train ${number}${route ? ` · ${route}` : ""}`;
  const description = journey
    ? `${journey}. Follow Amtrak train ${number} on Rail for arrival estimates, stops, and live progress. Unofficial Amtrak status.`
    : `Follow Amtrak train ${number}${route ? ` on the ${route}` : ""} on Rail for arrival estimates, stops, and live progress. Unofficial Amtrak status.`;
  return { number, route, journey, title, description };
}

export async function trainMetadata(key: string): Promise<Metadata> {
  const preview = await getTrainPreview(key);
  const path = `/trains/${encodeURIComponent(key)}`;
  const image = {
    url: `${path}/share-image`,
    width: 1200,
    height: 630,
    alt: `${preview.title}${preview.journey ? `: ${preview.journey}` : ""} · Rail`,
    type: "image/png",
  };
  return {
    title: preview.title,
    description: preview.description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Rail",
      locale: "en_US",
      url: path,
      title: `${preview.title} · Rail`,
      description: preview.description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: `${preview.title} · Rail`,
      description: preview.description,
      images: [{ url: image.url, alt: image.alt }],
    },
  };
}
