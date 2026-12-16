import { getRoute } from "@/lib/amtrak/board";
import { shareCard } from "@/lib/share-card";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const route = await getRoute((await params).slug);
  if (!route) return new Response(null, { status: 404 });
  return shareCard({
    eyebrow: "Amtrak route",
    title: route.name.slice(0, 60),
    subtitle: "Every train on the line, live",
  });
}
