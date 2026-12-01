/**
 * Poland Regional Distribution Planner: illustrative model.
 *
 * Everything in this file is synthetic. City demand, hub positions, costs and
 * parameters are invented for a learning prototype and do not come from any
 * coursework, company or real dataset. Positions are rough approximations on a
 * simplified planar projection and exist only to make the schematic map readable.
 */

export type ServiceLevel = 90 | 95 | 98;

/** Standard normal z-scores (one-sided) for the three service-level presets. */
export const Z_VALUES: Record<ServiceLevel, number> = {
  90: 1.2816,
  95: 1.6449,
  98: 2.0537,
};

export const SERVICE_LEVELS: ServiceLevel[] = [90, 95, 98];

/** Demo assumption: working days per year used to convert annual to daily demand. */
export const WORKING_DAYS_PER_YEAR = 250;

/** Currency label for every monetary proxy. "c.u." = illustrative currency units. */
export const CURRENCY_LABEL = "c.u.";

export interface Point {
  x: number;
  y: number;
}

export interface City extends Point {
  id: string;
  name: string;
}

export interface Hub extends Point {
  id: string;
  name: string;
  area: string;
  /** Index into the hub colour tokens (--hub-1 ... --hub-4). */
  tone: 1 | 2 | 3 | 4;
}

/**
 * Simplified planar projection: approx. lon/lat to schematic "km".
 * x grows eastward, y grows southward. Accuracy is deliberately rough.
 */
export function project(lon: number, lat: number): Point {
  return {
    x: Math.round((lon - 14) * 68),
    y: Math.round((54.9 - lat) * 111),
  };
}

function city(id: string, name: string, lon: number, lat: number): City {
  return { id, name, ...project(lon, lat) };
}

export const CITIES: City[] = [
  city("gdansk", "Gdańsk", 18.65, 54.35),
  city("szczecin", "Szczecin", 14.55, 53.43),
  city("bydgoszcz", "Bydgoszcz", 18.0, 53.12),
  city("bialystok", "Białystok", 23.16, 53.13),
  city("poznan", "Poznań", 16.93, 52.41),
  city("warszawa", "Warszawa", 21.01, 52.23),
  city("lodz", "Łódź", 19.46, 51.76),
  city("wroclaw", "Wrocław", 17.04, 51.11),
  city("lublin", "Lublin", 22.57, 51.25),
  city("katowice", "Katowice", 19.02, 50.26),
  city("krakow", "Kraków", 19.94, 50.06),
  city("rzeszow", "Rzeszów", 22.0, 50.04),
];

export const HUBS: Hub[] = [
  { id: "north", name: "Hub North", area: "Toruń area", tone: 1, ...project(18.6, 53.0) },
  { id: "west", name: "Hub West", area: "Leszno area", tone: 2, ...project(16.6, 51.85) },
  { id: "central", name: "Hub Central", area: "Warszawa area", tone: 3, ...project(20.8, 52.1) },
  { id: "south", name: "Hub South", area: "Upper Silesia area", tone: 4, ...project(19.5, 50.2) },
];

/** Simplified, schematic outline of Poland (not a survey-accurate border). */
export const OUTLINE: Point[] = (
  [
    [14.2, 53.9], [16.0, 54.25], [17.0, 54.6], [18.3, 54.8], [18.6, 54.45],
    [19.6, 54.45], [22.8, 54.4], [23.5, 54.0], [23.9, 53.2], [23.6, 52.6],
    [23.2, 52.2], [23.7, 51.6], [24.1, 50.9], [23.5, 50.4], [22.7, 49.6],
    [22.6, 49.1], [21.5, 49.4], [20.3, 49.4], [19.5, 49.6], [18.8, 49.5],
    [18.0, 50.0], [17.0, 50.3], [16.3, 50.6], [15.0, 51.0], [14.8, 51.5],
    [14.6, 52.2], [14.1, 52.8], [14.4, 53.3],
  ] as const
).map(([lon, lat]) => project(lon, lat));

/** Synthetic annual demand in units per year. Round numbers, invented for the demo. */
export const DEFAULT_DEMAND: Record<string, number> = {
  gdansk: 22000,
  szczecin: 15000,
  bydgoszcz: 12000,
  bialystok: 9000,
  poznan: 20000,
  warszawa: 45000,
  lodz: 21000,
  wroclaw: 24000,
  lublin: 11000,
  katowice: 26000,
  krakow: 28000,
  rzeszow: 10000,
};

export interface Params {
  activeHubs: string[];
  serviceLevel: ServiceLevel;
  /** Coefficient of variation of daily demand (0-1). */
  cv: number;
  leadTimeDays: number;
  /** Annual facility-cost proxy per selected hub (c.u./year). */
  facilityCost: number;
  /** Transport-cost proxy (c.u. per unit per km). */
  transportRate: number;
}

export interface Scenario {
  params: Params;
  demand: Record<string, number>;
}

export const DEFAULT_PARAMS: Params = {
  activeHubs: HUBS.map((h) => h.id),
  serviceLevel: 95,
  cv: 0.25,
  leadTimeDays: 3,
  facilityCost: 250000,
  transportRate: 0.02,
};

export interface Preset {
  id: string;
  label: string;
  description: string;
  build: () => Scenario;
}

function scaled(ids: string[], factor: number): Record<string, number> {
  const next = { ...DEFAULT_DEMAND };
  for (const id of ids) {
    next[id] = Math.round(((next[id] ?? 0) * factor) / 100) * 100;
  }
  return next;
}

