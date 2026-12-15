import type {
  Punctuality, RouteMatrixCell, RouteMatrixColumn, RouteMatrixRow,
  RouteSummary, Station, StationBoardItem, StopEvent, StopState, Train, TrainStatus,
} from "../types";
import { routes as catalogRoutes } from "../data/routes";
import type { AmtrakerStationMeta, AmtrakerStop, AmtrakerTrain } from "./types";

const routeByNumber = new Map<string, { slug: string; name: string }>();
for (const route of catalogRoutes) {
  for (const number of route.trainNumbers) {
    routeByNumber.set(number, { slug: route.slug, name: route.name });
  }
}

export const ROUTE_SLUGS: Record<string, string> = {
  "Acela Express": "acela-express", Adirondack: "adirondack",
  "Amtrak Cascades": "amtrak-cascades", "Auto Train": "auto-train",
  Borealis: "borealis", "California Zephyr": "california-zephyr",
  "Capitol Corridor": "capitol-corridor", Cardinal: "cardinal",
  "Carolinian / Piedmont": "carolinian-piedmont", Carolinian: "carolinian-piedmont",
  Piedmont: "carolinian-piedmont", "City of New Orleans": "city-of-new-orleans",
  "Coast Starlight": "coast-starlight", Crescent: "crescent", Downeaster: "downeaster",
  "Empire Builder": "empire-builder", "Empire Service": "empire-service",
  "Ethan Allen Express": "ethan-allen-express", Floridian: "floridian",
  "Gold Runner": "gold-runner", "San Joaquins": "gold-runner",
  "Heartland Flyer": "heartland-flyer", Hiawatha: "hiawatha",
  Illini: "saluki-illinois", Saluki: "saluki-illinois",
  "Lincoln Service": "lincoln-illinois", "Illinois Zephyr": "illinois-zephyr",
  "Carl Sandburg": "illinois-zephyr", Keystone: "keystone",
  "Lake Shore Limited": "lake-shore-limited", "Maple Leaf": "maple-leaf",
  "Mardi Gras Service": "mardi-gras", "Berkshire Flyer": "berkshire-flyer",
  "Blue Water": "blue-water", "Pere Marquette": "pere-marquette", Wolverine: "wolverine",
  "Missouri River Runner": "missouri-river-runner", "Northeast Regional": "northeast-regional",
  "Pacific Surfliner": "pacific-surfliner", Pennsylvanian: "pennsylvanian",
  "Silver Meteor": "silver-meteor", Palmetto: "silver-palmetto",
  "Silver Service / Palmetto": "silver-palmetto", "Southwest Chief": "southwest-chief",
  "Sunset Limited": "sunset-limited", "Texas Eagle": "texas-eagle", Vermonter: "vermonter",
};

