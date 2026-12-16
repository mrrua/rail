import { shareCard } from "@/lib/share-card";
import { findStation } from "@/lib/station-preview";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const station = await findStation((await params).code);
  if (!station) return new Response(null, { status: 404 });
  return shareCard({
    eyebrow: `Station ${station.code}`,
    title: station.name.slice(0, 60),
    subtitle: "Live arrivals and departures",
  });
}
