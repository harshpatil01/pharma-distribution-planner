import { MapPinned } from "lucide-react";
import { cn } from "@/lib/utils";
import { downloadCsv } from "@/lib/download";
import { hubAssignmentCsv } from "@/lib/planner/export";
import { fmt, siteAssignments } from "@/lib/planner/model";
import { REGIONS, type HubMode, type WeightMode } from "@/lib/planner/data";
import { NumberField } from "./NumberField";
import { SchematicMap } from "./SchematicMap";
import { tone } from "./tones";
import { DownloadButton, Formula, ModuleHeader, Note, Panel, Segmented, TableWrap, td, tdR, th, thR } from "./ui";
import type { ModuleProps } from "./studio-types";

export function NetworkModule({ state, result, actions }: ModuleProps) {
  const consolidated = state.params.hubMode === "consolidated";
  const sites = siteAssignments(result);
  const regionOf = new Map(REGIONS.map((r) => [r.id, r]));
  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={MapPinned}
        title="Network & zoning"
        tryThis="Raise one market's demand and watch its region's warehouse site move towards it, then switch to a single central warehouse."
      >
        Sixteen markets are split into four planning regions. Each region's warehouse site sits at
        its demand-weighted centre of gravity, a simple location heuristic.
      </ModuleHeader>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Panel>
          <SchematicMap
            result={result}
            demand={state.demand}
            mode="network"
            title="Schematic map of synthetic regions, markets and warehouse sites"
          />
        </Panel>

        <div className="min-w-0 space-y-4">
          <Panel title="Network set-up">
            <div className="space-y-4">
              <Segmented<HubMode>
                label="Warehouse structure"
                value={state.params.hubMode}
                onChange={(hubMode) => actions.setParams({ hubMode })}
                options={[
                  { value: "regional", label: "Four regional" },
                  { value: "consolidated", label: "One central" },
                ]}
              />
              <Segmented<WeightMode>
                label="Centre-of-gravity weighting"
                value={state.weightMode}
                onChange={actions.setWeightMode}
                options={[
                  { value: "demand", label: "By demand" },
                  { value: "equal", label: "Equal weights" },
                ]}
              />
              <Note>
                {consolidated
                  ? "One central warehouse sits at the centre of gravity of all sixteen markets. The + marks show where each region's own centre would be."
                  : "Each region is served by its own warehouse at that region's centre of gravity."}
              </Note>
            </div>
          </Panel>

          <Panel title="Centre of gravity">
            <Formula>{`x* = Σ(w × x) ÷ Σw
y* = Σ(w × y) ÷ Σw
w  = ${state.weightMode === "demand" ? "synthetic annual demand" : "1 for every market"}`}</Formula>
            <Note className="mt-2">
              Coordinates are schematic km on an invented layout. The point minimises weighted
              squared straight-line distance; it ignores roads, land, costs and capacity.
            </Note>
          </Panel>

          <ul className="grid gap-3 sm:grid-cols-2" aria-live="polite">
            {result.regions.map((r) => (
              <li key={r.region.id} className={cn("rounded-lg border-l-4 bg-card p-3 shadow-xs", tone(r.region).border)}>
                <p className="text-sm font-semibold">{r.region.name}</p>
                <dl className="tabular mt-1 space-y-0.5 font-mono text-xs text-muted-foreground">
                  <div className="flex justify-between gap-2"><dt className="font-sans">Demand</dt><dd className="text-foreground">{fmt.int(r.annualDemand)} u/yr</dd></div>
                  <div className="flex justify-between gap-2"><dt className="font-sans">Centre (x, y)</dt><dd className="text-foreground">{fmt.int(r.cog.x)}, {fmt.int(r.cog.y)}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="font-sans">Served from</dt><dd className="text-foreground">{r.siteLabel}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="font-sans">Avg distance</dt><dd className="text-foreground">{fmt.int(r.avgDistance)} km</dd></div>
                </dl>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Panel
        title="Warehouse assignments"
        aside={
          <DownloadButton
            what="warehouse assignments, one row per market"
            onClick={() => downloadCsv(hubAssignmentCsv(result), "synthetic-warehouse-assignments.csv")}
          />
        }
      >
        <TableWrap label="Warehouse assignments">
          <table className="w-full text-sm">
            <caption className="sr-only">Markets served by each warehouse site and the load on it</caption>
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th scope="col" className={th}>Warehouse</th>
                <th scope="col" className={th}>Markets served</th>
                <th scope="col" className={thR}>Annual load (units)</th>
                <th scope="col" className={thR}>Share of demand</th>
                <th scope="col" className={thR}>Avg distance (km)</th>
              </tr>
            </thead>
            <tbody aria-live="polite">
              {sites.map((s) => {
                const r = s.regions.length === 1 ? regionOf.get(s.regions[0]!) : undefined;
                return (
                  <tr key={s.label} className="border-b border-border last:border-0">
                    <th scope="row" className={cn(td, "text-left font-medium")}>
                      <span className="inline-flex items-center gap-2">
                        <span aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-full", r ? tone(r).bg : "bg-foreground")} />
                        {s.label}
                      </span>
                    </th>
                    <td className={cn(td, "text-muted-foreground")}>{s.markets.join(", ")}</td>
                    <td className={tdR}>{fmt.int(s.demand)}</td>
                    <td className={tdR}>{fmt.dp1(s.share * 100)}%</td>
                    <td className={tdR}>{fmt.int(s.avgDistance)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableWrap>
        <Note className="mt-2">Distances are demand-weighted straight-line estimates. The download lists every market with its assigned warehouse.</Note>
      </Panel>

      <Panel
        title="Annual demand by market"
        aside={<Note>Units per year. Edits feed every other module.</Note>}
      >
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {result.regions.map((r) => (
            <fieldset key={r.region.id} className="min-w-0">
              <legend className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <span aria-hidden="true" className={cn("size-2.5 rounded-full", tone(r.region).bg)} />
                {r.region.name}
              </legend>
              <div className="space-y-2">
                {r.nodes.map((n) => (
                  <div key={n.node.id} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-2">
                    <span className="text-sm text-muted-foreground" aria-hidden="true">{n.node.label}</span>
                    <NumberField
                      label={`${n.node.label} annual demand`}
                      hideLabel
                      value={state.demand[n.node.id] ?? 0}
                      min={0}
                      max={200000}
                      step={500}
                      onChange={(v) => actions.setDemand(n.node.id, v)}
                    />
                  </div>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      </Panel>
    </div>
  );
}