export const PRESETS: Preset[] = [
  {
    id: "baseline",
    label: "Baseline",
    description: "All four candidate hubs, 95% service level, 3-day lead time.",
    build: () => ({ params: { ...DEFAULT_PARAMS }, demand: { ...DEFAULT_DEMAND } }),
  },
  {
    id: "two-hub",
    label: "Two-hub consolidation",
    description: "Only Central and South open; longer 4-day lead time.",
    build: () => ({
      params: { ...DEFAULT_PARAMS, activeHubs: ["central", "south"], leadTimeDays: 4 },
      demand: { ...DEFAULT_DEMAND },
    }),
  },
  {
    id: "high-service",
    label: "High service, volatile demand",
    description: "98% service level with demand variability raised to 40%.",
    build: () => ({
      params: { ...DEFAULT_PARAMS, serviceLevel: 98, cv: 0.4 },
      demand: { ...DEFAULT_DEMAND },
    }),
  },
  {
    id: "south-shift",
    label: "Southern demand shift",
    description: "Demand in four southern cities +30%; North hub closed.",
    build: () => ({
      params: { ...DEFAULT_PARAMS, activeHubs: ["west", "central", "south"] },
      demand: scaled(["wroclaw", "katowice", "krakow", "rzeszow"], 1.3),
    }),
  },
];

/** Straight-line (Euclidean) distance on the schematic projection, in approx. km. */
export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export interface CityAllocation {
  city: City;
  demand: number;
  hub: Hub;
  distanceKm: number;
  transportCost: number;
}

export interface HubResult {
  hub: Hub;
  cities: CityAllocation[];
  annualDemand: number;
  dailyDemand: number;
  dailySigma: number;
  safetyStock: number;
  weightedAvgDistance: number;
  maxDistance: number;
  transportCost: number;
  facilityCost: number;
}

export interface ModelResult {
  allocations: CityAllocation[];
  hubs: HubResult[];
  z: number;
  totals: {
    annualDemand: number;
    safetyStock: number;
    weightedAvgDistance: number;
    transportCost: number;
    facilityCost: number;
    totalCost: number;
  };
}

/**
 * Assign each city to the nearest selected hub (ties go to the earlier hub in
 * HUBS order), then compute safety stock and cost proxies per hub.
 *
 * Safety stock = z x sigma_daily x sqrt(lead time)
 *   daily demand  = annual demand / WORKING_DAYS_PER_YEAR
 *   sigma_daily   = daily demand x CV
 * Transport proxy = sum(city demand x distance x rate)
 * Total proxy     = transport proxy + facility cost x selected hubs
 */
export function runModel(params: Params, demand: Record<string, number>): ModelResult {
  const active = HUBS.filter((h) => params.activeHubs.includes(h.id));
  const z = Z_VALUES[params.serviceLevel];

  const allocations: CityAllocation[] = [];
  if (active.length > 0) {
    for (const c of CITIES) {
      let best = active[0]!;
      let bestD = distance(c, best);
      for (const h of active.slice(1)) {
        const d = distance(c, h);
        if (d < bestD) {
          best = h;
          bestD = d;
        }
      }
      const q = Math.max(0, demand[c.id] ?? 0);
      allocations.push({
        city: c,
        demand: q,
        hub: best,
        distanceKm: bestD,
        transportCost: q * bestD * params.transportRate,
      });
    }
  }

  const hubs: HubResult[] = active.map((hub) => {
    const cities = allocations.filter((a) => a.hub.id === hub.id);
    const annualDemand = cities.reduce((s, a) => s + a.demand, 0);
    const dailyDemand = annualDemand / WORKING_DAYS_PER_YEAR;
    const dailySigma = dailyDemand * params.cv;
    const safetyStock = z * dailySigma * Math.sqrt(params.leadTimeDays);
    const weightedAvgDistance =
      annualDemand > 0
        ? cities.reduce((s, a) => s + a.demand * a.distanceKm, 0) / annualDemand
        : 0;
    const maxDistance = cities.reduce((m, a) => Math.max(m, a.distanceKm), 0);
    const transportCost = cities.reduce((s, a) => s + a.transportCost, 0);
    return {
      hub,
      cities,
      annualDemand,
      dailyDemand,
      dailySigma,
      safetyStock,
      weightedAvgDistance,
      maxDistance,
      transportCost,
      facilityCost: params.facilityCost,
    };
  });

  const annualDemand = hubs.reduce((s, h) => s + h.annualDemand, 0);
  const transportCost = hubs.reduce((s, h) => s + h.transportCost, 0);
  const facilityCost = params.facilityCost * active.length;
  return {
    allocations,
    hubs,
    z,
    totals: {
      annualDemand,
      safetyStock: hubs.reduce((s, h) => s + h.safetyStock, 0),
      weightedAvgDistance:
        annualDemand > 0
          ? allocations.reduce((s, a) => s + a.demand * a.distanceKm, 0) / annualDemand
          : 0,
      transportCost,
      facilityCost,
      totalCost: transportCost + facilityCost,
    },
  };
}

const intFmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const oneDp = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1, minimumFractionDigits: 1 });

export const fmt = {
  int: (n: number) => intFmt.format(Math.round(n)),
  dp1: (n: number) => oneDp.format(n),
  money: (n: number) => `${intFmt.format(Math.round(n))} ${CURRENCY_LABEL}`,
};
