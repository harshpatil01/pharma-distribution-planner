import { ArrowDown, ArrowRight, ArrowUp, Check, RotateCcw, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  compareSiteLoads,
  fmt,
  scenarioDelta,
  scenarioMetrics,
  type Delta,
  type ScenarioMetrics,
  type StudioState,
} from "@/lib/planner/model";
import { Note, TableWrap, td, tdR, th, thR } from "./ui";
import type { SavedScenarios, ScenarioSlot, StudioActions } from "./studio-types";

const btn =
  "inline-flex items-center gap-1.5 rounded-md border border-input bg-card px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden";

/** Save the current settings into slot A or B. */
export function ScenarioSaveControls({
  scenarios,
  actions,
  onCompare,
}: {
  scenarios: SavedScenarios;
  actions: StudioActions;
  onCompare?: (() => void) | undefined;
}) {
  const slots: ScenarioSlot[] = ["A", "B"];
  const status = slots
    .map((s) => (scenarios[s] ? `Scenario ${s}: ${scenarios[s].name}` : null))
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <p className="text-sm font-semibold">Compare two scenarios</p>
      <div className="flex flex-wrap gap-2">
        {slots.map((slot) => (
          <button key={slot} type="button" onClick={() => actions.saveScenario(slot)} className={btn}>
            {scenarios[slot] ? (
              <Check aria-hidden="true" className="size-4 text-primary" />
            ) : (
              <Save aria-hidden="true" className="size-4" />
            )}
            {scenarios[slot] ? `Update Scenario ${slot}` : `Save as Scenario ${slot}`}
          </button>
        ))}
        {onCompare && scenarios.A ? (
          <button
            type="button"
            onClick={onCompare}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-sm font-medium text-primary underline underline-offset-4 hover:no-underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
          >
            View comparison <ArrowRight aria-hidden="true" className="size-3.5" />
          </button>
        ) : null}
      </div>
      <p className="text-xs text-muted-foreground sm:ml-auto" aria-live="polite">
        {status || "Save the current settings as A, change something, then save B."}
      </p>
    </div>
  );
}

type NumKey = Exclude<keyof ScenarioMetrics, "sites">;

const METRICS: { key: NumKey; label: string; unit: string; format: (n: number) => string }[] = [
  { key: "monthlyFleetCost", label: "Total cost (monthly fleet)", unit: "c.u.", format: fmt.int },
  { key: "avgDeliveryMin", label: "Avg delivery time to a market", unit: "min, demand-weighted", format: fmt.int },
  { key: "leadTimeDays", label: "Replenishment lead time", unit: "days", format: fmt.dp1 },
  { key: "safetyStock", label: "Safety stock held", unit: "units", format: fmt.int },
  { key: "cycleKm", label: "Route distance per run", unit: "straight-line km", format: fmt.int },
  { key: "monthlyKm", label: "Monthly route distance", unit: "straight-line km", format: fmt.int },
  { key: "annualDemand", label: "Total demand", unit: "units / year", format: fmt.int },
];

function settings(name: string, s: StudioState): { label: string; value: string }[] {
  const p = s.params;
  return [
    { label: "Preset", value: name },
    { label: "Warehouse structure", value: p.hubMode === "regional" ? "Four regional" : "One central" },
    { label: "Service level", value: `${fmt.dp1(p.serviceLevel)}%` },
    { label: "Route runs per month", value: fmt.int(p.runsPerMonth) },
    { label: "Fuel price", value: `${fmt.money2(p.fuelPrice)} / L` },
  ];
}

function DeltaCell({ d, format }: { d: Delta; format: (n: number) => string }) {
  if (!d.changed) {
    return <td className={cn(tdR, "text-muted-foreground")}>No change</td>;
  }
  const up = d.delta > 0;
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <td className={cn(tdR, "bg-accent font-medium text-foreground")}>
      <span className="inline-flex items-center justify-end gap-1">
        <Icon aria-hidden="true" className="size-3.5 text-primary" />
        {up ? "+" : "−"}
        {format(Math.abs(d.delta))}
        {d.pct !== null ? (
          <span className="text-muted-foreground">
            {" "}
            ({up ? "+" : "−"}
            {fmt.dp1(Math.abs(d.pct))}%)
          </span>
        ) : null}
      </span>
    </td>
  );
}

