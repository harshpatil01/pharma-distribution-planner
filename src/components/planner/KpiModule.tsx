import { Gauge } from "lucide-react";
import { cn } from "@/lib/utils";
import { downloadCsv } from "@/lib/download";
import { round, toCsv, type CsvCell } from "@/lib/planner/export";
import { comparePresets, computeStudio, fmt, keyTakeaway, type Kpis, type StudioResult } from "@/lib/planner/model";
import { ScenarioCompare } from "./ScenarioCompare";
import { DownloadButton, ModuleHeader, Note, TableWrap, td, tdR, th, thR } from "./ui";
import type { ModuleId, ModuleProps } from "./studio-types";

export const KPI_DEFS: { key: keyof Kpis; label: string; unit: string; from: ModuleId; fromLabel: string; format: (n: number) => string }[] = [
  { key: "annualDemand", label: "Total synthetic demand", unit: "units / year", from: "network", fromLabel: "Network", format: fmt.int },
  { key: "warehouses", label: "Warehouse sites", unit: "sites", from: "network", fromLabel: "Network", format: fmt.int },
  { key: "avgDistance", label: "Avg market-to-site distance", unit: "km, demand-weighted", from: "network", fromLabel: "Network", format: fmt.int },
  { key: "safetyStock", label: "Safety stock held", unit: "units", from: "inventory", fromLabel: "Inventory", format: fmt.int },
  { key: "cycleKm", label: "Route distance, one run of all routes", unit: "straight-line km", from: "distribution", fromLabel: "Distribution", format: fmt.int },
  { key: "monthlyKm", label: "Monthly route distance", unit: "straight-line km", from: "fleet", fromLabel: "Fleet", format: fmt.int },
  { key: "monthlyFleetCost", label: "Monthly fleet cost", unit: "c.u., illustrative", from: "fleet", fromLabel: "Fleet", format: fmt.int },
  { key: "costPerKm", label: "Fleet cost per km", unit: "c.u. / km", from: "fleet", fromLabel: "Fleet", format: fmt.dp2 },
];

const pct = (n: number) => `${fmt.int(n * 100)}%`;

/** One live sentence on the busiest warehouse and the biggest fleet cost driver. */
function KeyTakeaway({ result }: { result: StudioResult }) {
  const t = keyTakeaway(result);
  const site = !t.topSite
    ? "No demand is entered, so no warehouse carries any load."
    : t.siteCount === 1
      ? `All ${fmt.int(t.topSite.demand)} units a year run through the ${t.topSite.label}.`
      : `${t.topSite.label} is the most loaded site, with ${fmt.int(t.topSite.demand)} units a year (${pct(t.topSite.share)} of demand).`;
  const cost = !t.topCost
    ? "No routes are planned, so there is no fleet cost."
    : `${t.topCost.label} is the biggest cost driver at ${pct(t.topCostShare)} of ${fmt.money(result.fleet.total)} a month; distance-based lines (fuel, maintenance, tyres) make up ${pct(t.distanceShare)}.`;
  return (
    <p className="rounded-md border-l-2 border-primary bg-accent/60 px-3 py-2 text-sm text-foreground" aria-live="polite">
      <span className="font-semibold">Key takeaway: </span>
      {site} {cost}
    </p>
  );
}

export function KpiModule({ state, result, actions, scenarios }: ModuleProps) {
  const rows = comparePresets(state);
  const downloadKpis = () => {
    const extra = (["A", "B"] as const).flatMap((slot) => {
      const s = scenarios[slot];
      return s ? [{ label: `Scenario ${slot} (${s.name})`, kpi: computeStudio(s.state).kpi }] : [];
    });
    const cols = [{ label: "Current settings", kpi: result.kpi }, ...rows.map((r) => ({ label: r.preset.label, kpi: r.kpi })), ...extra];
    const table: CsvCell[][] = [
      ["Metric", "Unit", ...cols.map((c) => c.label)],
      ...KPI_DEFS.map((k) => [k.label, k.unit, ...cols.map((c) => round(c.kpi[k.key], k.key === "costPerKm" ? 2 : 0))]),
    ];
    downloadCsv(toCsv(table), "synthetic-kpi-scorecard.csv");
  };
  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Gauge}
        title="KPI & scenarios"
        tryThis="Save the Baseline as Scenario A, apply Network consolidation, then compare: safety stock falls while route distance and fleet cost rise."
      >
        A live scorecard. Every figure is arithmetic on the controls in the other modules.
      </ModuleHeader>

      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-live="polite">
        {KPI_DEFS.map((k) => (
          <div key={k.key} className="flex min-w-0 flex-col rounded-lg border border-border bg-card p-4">
            <dt className="text-sm text-muted-foreground">{k.label}</dt>
            <dd className="tabular mt-1 font-mono text-2xl font-medium">{k.format(result.kpi[k.key])}</dd>
            <dd className="text-xs text-muted-foreground">{k.unit}</dd>
            <dd className="mt-auto pt-3">
              <button
                type="button"
                onClick={() => actions.goTo(k.from)}
                className="text-xs font-medium text-primary underline underline-offset-4 hover:no-underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
              >
                From {k.fromLabel}
              </button>
            </dd>
          </div>
        ))}
      </dl>

      <KeyTakeaway result={result} />

      <ScenarioCompare scenarios={scenarios} current={state} actions={actions} />

      <div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <h4 className="text-lg font-medium">Preset comparison</h4>
          <DownloadButton what="KPI scorecard for current settings, every preset and saved scenarios" onClick={downloadKpis} />
        </div>
        <p className="mt-1 mb-3 max-w-3xl text-sm text-muted-foreground">
          Each column applies one preset's assumptions to your current demand, routes and network
          weighting. {state.presetId ? "The highlighted column is the active preset." : "You are on a custom scenario, so no column is highlighted."}
        </p>
        <TableWrap label="Preset comparison">
          <table className="w-full text-sm">
            <caption className="sr-only">Synthetic KPIs under each scenario preset</caption>
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th scope="col" className={th}>Metric</th>
                {rows.map((r) => (
                  <th key={r.preset.id} scope="col" className={cn(thR, state.presetId === r.preset.id && "bg-accent text-foreground")}>
                    {r.preset.label}
                    {state.presetId === r.preset.id ? <span className="sr-only"> (active)</span> : null}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {KPI_DEFS.map((k) => (
                <tr key={k.key} className="border-b border-border last:border-0">
                  <th scope="row" className={cn(td, "text-left font-medium")}>
                    {k.label} <span className="font-normal text-muted-foreground">({k.unit})</span>
                  </th>
                  {rows.map((r) => (
                    <td key={r.preset.id} className={cn(tdR, state.presetId === r.preset.id && "bg-accent/60")}>
                      {k.format(r.kpi[k.key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
        <Note className="mt-2">Differences between columns come only from the formulas; they are not predictions.</Note>
      </div>
    </div>
  );
}
