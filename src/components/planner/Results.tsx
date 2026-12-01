import { HUBS, fmt, type ModelResult, type Params } from "@/lib/planner/model";
import { cn } from "@/lib/utils";
import { tone } from "./tones";

export function KpiStrip({ params, result }: { params: Params; result: ModelResult }) {
  const { totals } = result;
  const items = [
    {
      label: "Selected hubs",
      value: `${params.activeHubs.length} of ${HUBS.length}`,
      note: "Candidate sites switched on",
    },
    {
      label: "Demand-weighted distance",
      value: `${fmt.dp1(totals.weightedAvgDistance)} km`,
      note: "Straight-line estimate, schematic",
    },
    {
      label: "Total safety stock",
      value: `${fmt.int(totals.safetyStock)} units`,
      note: `Sum across hubs at ${params.serviceLevel}% service level`,
    },
    {
      label: "Annual cost proxy",
      value: fmt.money(totals.totalCost),
      note: "Illustrative arithmetic, not a forecast",
    },
  ];
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border lg:grid-cols-4">
      {items.map((i) => (
        <div key={i.label} className="min-w-0 bg-card p-4">
          <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {i.label}
          </dt>
          <dd className="tabular mt-1.5 font-mono text-lg font-medium text-foreground lg:text-xl">
            {i.value}
          </dd>
          <dd className="mt-0.5 text-xs text-muted-foreground">{i.note}</dd>
        </div>
      ))}
    </dl>
  );
}

export function HubSummary({ result }: { result: ModelResult }) {
  const { totals } = result;
  const transportShare = totals.totalCost > 0 ? (totals.transportCost / totals.totalCost) * 100 : 0;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-medium">Demand by hub</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Share of total synthetic annual demand ({fmt.int(totals.annualDemand)} units) served by
          each selected hub.
        </p>
        <ul className="mt-4 space-y-3">
          {result.hubs.map((h) => {
            const share = totals.annualDemand > 0 ? (h.annualDemand / totals.annualDemand) * 100 : 0;
            return (
              <li key={h.hub.id}>
                <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate font-medium">
                    {h.hub.name}
                    <span className="ml-2 font-normal text-muted-foreground">
                      {h.cities.length} {h.cities.length === 1 ? "city" : "cities"}
                    </span>
                  </span>
                  <span className="tabular shrink-0 font-mono text-muted-foreground">
                    {fmt.dp1(share)}%
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-muted" aria-hidden="true">
                  <div
                    className={cn("h-full rounded-full transition-[width] duration-300", tone(h.hub).bg)}
                    style={{ width: `${share}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <h3 className="text-xl font-medium">Cost proxy composition</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Transport proxy versus facility proxy. Both are illustrative arithmetic on invented rates.
        </p>
        <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div className="h-full bg-primary transition-[width] duration-300" style={{ width: `${transportShare}%` }} />
          <div className="h-full flex-1 bg-hub-2" />
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
              Transport proxy
            </dt>
            <dd className="tabular font-mono">{fmt.money(totals.transportCost)}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <span aria-hidden="true" className="size-2 rounded-full bg-hub-2" />
              Facility proxy
            </dt>
            <dd className="tabular font-mono">{fmt.money(totals.facilityCost)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

export function HubTable({ result }: { result: ModelResult }) {
  const { totals } = result;
  const th = "px-3 py-2.5 text-right font-medium whitespace-nowrap";
  const td = "tabular px-3 py-2.5 text-right font-mono whitespace-nowrap";
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full text-sm">
        <caption className="sr-only">
          Hub assignment summary with synthetic demand, safety stock and illustrative cost proxies
        </caption>
        <thead className="border-b border-border bg-muted/60 text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="px-3 py-2.5 text-left font-medium">Hub</th>
            <th scope="col" className="px-3 py-2.5 text-left font-medium">Cities served</th>
            <th scope="col" className={th}>Annual demand</th>
            <th scope="col" className={th}>Daily demand</th>
            <th scope="col" className={th}>Daily σ</th>
            <th scope="col" className={th}>Safety stock</th>
            <th scope="col" className={th}>Avg / max km</th>
            <th scope="col" className={th}>Transport proxy</th>
            <th scope="col" className={th}>Facility proxy</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {result.hubs.map((h) => (
            <tr key={h.hub.id}>
              <th scope="row" className="px-3 py-2.5 text-left font-medium whitespace-nowrap">
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className={cn("size-2.5 rotate-45 rounded-[1px]", tone(h.hub).bg)} />
                  {h.hub.name}
                </span>
              </th>
              <td className="min-w-48 px-3 py-2.5 text-muted-foreground">
                {h.cities.map((c) => c.city.name).join(", ") || "None"}
              </td>
              <td className={td}>{fmt.int(h.annualDemand)}</td>
              <td className={td}>{fmt.dp1(h.dailyDemand)}</td>
              <td className={td}>{fmt.dp1(h.dailySigma)}</td>
              <td className={td}>{fmt.int(h.safetyStock)}</td>
              <td className={td}>
                {fmt.int(h.weightedAvgDistance)} / {fmt.int(h.maxDistance)}
              </td>
              <td className={td}>{fmt.int(h.transportCost)}</td>
              <td className={td}>{fmt.int(h.facilityCost)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t-2 border-border font-medium">
          <tr>
            <th scope="row" className="px-3 py-2.5 text-left">Total</th>
            <td className="px-3 py-2.5 text-muted-foreground">{result.allocations.length} cities</td>
            <td className={td}>{fmt.int(totals.annualDemand)}</td>
            <td className={td}>{fmt.dp1(result.hubs.reduce((s, h) => s + h.dailyDemand, 0))}</td>
            <td className={td}>–</td>
            <td className={td}>{fmt.int(totals.safetyStock)}</td>
            <td className={td}>{fmt.int(totals.weightedAvgDistance)} avg</td>
            <td className={td}>{fmt.int(totals.transportCost)}</td>
            <td className={td}>{fmt.int(totals.facilityCost)}</td>
          </tr>
        </tfoot>
      </table>
      <p className="border-t border-border px-3 py-2 text-xs text-muted-foreground">
        Demand and stock in synthetic units; distance in approximate straight-line km; cost proxies
        in illustrative currency units (c.u.) per year.
      </p>
    </div>
  );
}
