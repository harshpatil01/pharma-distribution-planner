import { Boxes } from "lucide-react";
import { cn } from "@/lib/utils";
import { fmt } from "@/lib/planner/model";
import { NumberField } from "./NumberField";
import { tone } from "./tones";
import { Formula, ModuleHeader, Note, Panel, RangeField, TableWrap, td, tdR, th, thR } from "./ui";
import type { ModuleProps } from "./studio-types";

const QUICK_LEVELS = [90, 95, 98, 99];

export function InventoryModule({ state, result, actions }: ModuleProps) {
  const p = state.params;
  const consolidated = p.hubMode === "consolidated";
  const inv = result.inventory;
  const maxSS = Math.max(1, ...result.regions.map((r) => r.safetyStock), consolidated ? inv.pooledSafetyStock : 0);
  const ex = [...result.regions].sort((a, b) => b.annualDemand - a.annualDemand)[0];

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Boxes}
        title="Inventory"
        tryThis="Move lead-time variability from 0.5 to 2 days and compare the change with raising the service level from 95% to 99%."
      >
        A live safety-stock calculator per region. The model is an independently chosen textbook
        formula covering demand and lead-time variability; it is not a reproduction of the source
        workbook calculation. Every input and result is synthetic.
      </ModuleHeader>

      <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <Panel title="Assumptions (synthetic)">
          <div className="space-y-5">
            <div>
              <NumberField
                label="Cycle service level"
                value={p.serviceLevel}
                min={50}
                max={99.9}
                step={0.1}
                suffix="%"
                hint={`z = ${result.z.toFixed(4)} (one-sided standard normal)`}
                onChange={(serviceLevel) => actions.setParams({ serviceLevel })}
              />
              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Quick service levels">
                {QUICK_LEVELS.map((sl) => (
                  <button
                    key={sl}
                    type="button"
                    aria-pressed={p.serviceLevel === sl}
                    onClick={() => actions.setParams({ serviceLevel: sl })}
                    className="rounded-md border border-border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden aria-pressed:border-primary aria-pressed:bg-accent"
                  >
                    {sl}%
                  </button>
                ))}
              </div>
            </div>
            <NumberField label="Working days per year" value={p.workingDays} min={200} max={365} step={1} suffix="days" onChange={(workingDays) => actions.setParams({ workingDays })} />
            <RangeField label="Demand variability (CV)" value={Math.round(p.cv * 100)} min={5} max={60} step={5} display={`${Math.round(p.cv * 100)}%`} onChange={(v) => actions.setParams({ cv: v / 100 })} />
            <NumberField label="Average lead time" value={p.leadTimeDays} min={0.5} max={30} step={0.5} suffix="days" onChange={(leadTimeDays) => actions.setParams({ leadTimeDays })} />
            <NumberField label="Lead-time variability (σL)" value={p.leadTimeSdDays} min={0} max={10} step={0.1} suffix="days" onChange={(leadTimeSdDays) => actions.setParams({ leadTimeSdDays })} />
          </div>
        </Panel>

        <div className="min-w-0 space-y-6">
          <Panel title="Formula">
            <Formula>{`d   = annual demand ÷ working days
σd  = d × CV
SS  = z × √(L × σd² + d² × σL²)
ROP = d × L + SS`}</Formula>
            {ex ? (
              <p className="tabular mt-3 font-mono text-xs leading-relaxed break-words text-muted-foreground sm:text-sm">
                <span className="font-sans font-medium text-foreground">{ex.region.name}: </span>
                {result.z.toFixed(4)} × √({p.leadTimeDays} × {fmt.dp1(ex.dailySigma)}² + {fmt.dp1(ex.dailyDemand)}² × {p.leadTimeSdDays}²) ={" "}
                <span className="text-foreground">{fmt.int(ex.safetyStock)} units</span>
              </p>
            ) : null}
          </Panel>

          <TableWrap label="Safety stock by region">
            <table className="w-full text-sm">
              <caption className="sr-only">Synthetic safety stock and reorder point by region</caption>
              <thead className="border-b border-border bg-muted/50">
                <tr>
                  <th scope="col" className={th}>Region</th>
                  <th scope="col" className={thR}>Annual demand</th>
                  <th scope="col" className={thR}>Daily d</th>
                  <th scope="col" className={thR}>Daily σd</th>
                  <th scope="col" className={thR}>Safety stock</th>
                  <th scope="col" className={thR}>Reorder point</th>
                </tr>
              </thead>
              <tbody aria-live="polite">
                {result.regions.map((r) => (
                  <tr key={r.region.id} className="border-b border-border">
                    <th scope="row" className={cn(td, "text-left font-medium")}>
                      <span className="inline-flex items-center gap-2">
                        <span aria-hidden="true" className={cn("size-2.5 rounded-full", tone(r.region).bg)} />
                        {r.region.name}
                      </span>
                    </th>
                    <td className={tdR}>{fmt.int(r.annualDemand)}</td>
                    <td className={tdR}>{fmt.dp1(r.dailyDemand)}</td>
                    <td className={tdR}>{fmt.dp1(r.dailySigma)}</td>
                    <td className={tdR}>{fmt.int(r.safetyStock)}</td>
                    <td className={tdR}>{fmt.int(r.reorderPoint)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="text-sm">
                <tr className={cn("border-b border-border", !consolidated && "bg-accent/60 font-semibold")}>
                  <th scope="row" className={cn(td, "text-left")}>Sum of four regional stocks</th>
                  <td colSpan={3} />
                  <td className={tdR}>{fmt.int(inv.regionalSafetyStock)}</td>
                  <td />
                </tr>
                <tr className={cn(consolidated && "bg-accent/60 font-semibold")}>
                  <th scope="row" className={cn(td, "text-left")}>One pooled central stock</th>
                  <td colSpan={2} />
                  <td className={tdR}>{fmt.dp1(inv.pooledSigma)}</td>
                  <td className={tdR}>{fmt.int(inv.pooledSafetyStock)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </TableWrap>
          <Note>
            Highlighted row = stock held under the current network set-up ({consolidated ? "one central warehouse" : "four regional warehouses"}).
            Pooling assumes independent regional demand: σ pooled = √(Σ σd²). Units are synthetic.
          </Note>

          <Panel title="Safety stock, relative size">
            <ul className="space-y-2">
              {result.regions.map((r) => (
                <li key={r.region.id} className="grid grid-cols-[6.5rem_minmax(0,1fr)_4.5rem] items-center gap-2 text-xs">
                  <span className="truncate">{r.region.name}</span>
                  <span className="h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                    <span className={cn("block h-full rounded-full transition-all duration-300", tone(r.region).bg)} style={{ width: `${(r.safetyStock / maxSS) * 100}%` }} />
                  </span>
                  <span className="tabular text-right font-mono">{fmt.int(r.safetyStock)}</span>
                </li>
              ))}
              {consolidated ? (
                <li className="grid grid-cols-[6.5rem_minmax(0,1fr)_4.5rem] items-center gap-2 text-xs font-semibold">
                  <span className="truncate">Central (pooled)</span>
                  <span className="h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                    <span className="block h-full rounded-full bg-foreground transition-all duration-300" style={{ width: `${(inv.pooledSafetyStock / maxSS) * 100}%` }} />
                  </span>
                  <span className="tabular text-right font-mono">{fmt.int(inv.pooledSafetyStock)}</span>
                </li>
              ) : null}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
