import { ImageResponse } from "next/og";
import { getTrainPreview } from "@/lib/train-preview";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ number: string }> },
) {
  const { number } = await params;
  const preview = await getTrainPreview(number);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "48px 64px",
          background: "linear-gradient(125deg, #f5f7fa 0%, #e7edf3 65%, #d3dfe9 100%)",
          color: "#304056",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 44, fontWeight: 700, letterSpacing: -2 }}>Rail</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 20, color: "#5c656e" }}>
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#e6a322" }} />
            AMTRAK TRAIN TRACKER
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 12 }}>
          <div style={{ display: "flex", fontSize: 28, color: "#5c656e", marginBottom: 12 }}>
            {(preview.route ?? "Amtrak").slice(0, 54)}
          </div>
          <div style={{ display: "flex", fontSize: preview.number.length > 6 ? 82 : 112, fontWeight: 700, letterSpacing: -5, lineHeight: 1.1 }}>
            Train {preview.number}
          </div>
          <div style={{ display: "flex", fontSize: 32, marginTop: 22, maxWidth: 1050 }}>
            {preview.journey?.slice(0, 88) ?? "Every stop. Every arrival. Follow the journey."}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", alignItems: "center", width: "100%" }}>
            <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#304056" }} />
            <div style={{ height: 4, width: 300, background: "#304056" }} />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: "50%", background: "#f8e5bb", border: "3px solid #a56e16" }}>
              <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#a56e16" }} />
            </div>
            <div style={{ height: 4, flex: 1, background: "#c5d0db" }} />
            <div style={{ width: 18, height: 18, borderRadius: "50%", border: "3px solid #9aabba", background: "#e7edf3" }} />
            <div style={{ height: 4, width: 160, background: "#c5d0db" }} />
            <div style={{ width: 18, height: 18, borderRadius: "50%", border: "3px solid #9aabba", background: "#e7edf3" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, color: "#5c656e" }}>
            <span>Arrival estimates · Stops · Live progress</span>
            <span>Unofficial · Not affiliated with Amtrak</span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        // Preview crawlers can reuse the artwork without repeated image renders.
        "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
      },
    },
  );
}