export function slugifyRoute(name: string): string {
  return ROUTE_SLUGS[name] ?? name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// Preserve instants, not server-local clock strings. Offsets and dates are
// essential when the viewer and station are in different timezones.
function timestamp(value: string | null | undefined): string | undefined {
  if (!value || !/(Z|[+-]\d{2}:?\d{2})$/i.test(value)) return undefined;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : undefined;
}

export function punctualityFromTimes(
  actualOrEst: string | null | undefined,
  scheduled: string | null | undefined,
): Punctuality {
  const actual = timestamp(actualOrEst);
  const sch = timestamp(scheduled);
  // Without both times there is nothing to compare, so never claim "on time".
  if (!actual || !sch) return { kind: "scheduled" };
  const delta = Math.round((Date.parse(actual) - Date.parse(sch)) / 60000);
  if (Math.abs(delta) <= 2) return { kind: "on_time" };
  return delta < 0 ? { kind: "early", minutes: -delta } : { kind: "late", minutes: delta };
}

function mapTrainStatus(state: string): TrainStatus {
  return state === "Active" ? "active" : state === "Completed" ? "complete" : "pending";
}

function mapDirection(heading: string, origin: string, dest: string): Train["direction"] {
  const h = heading.toUpperCase();
  if (h.includes("E") && !h.includes("W")) return "eastbound";
  if (h.includes("W") && !h.includes("E")) return "westbound";
  if (h.includes("N") && !h.includes("S")) return "northbound";
  if (h.includes("S") && !h.includes("N")) return "southbound";
  return origin < dest ? "eastbound" : "westbound";
}

function mapStop(stop: AmtrakerStop, eventCode: string): StopEvent {
  // Amtraker also uses "Station" for stops it has no times for. Those are not
  // trains standing at a platform.
  const state: StopState = stop.status === "Departed" ? "departed"
    : stop.status === "Station" && (stop.arr || stop.dep) ? "arrived"
    : stop.status === "Enroute" && stop.code === eventCode ? "en_route" : "upcoming";
  // At a station only arrival is actual; departure is still an estimate.
  const departed = state === "departed";
  const arrived = state === "arrived";
  const ref = departed ? stop.dep || stop.arr : stop.arr || stop.dep;
  const scheduled = departed ? stop.schDep || stop.schArr : stop.schArr || stop.schDep;
  return {
    stationCode: stop.code, stationName: stop.name, state,
    timezone: stop.tz,
    punctuality: punctualityFromTimes(ref, scheduled),
    scheduledArrival: timestamp(stop.schArr),
    scheduledDeparture: timestamp(stop.schDep),
    actualArrival: departed || arrived ? timestamp(stop.arr) : undefined,
    actualDeparture: departed ? timestamp(stop.dep) : undefined,
    estimatedArrival: !departed && !arrived ? timestamp(stop.arr) : undefined,
    estimatedDeparture: !departed ? timestamp(stop.dep) : undefined,
  };
}

function mapStops(raw: AmtrakerTrain): StopEvent[] {
  const stops = raw.stations.map((s) => mapStop(s, raw.eventCode));
  const reached = stops.findLastIndex((s) => s.state !== "upcoming");
  return stops.map((stop, i) => {
    // A stop with no report is behind the train once any later stop has been reached.
    if (i < reached && stop.state === "upcoming") return { ...stop, state: "departed" };
    // The feed often estimates leaving as soon as the train arrives early, but
    // trains wait for their scheduled departure. Never tell someone to miss one.
    const { estimatedDeparture: estimate, scheduledDeparture: scheduled } = stop;
    if (i < stops.length - 1 && estimate && scheduled && estimate < scheduled) {
      return { ...stop, estimatedDeparture: scheduled };
    }
    return stop;
  });
}

function mapAlerts(raw: AmtrakerTrain): string[] {
  const alerts = (raw.alerts ?? []).map((a) => a?.message?.trim()).filter((m) => !!m);
  const status = raw.statusMsg?.trim();
  if (status) {
    alerts.push(/^service disruption$/i.test(status)
      ? "Amtrak reports a service disruption for this train. Some times may be missing or wrong."
      : status);
  }
  return [...new Set(alerts)];
}

const QUIET_AFTER_MINUTES = 20;

/**
 * Measured against the feed's fetch time, not the viewer's clock, so a page
 * left open does not accuse the train of going quiet.
 */
function quietMinutes(reportedAt: string | undefined, fetchedAt: string): number | undefined {
  if (!reportedAt) return undefined;
  const minutes = Math.floor((Date.parse(fetchedAt) - Date.parse(reportedAt)) / 60000);
  return minutes >= QUIET_AFTER_MINUTES ? minutes : undefined;
}

/** How the train is doing now: where it is, else its next stop, else the last one it left. */
export function currentPunctuality(train: Train): Punctuality {
  const { stops, status } = train;
  if (status === "pending" && stops[0]) {
    return punctualityFromTimes(stops[0].estimatedDeparture, stops[0].scheduledDeparture);
  }
  const next = status === "complete" ? undefined
    : stops.find((s) => s.state === "arrived" || s.state === "en_route")
      ?? stops.find((s) => s.state === "upcoming");
  if (next && next.punctuality.kind !== "scheduled") return next.punctuality;
  return stops.findLast((s) => s.state === "departed" && s.punctuality.kind !== "scheduled")
    ?.punctuality ?? { kind: "scheduled" };
}

export function mapTrain(raw: AmtrakerTrain, fetchedAt: string): Train {
  const first = raw.stations[0];
  const speed = typeof raw.velocity === "number" && raw.velocity > 0 ? Math.round(raw.velocity) : undefined;
  const locationLabel = raw.trainState === "Predeparture"
    ? `Awaiting departure from ${raw.origName}`
    : raw.trainState === "Completed" ? `Arrived ${raw.destName}`
    : raw.eventName ? `Near ${raw.eventName} [${raw.eventCode}]` : undefined;
  const number = String(raw.trainNumRaw || raw.trainNum);
  const catalog = routeByNumber.get(number);
  // Before departure the feed's report time is a placeholder, often in the future.
  const reportedAt = raw.trainState === "Predeparture" ? undefined : timestamp(raw.lastValTS);
  return {
    id: raw.trainID, number,
    routeSlug: catalog?.slug ?? slugifyRoute(raw.routeName),
    routeName: catalog?.name ?? raw.routeName,
    status: mapTrainStatus(raw.trainState),
    direction: mapDirection(raw.heading, raw.origCode, raw.destCode),
    originCode: raw.origCode, destinationCode: raw.destCode,
    originTime: timestamp(first?.dep || first?.schDep || first?.schArr) ?? "–",
    originDate: "", speedMph: speed, locationLabel,
    updatedAt: raw.updatedAt || raw.lastValTS,
    reportedAt,
    quietMinutes: raw.trainState === "Active" ? quietMinutes(reportedAt, fetchedAt) : undefined,
    alerts: mapAlerts(raw),
    stops: mapStops(raw),
    positions: raw.trainState === "Active" && locationLabel ? [{
      time: timestamp(raw.lastValTS) ?? timestamp(raw.updatedAt) ?? "–",
      description: locationLabel, speedMph: speed,
    }] : [],
    hasRecentUpdate: raw.trainState === "Active", heading: raw.heading, provider: raw.provider,
  };
}

export function mapStation(raw: AmtrakerStationMeta): Station {
  return {
    code: raw.code, name: raw.state ? `${raw.name}, ${raw.state}` : raw.name,
    city: (raw.city || raw.name).trim(), state: (raw.state || "").trim(),
  };
}

export function buildRouteSummaries(trains: Train[]): RouteSummary[] {
  const bySlug = new Map<string, RouteSummary>();
  for (const train of trains) {
    let route = bySlug.get(train.routeSlug);
    if (!route) {
      route = { slug: train.routeSlug, name: train.routeName, active: 0, complete: 0, pending: 0, trainNumbers: [] };
      bySlug.set(train.routeSlug, route);
    }
    if (train.status === "active") route.active++;
    else if (train.status === "complete") route.complete++;
    else route.pending++;
    if (!route.trainNumbers.includes(train.number)) route.trainNumbers.push(train.number);
  }
  for (const route of bySlug.values()) route.trainNumbers.sort((a, b) => Number(a) - Number(b) || a.localeCompare(b));
  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** Every train that has called here or still will, not only the next one due. */
export function buildStationBoard(code: string, trains: Train[]): StationBoardItem[] {
  const items: StationBoardItem[] = [];
  for (const train of trains) {
    const index = train.stops.findIndex((s) => s.stationCode === code.toUpperCase());
    if (index < 0) continue;
    const stop = train.stops[index];
    const base = {
      trainNumber: train.number, routeName: train.routeName, trainId: train.id,
      hasAlert: Boolean(train.alerts?.length), quietMinutes: train.quietMinutes,
    };
    if (stop.state === "departed") {
      items.push({ ...base, kind: "departed", punctuality: stop.punctuality,
        time: stop.actualDeparture || stop.actualArrival || stop.scheduledDeparture || stop.scheduledArrival });
      continue;
    }
    if (train.status === "complete" || stop.state === "skipped") continue;

    const arrival = stop.actualArrival || stop.estimatedArrival;
    const scheduledDeparture = stop.scheduledDeparture || stop.scheduledArrival;
    const terminates = index === train.stops.length - 1;
    // People board by departure time. The last stop only has an arrival.
    const time = terminates
      ? arrival || stop.scheduledArrival || scheduledDeparture
      : stop.estimatedDeparture || arrival || scheduledDeparture;
    items.push({ ...base, kind: "arriving", time, terminates,
      atStation: stop.state === "arrived",
      arrivalTime: !terminates && index > 0 && arrival !== time ? arrival : undefined,
      punctuality: terminates || !stop.estimatedDeparture
        ? stop.punctuality
        : punctualityFromTimes(stop.estimatedDeparture, scheduledDeparture) });
  }
  // Sort instants, not clock faces (which break at midnight).
  const at = (item: StationBoardItem) => (item.time && Date.parse(item.time)) || 0;
  return items.sort((a, b) => at(a) - at(b));
}

export function buildRouteMatrix(trains: Train[]): {
  columns: RouteMatrixColumn[]; rows: RouteMatrixRow[];
} | null {
  const active = trains.filter((t) => t.status === "active" || t.status === "pending");
  if (!active.length) return null;
  const spine = [...active].sort((a, b) => b.stops.length - a.stops.length)[0];
  const columns: RouteMatrixColumn[] = active.map((train) => ({
    trainNumber: train.number,
    direction: train.direction === "westbound" || train.direction === "northbound" ? "↑" : "↓",
    speedMph: train.speedMph, status: train.status, trainId: train.id,
  }));
  const rows: RouteMatrixRow[] = spine.stops.map(({ stationCode }) => ({
    stationCode,
    cells: active.map((train): RouteMatrixCell => {
      const stop = train.stops.find((s) => s.stationCode === stationCode);
      if (!stop) return { marker: "empty" };
      if (stop.state === "skipped") return { marker: "pass" };
      return {
        time: stop.actualDeparture || stop.actualArrival || stop.estimatedDeparture || stop.estimatedArrival || stop.scheduledDeparture || stop.scheduledArrival,
        punctuality: stop.punctuality,
      };
    }),
  }));
  return { columns, rows };
}

export function pickBestTrain(trains: Train[]): Train | undefined {
  const rank = { active: 0, pending: 1, complete: 2 };
  return [...trains].sort((a, b) => rank[a.status] - rank[b.status] || Date.parse(b.updatedAt) - Date.parse(a.updatedAt))[0];
}
