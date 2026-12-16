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
    version: "0.4.1",
    date: "2026-12-16",
    summary: "A compact stop table on train pages, a new icon, and better link previews.",
    changes: [
      "Stops on a train page now use the full width. The separate Positions box is gone, since it repeated the position at the top of the page.",
      "On desktop, a train’s stops have an optional compact table, with scheduled and actual times side by side.",
      "New app icon: tracks running to a signal lamp. It is drawn to fit iPhone and Android home screens, and stays clear in a browser tab.",
      "Shared links to stations and routes now have their own preview image, like trains, and all of them have a new look.",
      "Link previews now always use the address the site is opened at, so the image loads.",
      "The homepage train list is back to a single view, without the table added in 0.4.0.",
    ],
  },
  {
    version: "0.4.0",
    date: "2026-12-16",
    summary: "Pages that update themselves, saved trains and stations, and a compact table.",
    changes: [
      "Pages with live data now update themselves about once a minute while they are open. If you lose signal, the page stays as it was.",
      "Save a train or a station, and it shows at the top of the homepage. Saved trains follow the train number, so they keep working every day. No account needed.",
      "On desktop, the homepage train list has an optional compact table. It uses the full width, and you can sort it by any column.",
      "Station pages now use the station’s name in browser tabs and shared links, instead of its code.",
    ],
  },
  {
    version: "0.3.0",
    date: "2026-12-15",
    summary: "Full station boards, service alerts, and delays at a glance.",
    changes: [
      "Station boards now list every train still on its way, not only the next one due, with departure times.",
      "Amtrak service alerts now show on the train page, and trains with one are marked in lists.",
      "The homepage, route pages, and station boards now show how late each train is.",
      "Status labels are now in plain words, such as “5m late” instead of “5m lt”.",
      "Train pages now say how long ago the train last reported, and warn when a running train has been quiet for 20 minutes or more.",
      "Fixed the last reported time, which showed when the feed was rebuilt instead of when the train reported.",
      "Fixed trains showing as “at station” at stops that have no times.",
      "Fixed the schedule table on route pages, which showed raw timestamps instead of local times.",
      "Estimated departures are no longer shown earlier than the scheduled time, since trains wait for it.",
    ],
  },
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
