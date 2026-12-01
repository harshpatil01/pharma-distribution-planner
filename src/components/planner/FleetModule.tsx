import { Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import { fmt, type FleetItem } from "@/lib/planner/model";
import type { Params } from "@/lib/planner/data";
import { NumberField } from "./NumberField";
import { tone } from "./tones";
import { Formula, ModuleHeader, Note, Panel, Stat, TableWrap, td, tdR, th, thR } from "./ui";
import type { ModuleProps } from "./studio-types";

// Literal classes so Tailwind generates them.
const ITEM_BG: Record<FleetItem["key"], string> = {
  fuel: "bg-hub-1",
  maintenance: "bg-hub-2",
  tyres: "bg-chart-5",
  lease: "bg-hub-3",
  insurance: "bg-hub-4",
  inspection: "bg-muted-foreground",
};

type Field = { key: keyof Params; label: string; suffix: string; min: number; max: number; step: number };
const FIELDS: Field[] = [
  { key: "fuelPrice", label: "Fuel price", suffix: "c.u./L", min: 0, max: 20, step: 0.05 },
  { key: "fuelUse", label: "Fuel use", suffix: "L/100 km", min: 0, max: 80, step: 0.5 },
  { key: "maintenance", label: "Maintenance", suffix: "c.u./km", min: 0, max: 5, step: 0.01 },
  { key: "tyres", label: "Tyres", suffix: "c.u./km", min: 0, max: 5, step: 0.01 },
  { key: "lease", label: "Vehicle lease", suffix: "c.u./veh/mo", min: 0, max: 50000, step: 50 },
  { key: "insurance", label: "Insurance", suffix: "c.u./veh/mo", min: 0, max: 20000, step: 10 },
  { key: "inspection", label: "Inspection", suffix: "c.u./veh/yr", min: 0, max: 20000, step: 10 },
];

export function FleetModule({ state, result, actions }: ModuleProps) {
  const p = state.params;
  const f = result.fleet;
  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Truck}
        title="Fleet cost"
        tryThis="Raise the fuel price, then cut route runs from 20 to 12 a month, and see which cost categories move."
      >
        An editable monthly cost breakdown for the route fleet, in illustrative currency units
        (c.u.). Distance comes from the Distribution routes. All rates are invented for this
        rebuild; the model does not recreate the original cost calculation.
      </ModuleHeader>

      <div className="grid gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <Panel title="Cost assumptions (synthetic)">
          <div className="space-y-4">
            <NumberField
              label="Route runs per month"
              value={p.runsPerMonth}
              min={0}
              max={62}
              step={1}
              suffix="runs"
              hint="Applies to every route."
              onChange={(runsPerMonth) => actions.setParams({ runsPerMonth })}
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {FIELDS.map((fd) => (
                <NumberField
                  key={fd.key}
                  label={fd.label}
                  value={p[fd.key] as number}
                  min={fd.min}
                  max={fd.max}
                  step={fd.step}
                  suffix={fd.suffix}
                  onChange={(v) => actions.setParams({ [fd.key]: v } as Partial<Params>)}
                />
              ))}
            </div>
          </div>
        </Panel>

        <div className="min-w-0 space-y-6">
          <dl className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-4" aria-live="polite">
            <Stat label="Monthly total" value={fmt.money(f.total)} />
            <Stat label="Monthly km" value={fmt.int(f.monthlyKm)} sub="straight-line" />
            <Stat label="Vehicles" value={f.vehicles} sub="one per route with stops" />
            <Stat label="Cost per km" value={fmt.money2(f.costPerKm)} />
          </dl>

          <Panel title="Monthly breakdown">
            <div className="flex h-4 overflow-hidden rounded-full bg-muted" aria-hidden="true">
              {f.items.map((i) => (
                <span key={i.key} className={cn("h-full transition-all duration-300", ITEM_BG[i.key])} style={{ width: f.total > 0 ? `${(i.value / f.total) * 100}%` : "0%" }} />
              ))}
            </div>
            <div className="mt-4">
              <TableWrap label="Fleet cost breakdown">
                <table className="w-full text-sm">
                  <caption className="sr-only">Illustrative monthly fleet cost by category</caption>
                  <thead className="border-b border-border bg-muted/50">
                    <tr>
                      <th scope="col" className={th}>Category</th>
                      <th scope="col" className={th}>Driver</th>
                      <th scope="col" className={thR}>Monthly</th>
                      <th scope="col" className={thR}>Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {f.items.map((i) => (
                      <tr key={i.key} className="border-b border-border">
                        <th scope="row" className={cn(td, "text-left font-medium")}>
                          <span className="inline-flex items-center gap-2">
                            <span aria-hidden="true" className={cn("size-2.5 rounded-sm", ITEM_BG[i.key])} />
                            {i.label}
                          </span>
                        </th>
                        <td className={cn(td, "text-muted-foreground")}>{i.basis}</td>
                        <td className={tdR}>{fmt.money(i.value)}</td>
                        <td className={tdR}>{f.total > 0 ? `${fmt.dp1((i.value / f.total) * 100)}%` : "–"}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-b border-border"><th scope="row" className={cn(td, "text-left")} colSpan={2}>Distance-driven subtotal</th><td className={tdR}>{fmt.money(f.variable)}</td><td /></tr>
                    <tr className="border-b border-border"><th scope="row" className={cn(td, "text-left")} colSpan={2}>Vehicle-driven subtotal</th><td className={tdR}>{fmt.money(f.fixed)}</td><td /></tr>
                    <tr className="bg-accent/60 font-semibold"><th scope="row" className={cn(td, "text-left")} colSpan={2}>Illustrative monthly total</th><td className={tdR}>{fmt.money(f.total)}</td><td /></tr>
                  </tfoot>
                </table>
              </TableWrap>
            </div>
          </Panel>

          <div className="grid gap-6 xl:grid-cols-2">
            <Panel title="Distance by route">
              <ul className="space-y-1.5 text-sm">
                {result.routes.map((r) => (
                  <li key={r.region.id} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-baseline gap-3">
                    <span className="inline-flex min-w-0 items-center gap-2 truncate">
                      <span aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-full", tone(r.region).bg)} />
                      {r.region.name}
                    </span>
                    <span className="tabular font-mono text-xs text-muted-foreground">{fmt.int(r.km)} km/run</span>
                    <span className="tabular font-mono text-xs">{fmt.int(r.km * p.runsPerMonth)} km/mo</span>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title="Formula">
              <Formula>{`monthly km = Σ route km × runs
fuel   = km × L/100 km ÷ 100 × price
maint. = km × rate;  tyres = km × rate
lease, insurance = vehicles × monthly rate
inspection = vehicles × annual rate ÷ 12`}</Formula>
            </Panel>
          </div>
          <Note>Driver wages, tolls, depreciation and overheads are deliberately left out of this teaching model.</Note>
        </div>
      </div>
    </div>
  );
}
