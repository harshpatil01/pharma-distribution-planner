import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Route as RouteIcon, Shuffle, Undo2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { DEFAULT_ROUTES, REGIONS, type RegionId } from "@/lib/planner/data";
import { fmt, moveStop, nearestNeighbourOrder } from "@/lib/planner/model";
import { NumberField } from "./NumberField";
import { SchematicMap } from "./SchematicMap";
import { tone } from "./tones";
import { ModuleHeader, Note, Panel, Segmented, Stat, TableWrap, td, tdR, th, thR } from "./ui";
import type { ModuleProps } from "./studio-types";

const iconBtn =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-40";
const textBtn =
  "inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-40";

export function DistributionModule({ state, result, actions }: ModuleProps) {
  const [regionId, setRegionId] = useState<RegionId>("north");
  const [toAdd, setToAdd] = useState("");
  const [announce, setAnnounce] = useState("");
  const route = result.routes.find((r) => r.region.id === regionId);
  const ids = state.routes[regionId] ?? [];
  const unrouted = result.unrouted;
  const addValue = unrouted.some((n) => n.id === toAdd) ? toAdd : (unrouted[0]?.id ?? "");

  const set = (next: string[], message: string) => {
    actions.setRoute(regionId, next);
    setAnnounce(message);
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={RouteIcon}
        title="Distribution"
        tryThis="Move the last stop to the top, see the straight-line distance change, then apply the nearest-neighbour order."
      >
        A route-sequence explorer for each region. Every route leaves its warehouse, visits the
        stops in order and returns. Segment distances are straight-line on the schematic layout
        and elapsed time is illustrative: no road routing, traffic or actual travel times.
      </ModuleHeader>

      <Segmented<RegionId>
        label="Route"
        value={regionId}
        onChange={(v) => {
          setRegionId(v);
          setAnnounce("");
        }}
        options={REGIONS.map((r) => ({
          value: r.id,
          label: (
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className={cn("size-2 rounded-full", tone(r).bg)} />
              {r.name.replace(" region", "")}
            </span>
          ),
        }))}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Panel>
          <SchematicMap
            result={result}
            demand={state.demand}
            mode="route"
            routeRegion={regionId}
            title={`Schematic stop sequence for the ${route?.region.name ?? ""} route`}
          />
        </Panel>

        <div className="min-w-0 space-y-4">
          <Panel title={`Stop sequence from ${route?.depotLabel ?? "warehouse"}`}>
            {ids.length === 0 ? (
              <p className="text-sm text-muted-foreground">This route has no stops. Add one below.</p>
            ) : (
              <ol className="space-y-1.5">
                {ids.map((id, i) => {
                  const label = route?.stops[i]?.label ?? id;
                  return (
                    <li key={id} className="grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-2 rounded-md border border-border px-2 py-1.5">
                      <span className="tabular text-center font-mono text-sm text-muted-foreground">{i + 1}</span>
                      <span className="truncate text-sm font-medium">{label}</span>
                      <span className="flex gap-1">
                        <button type="button" className={iconBtn} aria-label={`Move ${label} up`} disabled={i === 0} onClick={() => set(moveStop(ids, i, -1), `${label} moved to position ${i}.`)}>
                          <ArrowUp aria-hidden="true" className="size-4" />
                        </button>
                        <button type="button" className={iconBtn} aria-label={`Move ${label} down`} disabled={i === ids.length - 1} onClick={() => set(moveStop(ids, i, 1), `${label} moved to position ${i + 2}.`)}>
                          <ArrowDown aria-hidden="true" className="size-4" />
                        </button>
                        <button type="button" className={iconBtn} aria-label={`Remove ${label} from route`} onClick={() => set(ids.filter((x) => x !== id), `${label} removed from the route.`)}>
                          <X aria-hidden="true" className="size-4" />
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="mt-4 flex flex-wrap items-end gap-2">
              <div className="min-w-0 grow">
                <label htmlFor="add-stop" className="mb-1.5 block text-sm font-medium">Add a stop</label>
                <select
                  id="add-stop"
                  value={addValue}
                  disabled={unrouted.length === 0}
                  onChange={(e) => setToAdd(e.target.value)}
                  className="w-full rounded-md border border-input bg-card px-3 py-1.5 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden disabled:opacity-50"
                >
                  {unrouted.length === 0 ? <option value="">Every market is on a route</option> : null}
                  {unrouted.map((n) => (
                    <option key={n.id} value={n.id}>{n.label}</option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                className={textBtn}
                disabled={!addValue}
                onClick={() => {
                  const n = unrouted.find((x) => x.id === addValue);
                  if (n) set([...ids, n.id], `${n.label} added as stop ${ids.length + 1}.`);
                }}
              >
                <Plus aria-hidden="true" className="size-4" /> Add stop
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className={textBtn}
                disabled={ids.length < 2 || !route}
                onClick={() => route && set(nearestNeighbourOrder(route.depot, ids), "Stops reordered by the nearest-neighbour heuristic.")}
              >
                <Shuffle aria-hidden="true" className="size-4" /> Nearest-neighbour order
              </button>
              <button type="button" className={textBtn} onClick={() => {
                  const onOther = new Set(
                    REGIONS.filter((r) => r.id !== regionId).flatMap((r) => state.routes[r.id] ?? []),
                  );
                  set(DEFAULT_ROUTES[regionId].filter((x) => !onOther.has(x)), "Route reset to its default stops.");
                }}>
                <Undo2 aria-hidden="true" className="size-4" /> Reset this route
              </button>
            </div>
            <p className="sr-only" aria-live="polite">{announce}</p>
            {unrouted.length > 0 ? (
              <Note className="mt-3">
                Not on any route: {unrouted.map((n) => n.label).join(", ")}. Their demand still counts in Inventory.
              </Note>
            ) : null}
          </Panel>

          <Panel title="Route assumptions (synthetic)">
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField label="Average speed" value={state.params.speedKmh} min={10} max={120} step={5} suffix="km/h" onChange={(speedKmh) => actions.setParams({ speedKmh })} />
              <NumberField label="Service time per stop" value={state.params.serviceMinutes} min={0} max={120} step={5} suffix="min" onChange={(serviceMinutes) => actions.setParams({ serviceMinutes })} />
            </div>
          </Panel>
        </div>
      </div>

      {route ? (
        <div className="space-y-3">
          <dl className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-4" aria-live="polite">
            <Stat label="Straight-line distance" value={`${fmt.int(route.km)} km`} />
            <Stat label="Driving time" value={fmt.duration(route.driveMin)} />
            <Stat label="Service time" value={fmt.duration(route.serviceMin)} />
            <Stat label="Illustrative elapsed time" value={fmt.duration(route.totalMin)} />
          </dl>
          <TableWrap label="Route segments">
            <table className="w-full text-sm">
              <caption className="sr-only">Straight-line segments for the {route.region.name} route</caption>
              <thead className="border-b border-border bg-muted/50">
                <tr>
                  <th scope="col" className={th}>#</th>
                  <th scope="col" className={th}>Segment</th>
                  <th scope="col" className={thR}>Straight-line km</th>
                  <th scope="col" className={thR}>Drive</th>
                  <th scope="col" className={thR}>Elapsed on arrival</th>
                </tr>
              </thead>
              <tbody>
                {route.legs.map((l, i) => (
                  <tr key={`${l.from}-${l.to}-${i}`} className="border-b border-border last:border-0">
                    <td className={cn(td, "tabular font-mono text-muted-foreground")}>{i + 1}</td>
                    <td className={td}>{l.from} → {l.to}</td>
                    <td className={tdR}>{fmt.dp1(l.km)}</td>
                    <td className={tdR}>{fmt.duration(l.driveMin)}</td>
                    <td className={tdR}>{fmt.duration(l.arriveMin)}</td>
                  </tr>
                ))}
                {route.legs.length === 0 ? (
                  <tr><td colSpan={5} className={cn(td, "text-muted-foreground")}>No segments: the route has no stops.</td></tr>
                ) : null}
              </tbody>
            </table>
          </TableWrap>
          <Note>
            Elapsed time = straight-line km ÷ average speed, plus the service time at each earlier
            stop. It is an illustration of how sequence affects time, not a delivery-time estimate.
          </Note>
        </div>
      ) : null}
    </div>
  );
}
