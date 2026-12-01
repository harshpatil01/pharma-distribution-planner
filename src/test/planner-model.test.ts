import { describe, expect, it } from "vitest";
import { DEFAULT_PARAMS } from "@/lib/planner/data";
import {
  centerOfGravity,
  comparePresets,
  computeStudio,
  fleetCost,
  initialState,
  moveStop,
  routeLegs,
  safetyStock,
  zScore,
} from "@/lib/planner/model";

describe("planner model", () => {
  it("converts service level to a one-sided z value", () => {
    expect(zScore(95)).toBeCloseTo(1.6449, 4);
    expect(zScore(99)).toBeCloseTo(2.3263, 4);
  });

  it("places the centre of gravity at the demand-weighted mean", () => {
    expect(centerOfGravity([{ x: 0, y: 0, w: 1 }, { x: 10, y: 0, w: 3 }])).toEqual({ x: 7.5, y: 0 });
  });

  it("computes safety stock from demand and lead-time variability", () => {
    expect(safetyStock(2, 100, 25, 4, 0)).toBeCloseTo(100, 6);
    expect(safetyStock(2, 100, 25, 4, 1)).toBeCloseTo(2 * Math.sqrt(12500), 6);
  });

  it("adds straight-line drive time and earlier stops' service time to elapsed time", () => {
    const stops = [
      { id: "a", label: "A", region: "north" as const, x: 30, y: 40 },
      { id: "b", label: "B", region: "north" as const, x: 30, y: 0 },
    ];
    const legs = routeLegs({ x: 0, y: 0 }, "Depot", stops, 60, 10);
    expect(legs.map((l) => Math.round(l.km))).toEqual([50, 40, 30]);
    expect(legs.map((l) => Math.round(l.arriveMin))).toEqual([50, 100, 140]);
  });

  it("splits monthly fleet cost into distance and vehicle categories", () => {
    const f = fleetCost(100, 2, { ...DEFAULT_PARAMS, runsPerMonth: 10 });
    expect(f.monthlyKm).toBe(1000);
    expect(f.items.find((i) => i.key === "fuel")?.value).toBeCloseTo(352, 6);
    expect(f.items.find((i) => i.key === "inspection")?.value).toBeCloseTo(80, 6);
    expect(f.total).toBeCloseTo(f.variable + f.fixed, 6);
  });

  it("keeps a stop in place when it cannot move further", () => {
    expect(moveStop(["a", "b"], 0, -1)).toEqual(["a", "b"]);
    expect(moveStop(["a", "b"], 0, 1)).toEqual(["b", "a"]);
  });

  it("consolidation pools safety stock into one site but lengthens routes", () => {
    const rows = comparePresets(initialState());
    const base = rows.find((r) => r.preset.id === "baseline")!.kpi;
    const cons = rows.find((r) => r.preset.id === "consolidation")!.kpi;
    expect(cons.warehouses).toBe(1);
    expect(cons.safetyStock).toBeLessThan(base.safetyStock);
    expect(cons.cycleKm).toBeGreaterThan(base.cycleKm);
  });

  it("fuel stress only raises the fuel line", () => {
    const s = initialState();
    const base = computeStudio(s).fleet;
    const fuel = computeStudio({ ...s, params: { ...s.params, fuelPrice: 2.4 } }).fleet;
    expect(fuel.items[0]!.value).toBeCloseTo(base.items[0]!.value * 1.5, 6);
    expect(fuel.fixed).toBeCloseTo(base.fixed, 6);
  });
});
