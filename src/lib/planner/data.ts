/**
 * Poland Regional Distribution Planner: synthetic data and scenario presets.
 *
 * Every value in this file was invented for this 2026 learning prototype. Market
 * labels are neutral codes, positions are schematic, and no figure, place name,
 * route sequence or cost comes from any coursework, company or real dataset.
 */

export interface Point {
  x: number;
  y: number;
}

export type RegionId = "north" | "west" | "east" | "south";

export interface Region {
  id: RegionId;
  name: string;
  code: string;
  /** Index into the colour tokens (--hub-1 ... --hub-4). */
  tone: 1 | 2 | 3 | 4;
}

export interface MarketNode extends Point {
  id: string;
  label: string;
  region: RegionId;
}

/** Currency label for every monetary value. "c.u." = illustrative currency units. */
export const CURRENCY_LABEL = "c.u.";

export const REGIONS: Region[] = [
  { id: "north", name: "North region", code: "N", tone: 1 },
  { id: "west", name: "West region", code: "W", tone: 2 },
  { id: "east", name: "East region", code: "E", tone: 3 },
  { id: "south", name: "South region", code: "S", tone: 4 },
];

/**
 * Schematic coordinates in approximate "km" (x east, y south). Positions are
 * invented to sit inside the outline and do not mark real places.
 */
export const NODES: MarketNode[] = [
  { id: "N1", label: "Market N1", region: "north", x: 250, y: 90 },
  { id: "N2", label: "Market N2", region: "north", x: 390, y: 95 },
  { id: "N3", label: "Market N3", region: "north", x: 470, y: 140 },
  { id: "N4", label: "Market N4", region: "north", x: 330, y: 200 },
  { id: "W1", label: "Market W1", region: "west", x: 90, y: 170 },
  { id: "W2", label: "Market W2", region: "west", x: 150, y: 300 },
  { id: "W3", label: "Market W3", region: "west", x: 110, y: 400 },
  { id: "W4", label: "Market W4", region: "west", x: 220, y: 360 },
  { id: "E1", label: "Market E1", region: "east", x: 560, y: 170 },
  { id: "E2", label: "Market E2", region: "east", x: 620, y: 280 },
  { id: "E3", label: "Market E3", region: "east", x: 520, y: 330 },
  { id: "E4", label: "Market E4", region: "east", x: 600, y: 400 },
  { id: "S1", label: "Market S1", region: "south", x: 240, y: 480 },
  { id: "S2", label: "Market S2", region: "south", x: 340, y: 560 },
  { id: "S3", label: "Market S3", region: "south", x: 450, y: 540 },
  { id: "S4", label: "Market S4", region: "south", x: 540, y: 560 },
];

/** Synthetic annual demand in units per year: invented round numbers. */
export const DEFAULT_DEMAND: Record<string, number> = {
  N1: 12000, N2: 18500, N3: 9000, N4: 14000,
  W1: 16000, W2: 22000, W3: 11500, W4: 8000,
  E1: 7500, E2: 13000, E3: 24000, E4: 10500,
  S1: 19000, S2: 26000, S3: 15500, S4: 9500,
};

/** Default stop order per region route: simply the node list order. */
export const DEFAULT_ROUTES: Record<RegionId, string[]> = {
  north: ["N1", "N2", "N3", "N4"],
  west: ["W1", "W2", "W3", "W4"],
  east: ["E1", "E2", "E3", "E4"],
  south: ["S1", "S2", "S3", "S4"],
};

function project(lon: number, lat: number): Point {
  return { x: Math.round((lon - 14) * 68), y: Math.round((54.9 - lat) * 111) };
}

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

/** Centre point of the schematic zoning: two diagonals split the outline into four zones. */
export const ZONE_CENTER: Point = { x: 350, y: 330 };

export type HubMode = "regional" | "consolidated";
export type WeightMode = "demand" | "equal";

/** Every assumption a scenario preset can set. */
export interface Params {
  hubMode: HubMode;
  /** Cycle service level in percent (e.g. 95). */
  serviceLevel: number;
  workingDays: number;
  /** Coefficient of variation of daily demand (0 to 1). */
  cv: number;
  leadTimeDays: number;
  /** Standard deviation of replenishment lead time, in days. */
  leadTimeSdDays: number;
  speedKmh: number;
  serviceMinutes: number;
  runsPerMonth: number;
  /** c.u. per litre. */
  fuelPrice: number;
  /** Litres per 100 km. */
  fuelUse: number;
  /** c.u. per vehicle per month. */
  lease: number;
  /** c.u. per vehicle per month. */
  insurance: number;
  /** c.u. per vehicle per year. */
  inspection: number;
  /** c.u. per km. */
  maintenance: number;
  /** c.u. per km. */
  tyres: number;
}

export const DEFAULT_PARAMS: Params = {
  hubMode: "regional",
  serviceLevel: 95,
  workingDays: 250,
  cv: 0.25,
  leadTimeDays: 3,
  leadTimeSdDays: 0.5,
  speedKmh: 60,
  serviceMinutes: 20,
  runsPerMonth: 20,
  fuelPrice: 1.6,
  fuelUse: 22,
  lease: 1400,
  insurance: 260,
  inspection: 480,
  maintenance: 0.09,
  tyres: 0.03,
};

export type PresetId = "baseline" | "service" | "consolidation" | "fuel";

export interface Preset {
  id: PresetId;
  label: string;
  description: string;
  params: Params;
}

export const PRESETS: Preset[] = [
  {
    id: "baseline",
    label: "Baseline",
    description: "Four regional warehouses, 95% service level, 20 route runs a month.",
    params: { ...DEFAULT_PARAMS },
  },
  {
    id: "service",
    label: "Service priority",
    description: "99% service level and more frequent route runs (26 a month).",
    params: { ...DEFAULT_PARAMS, serviceLevel: 99, runsPerMonth: 26 },
  },
  {
    id: "consolidation",
    label: "Network consolidation",
    description: "One central warehouse at the overall demand-weighted centre; every route starts there.",
    params: { ...DEFAULT_PARAMS, hubMode: "consolidated" },
  },
  {
    id: "fuel",
    label: "Fuel-cost stress",
    description: "Synthetic fuel price raised by 50% (1.60 to 2.40 c.u. per litre).",
    params: { ...DEFAULT_PARAMS, fuelPrice: 2.4 },
  },
];
