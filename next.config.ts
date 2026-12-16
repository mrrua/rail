import { execSync } from "node:child_process";
import type { NextConfig } from "next";
import pkg from "./package.json";

/**
 * One ID per deploy, for version skew protection: after a deploy, open tabs
 * from the old build do a full reload instead of a client navigation that the
 * new server can't serve. A non-empty NEXT_DEPLOYMENT_ID env var overrides it.
 * Without git (e.g. a container without .git), the build time keeps it unique.
 */
function deploymentId(): string {
  let rev = "";
  try {
    rev = execSync("git rev-parse --short=12 HEAD", {
      stdio: ["ignore", "pipe", "ignore"],
    }).toString().trim();
  } catch {
    rev = Date.now().toString(36);
  }
  // Only letters, digits, "-" and "_" are allowed.
  return `v${pkg.version}-${rev}`.replace(/[^a-zA-Z0-9_-]/g, "_");
}

const nextConfig: NextConfig = {
  deploymentId: deploymentId(),
  // Self-contained server for the Docker image (see Dockerfile).
  output: "standalone",
  // Link preview fetchers that only read <head>. This replaces Next.js's own list,
  // so it repeats the ones that matter and adds apps it misses (Bluesky, Signal, Mastodon...).
  htmlLimitedBots:
    /bot|crawl|spider|preview|facebookexternalhit|facebookcatalog|WhatsApp|Signal|Cardyb|Mastodon|Iframely|Embedly|Pinterest|Slurp|yandex|tumblr|vkShare|ia_archiver|Yeti|Google-|-Google|Lighthouse/i,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
