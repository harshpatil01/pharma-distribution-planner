import { Gauge } from "lucide-react";
import { cn } from "@/lib/utils";
import { comparePresets, fmt, type Kpis } from "@/lib/planner/model";
import { ModuleHeader, Note, TableWrap, td, tdR, th, thR } from "./ui";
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

export function KpiModule({ state, result, actions }: ModuleProps) {
  const rows = comparePresets(state);
  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Gauge}
        title="KPI & scenarios"
        tryThis="Apply Network consolidation with the buttons above: safety stock falls while route distance and fleet cost rise."
      >
        A live scorecard. Every figure is arithmetic on the synthetic controls in the other
        modules. It shows no business impact, forecast accuracy, on-time delivery or adoption
        metrics, because none exist for this prototype.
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

      <div>
        <h4 className="text-lg font-medium">Scenario comparison</h4>
        <p className="mt-1 mb-3 max-w-3xl text-sm text-muted-foreground">
          Each column applies one preset's assumptions to your current demand, routes and network
          weighting. {state.presetId ? "The highlighted column is the active preset." : "You are on a custom scenario, so no column is highlighted."}
        </p>
        <TableWrap label="Scenario comparison">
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
