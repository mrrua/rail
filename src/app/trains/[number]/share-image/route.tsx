import { shareCard } from "@/lib/share-card";
import { getTrainPreview } from "@/lib/train-preview";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ number: string }> },
) {
  const { number } = await params;
  const preview = await getTrainPreview(number);
  return shareCard({
    eyebrow: (preview.route ?? "Amtrak").slice(0, 54),
    title: `Train ${preview.number}`,
    subtitle: preview.journey?.slice(0, 88) ?? "Every stop, with live arrival estimates",
  });
}
