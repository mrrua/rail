import pkg from "../../package.json";

/**
 * Release notes, newest first. Versions are major.minor.patch.
 *
 * To ship a release: bump "version" in package.json, then add an entry at the
 * top of this list with the same version. The build fails if they disagree.
 */
export type Release = {
  version: string;
  date: string; // YYYY-MM-DD
  summary: string;
  changes: string[];
};

export const releases: Release[] = [
  {
    version: "0.2.0",
    date: "2026-12-14",
    summary: "Local times, share previews, and release notes.",
    changes: [
      "Times now show in your own timezone, with the date, so overnight trips read correctly.",
      "Shared train links now show a preview image with the route and the trip.",
      "The data badge says when the feed was last fetched, and says so when a refresh fails and cached data is showing.",
      "The stop list on a finished train no longer points at a “next stop”.",
      "The version number and these release notes are now on the homepage.",
      "Rebuilt the Amtraker data mapping and the stop timeline.",
      "Deploys now build the app inside a small, self-contained image.",
      "After a new deploy, pages left open reload cleanly instead of failing.",
      "Upgraded Next.js to 16.5.1 for security fixes.",
    ],
  },
  {
    version: "0.1.0",
    date: "2026-10-22",
    summary: "First release.",
    changes: [
      "Live Amtrak status by route, station, and train number, with search on the homepage.",
      "Route pages with a stop matrix and the trains on that line.",
      "Station boards with departed trains and the next one due.",
      "Trains are kept after Amtraker drops them, for the rest of the service day.",
      "Mobile tab bar and Add to Home Screen.",
    ],
  },
];

export const currentVersion: string = pkg.version;

if (releases[0]?.version !== currentVersion) {
  throw new Error(
    `package.json is at ${currentVersion} but the newest release note is ${releases[0]?.version}. Add a note to src/lib/releases.ts.`,
  );
}
