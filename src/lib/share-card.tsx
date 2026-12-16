import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const SHARE_SIZE = { width: 1200, height: 630 };

const INK = "#24344a";

async function dataUrl(file: string, type: string): Promise<string | undefined> {
  try {
    const bytes = await readFile(path.join(process.cwd(), "public", file));
    return `data:${type};base64,${bytes.toString("base64")}`;
  } catch {
    return undefined; // The card still reads without its artwork.
  }
}

let artwork: Promise<[string | undefined, string | undefined]> | undefined;

/** The renderer only ships a regular weight, so headings are thickened with an outline. */
const bold = (width: number) => ({ WebkitTextStroke: `${width}px ${INK}` });

/** The picture shown when a link is shared. Leave out live times: apps cache these for days. */
export async function shareCard({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}): Promise<ImageResponse> {
  artwork ??= Promise.all([
    dataUrl("share-background.jpg", "image/jpeg"),
    dataUrl("icons/icon-192.png", "image/png"),
  ]);
  const [background, icon] = await artwork;
  const titleSize = title.length > 30 ? 68 : title.length > 18 ? 84 : 120;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "52px 64px",
          background: "#b4c0cf",
          color: INK,
          position: "relative",
        }}
      >
        {background ? (
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
          <img src={background} {...SHARE_SIZE} style={{ position: "absolute", top: 0, left: 0 }} />
        ) : null}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          {icon ? <img src={icon} width={68} height={68} /> : null}
          <div style={{ display: "flex", fontSize: 44, letterSpacing: -1, ...bold(2) }}>Rail</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 900 }}>
          <div style={{ display: "flex", fontSize: 34, ...bold(0.6) }}>{eyebrow}</div>
          <div
            style={{
              display: "flex",
              fontSize: titleSize,
              letterSpacing: -titleSize / 30,
              lineHeight: 1.08,
              marginTop: 10,
              ...bold(titleSize / 24),
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", fontSize: 38, marginTop: 22, ...bold(0.6) }}>{subtitle}</div>
        </div>

        <div style={{ display: "flex", fontSize: 22 }}>
          Unofficial. Not affiliated with Amtrak.
        </div>
      </div>
    ),
    {
      ...SHARE_SIZE,
      headers: {
        // Preview crawlers can reuse the artwork without repeated image renders.
        "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
      },
    },
  );
}
