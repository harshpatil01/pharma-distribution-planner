import { describe, expect, it } from "vitest";
import { PRESETS } from "@/lib/planner/data";
import { hubAssignmentCsv, toCsv } from "@/lib/planner/export";
import {
  compareSiteLoads,
  computeStudio,
  initialState,
  keyTakeaway,
  scenarioDelta,
  scenarioMetrics,
  siteAssignments,
} from "@/lib/planner/model";

const consolidated = () => {
  const s = initialState();
  const p = PRESETS.find((x) => x.id === "consolidation")!;
  return { ...s, params: { ...p.params }, presetId: p.id };
};

describe("scenario A/B comparison", () => {
  it("reports the difference as B minus A, with the percentage of A", () => {
    expect(scenarioDelta(100, 120)).toEqual({ delta: 20, pct: 20, changed: true });
    expect(scenarioDelta(80, 60)).toMatchObject({ delta: -20, pct: -25, changed: true });
  });

  it("marks identical figures as unchanged", () => {
    expect(scenarioDelta(5, 5).changed).toBe(false);
    const m = scenarioMetrics(initialState());
    expect(scenarioDelta(m.safetyStock, scenarioMetrics(initialState()).safetyStock).changed).toBe(false);
  });

  it("treats a warehouse used in only one scenario as a change", () => {
    const rows = compareSiteLoads(scenarioMetrics(initialState()).sites, scenarioMetrics(consolidated()).sites);
    const central = rows.find((r) => r.label === "Central warehouse")!;
    expect(central.a).toBeNull();
    expect(central.delta.changed).toBe(true);
    expect(rows.find((r) => r.label === "Warehouse S")!.b).toBeNull();
  });

  it("compares safety stock, distance and per-site load between scenarios", () => {
    const a = scenarioMetrics(initialState());
    const b = scenarioMetrics(consolidated());
    expect(b.safetyStock).toBeLessThan(a.safetyStock);
    expect(b.cycleKm).toBeGreaterThan(a.cycleKm);
    expect(a.sites).toHaveLength(4);
    expect(b.sites).toHaveLength(1);
    expect(b.sites[0]!.demand).toBe(a.annualDemand);
  });

  it("weights average delivery time by market demand", () => {
    const s = initialState();
    const r = computeStudio(s);
    const n = r.routes[0]!;
    const only = { ...s, routes: { north: [n.stops[0]!.id], west: [], east: [], south: [] } };
    expect(scenarioMetrics(only).avgDeliveryMin).toBeCloseTo(computeStudio(only).routes[0]!.legs[0]!.arriveMin, 6);
  });
});

describe("key takeaway", () => {
  it("names the most loaded warehouse and its share of demand", () => {
    const r = computeStudio(initialState());
    const t = keyTakeaway(r);
    // Synthetic defaults: South region holds 70,000 of 236,000 units.
    expect(t.topSite?.label).toBe("Warehouse S");
    expect(t.topSite?.share).toBeCloseTo(70000 / 236000, 6);
  });

  it("names the largest fleet cost line as the main cost driver", () => {
    const r = computeStudio(initialState());
    const t = keyTakeaway(r);
    const max = Math.max(...r.fleet.items.map((i) => i.value));
    expect(t.topCost?.value).toBe(max);
    expect(t.topCostShare).toBeCloseTo(max / r.fleet.total, 6);
    const s = initialState();
    const cheapFuel = keyTakeaway(computeStudio({ ...s, params: { ...s.params, fuelPrice: 0.01 } }));
    expect(cheapFuel.topCost?.key).toBe("lease");
  });

  it("has no cost driver when no routes are planned", () => {
    const s = { ...initialState(), routes: { north: [], west: [], east: [], south: [] } };
    expect(keyTakeaway(computeStudio(s)).topCost).toBeNull();
  });
});

describe("CSV export", () => {
  it("quotes cells holding commas or quotes", () => {
    expect(toCsv([["a,b", 'say "hi"', 3]])).toBe('"a,b","say ""hi""",3\r\n');
  });

  it("lists every market once with its assigned warehouse", () => {
    const r = computeStudio(initialState());
    const lines = hubAssignmentCsv(r).trim().split("\r\n");
    expect(lines).toHaveLength(17);
    expect(lines.find((l) => l.startsWith("S2,"))).toContain("Warehouse S");
    const total = siteAssignments(r).reduce((s, x) => s + x.demand, 0);
    expect(total).toBe(r.kpi.annualDemand);
  });
});
