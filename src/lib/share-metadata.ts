import type { Metadata } from "next";

/** Title, description, and link preview for a page that has its own share image. */
export function shareMetadata({
  title,
  description,
  path,
  imageAlt,
}: {
  title: string;
  description: string;
  path: string;
  imageAlt: string;
}): Metadata {
  const image = {
    url: `${path}/share-image`,
    width: 1200,
    height: 630,
    alt: imageAlt,
    type: "image/png",
  };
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