/** Side-by-side comparison of Scenario A against Scenario B (or the current settings). */
export function ScenarioCompare({
  scenarios,
  current,
  actions,
}: {
  scenarios: SavedScenarios;
  current: StudioState;
  actions: StudioActions;
}) {
  const a = scenarios.A;
  const bName = scenarios.B ? "Scenario B" : "Current settings";
  const bState = scenarios.B?.state ?? current;
  const bPreset = scenarios.B?.name ?? "Current settings";

  return (
    <section id="scenario-compare" aria-labelledby="scenario-compare-heading" className="scroll-mt-20 rounded-lg border border-border bg-card p-4 sm:p-5">
      <h4 id="scenario-compare-heading" className="text-lg font-medium">Scenario A vs B</h4>
      <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
        Each slot keeps a full copy of the studio: demand, routes and assumptions. Until B is saved,
        A is compared with your current settings.
      </p>
      <div className="mt-4">
        <ScenarioSaveControls scenarios={scenarios} actions={actions} />
      </div>

      {a ? (
        <CompareTable aName={`Scenario A`} aPreset={a.name} aState={a.state} bName={bName} bPreset={bPreset} bState={bState} />
      ) : (
        <p className="mt-4 rounded-md border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
          No scenario saved yet. Save Scenario A to start a comparison.
        </p>
      )}

      {a || scenarios.B ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {a ? (
            <button type="button" onClick={() => actions.restoreScenario("A")} className={btn}>
              Load A into the studio
            </button>
          ) : null}
          {scenarios.B ? (
            <button type="button" onClick={() => actions.restoreScenario("B")} className={btn}>
              Load B into the studio
            </button>
          ) : null}
          <button type="button" onClick={actions.clearScenarios} className={btn}>
            <RotateCcw aria-hidden="true" className="size-4" /> Clear saved scenarios
          </button>
        </div>
      ) : null}
    </section>
  );
}

function CompareTable({
  aName,
  aPreset,
  aState,
  bName,
  bPreset,
  bState,
}: {
  aName: string;
  aPreset: string;
  aState: StudioState;
  bName: string;
  bPreset: string;
  bState: StudioState;
}) {
  const ma = scenarioMetrics(aState);
  const mb = scenarioMetrics(bState);
  const sa = settings(aPreset, aState);
  const sb = settings(bPreset, bState);
  const loads = compareSiteLoads(ma.sites, mb.sites);
  const metricDeltas = METRICS.map((m) => ({ m, d: scenarioDelta(ma[m.key], mb[m.key]) }));
  const changedCount =
    metricDeltas.filter((x) => x.d.changed).length + loads.filter((l) => l.delta.changed).length;
  const rowCount = metricDeltas.length + loads.length;
  const sub = "bg-muted/50 px-3 py-1.5 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase";

  return (
    <div className="mt-4">
      <p className="mb-2 text-sm" aria-live="polite">
        <span className="font-medium">{changedCount}</span> of {rowCount} figures differ; changes are highlighted.
      </p>
      <TableWrap label="Scenario A versus B comparison">
        <table className="w-full text-sm">
          <caption className="sr-only">Scenario A compared with {bName}, with the difference B minus A</caption>
          <thead className="border-b border-border bg-muted/50">
            <tr>
              <th scope="col" className={th}>Figure</th>
              <th scope="col" className={thR}>{aName}</th>
              <th scope="col" className={thR}>{bName}</th>
              <th scope="col" className={thR}>Difference (B − A)</th>
            </tr>
          </thead>
          <tbody>
            <tr><th scope="colgroup" colSpan={4} className={sub}>Settings</th></tr>
            {sa.map((row, i) => {
              const other = sb[i]?.value ?? "";
              const changed = other !== row.value;
              return (
                <tr key={row.label} className="border-b border-border">
                  <th scope="row" className={cn(td, "min-w-36 text-left font-medium whitespace-normal")}>{row.label}</th>
                  <td className={cn(td, "text-right")}>{row.value}</td>
                  <td className={cn(td, "text-right")}>{other}</td>
                  <td className={cn(td, "text-right", changed ? "bg-accent font-medium" : "text-muted-foreground")}>
                    {changed ? "Changed" : "Same"}
                  </td>
                </tr>
              );
            })}
            <tr><th scope="colgroup" colSpan={4} className={sub}>Results</th></tr>
            {metricDeltas.map(({ m, d }) => (
              <tr key={m.key} className="border-b border-border">
                <th scope="row" className={cn(td, "min-w-36 text-left font-medium whitespace-normal")}>
                  {m.label} <span className="font-normal text-muted-foreground">({m.unit})</span>
                </th>
                <td className={tdR}>{m.format(ma[m.key])}</td>
                <td className={tdR}>{m.format(mb[m.key])}</td>
                <DeltaCell d={d} format={m.format} />
              </tr>
            ))}
            <tr><th scope="colgroup" colSpan={4} className={sub}>Load by warehouse (units / year)</th></tr>
            {loads.map((l) => (
              <tr key={l.label} className="border-b border-border last:border-0">
                <th scope="row" className={cn(td, "min-w-36 text-left font-medium whitespace-normal")}>{l.label}</th>
                <td className={tdR}>{l.a ? `${fmt.int(l.a.demand)} (${fmt.dp1(l.a.share * 100)}%)` : "Not used"}</td>
                <td className={tdR}>{l.b ? `${fmt.int(l.b.demand)} (${fmt.dp1(l.b.share * 100)}%)` : "Not used"}</td>
                <DeltaCell d={l.delta} format={fmt.int} />
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
      <Note className="mt-2">Delivery time is straight-line drive plus service time at earlier stops.</Note>
    </div>
  );
}
