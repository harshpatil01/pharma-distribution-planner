import type { ReactNode } from "react";
import {
  CURRENCY_LABEL,
  SERVICE_LEVELS,
  WORKING_DAYS_PER_YEAR,
  Z_VALUES,
  fmt,
  type ModelResult,
  type Params,
} from "@/lib/planner/model";

function Formula({ children }: { children: ReactNode }) {
  return (
    <pre className="overflow-x-auto rounded-md border border-border bg-muted/60 px-4 py-3 font-mono text-sm leading-relaxed text-foreground">
      {children}
    </pre>
  );
}

export function Method({ params, result }: { params: Params; result: ModelResult }) {
  const example = [...result.hubs].sort((a, b) => b.annualDemand - a.annualDemand)[0];

  return (
    <section id="method" aria-labelledby="method-heading" className="scroll-mt-16 border-t border-border">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 id="method-heading" className="text-3xl font-medium">
          Formulas and assumptions
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Every number on this page comes from the formulas below, run in your browser on the
          synthetic inputs. There are no hidden calculations and no external data.
        </p>

        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-medium">1. Allocation</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Each city is assigned to the nearest selected hub by straight-line distance on the
                schematic projection (approximate km). This is not road routing, travel time or
                capacity-aware assignment. Ties go to the hub listed first.
              </p>
              <Formula>{"distance = √((x_city − x_hub)² + (y_city − y_hub)²)"}</Formula>
            </div>
            <div>
              <h3 className="text-lg font-medium">2. Safety stock per hub</h3>
              <Formula>
                {`daily demand  = annual hub demand ÷ ${WORKING_DAYS_PER_YEAR} working days
daily σ       = daily demand × CV
safety stock  = z × daily σ × √(lead time in days)`}
              </Formula>
              <table className="mt-3 w-full max-w-xs text-sm">
                <caption className="mb-1 text-left text-xs text-muted-foreground">
                  z values used (one-sided standard normal)
                </caption>
                <thead className="text-xs text-muted-foreground">
                  <tr className="border-b border-border">
                    <th scope="col" className="py-1.5 text-left font-medium">Service level</th>
                    <th scope="col" className="py-1.5 text-right font-medium">z</th>
                  </tr>
                </thead>
                <tbody>
                  {SERVICE_LEVELS.map((sl) => (
                    <tr key={sl} className="border-b border-border last:border-0">
                      <td className="py-1.5">{sl}%</td>
                      <td className="tabular py-1.5 text-right font-mono">{Z_VALUES[sl].toFixed(4)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <h3 className="text-lg font-medium">3. Illustrative cost proxy</h3>
              <Formula>
                {`transport proxy = Σ (city demand × distance × rate)
facility proxy  = facility cost × number of selected hubs
total proxy     = transport proxy + facility proxy`}
              </Formula>
              <p className="mt-2 text-sm text-muted-foreground">
                Rates are editable, invented values in illustrative currency units ({CURRENCY_LABEL}).
                The result is arithmetic on assumptions, not a forecast or an actual project
                outcome.
              </p>
            </div>
          </div>

          <div className="space-y-8">
            {example ? (
              <div className="rounded-lg border border-border bg-card p-5">
                <h3 className="text-lg font-medium">Live worked example: {example.hub.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  The largest selected hub under the current scenario.
                </p>
                <dl className="tabular mt-4 space-y-2 font-mono text-sm">
                  {[
                    ["Annual demand", `${fmt.int(example.annualDemand)} units`],
                    ["Daily demand", `${fmt.int(example.annualDemand)} ÷ ${WORKING_DAYS_PER_YEAR} = ${fmt.dp1(example.dailyDemand)}`],
                    ["Daily σ", `${fmt.dp1(example.dailyDemand)} × ${params.cv.toFixed(2)} = ${fmt.dp1(example.dailySigma)}`],
                    ["Safety stock", `${result.z.toFixed(4)} × ${fmt.dp1(example.dailySigma)} × √${params.leadTimeDays} = ${fmt.int(example.safetyStock)} units`],
                    ["Transport proxy", fmt.money(example.transportCost)],
                  ].map(([k, v]) => (
                    <div key={k} className="grid gap-1 border-b border-border pb-2 last:border-0 sm:grid-cols-[9rem_minmax(0,1fr)]">
                      <dt className="font-sans text-muted-foreground">{k}</dt>
                      <dd className="min-w-0 break-words">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}

            <div>
              <h3 className="text-lg font-medium">Stated assumptions</h3>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground marker:text-primary">
                <li>{WORKING_DAYS_PER_YEAR} working days per year convert annual to daily demand.</li>
                <li>One lead time and one coefficient of variation apply to every hub.</li>
                <li>Variability is applied to each hub's aggregated daily demand; pooling between cities is not modelled separately.</li>
                <li>Hubs have unlimited capacity; every city is fully served by exactly one hub.</li>
                <li>Facility cost is a flat annual proxy, the same for every selected hub.</li>
                <li>Transport cost scales linearly with units and straight-line km.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Limitations() {
  const items = [
    "All demand, costs, lead times and parameters are synthetic. No original coursework data, workbook or results are used or reproduced.",
    "The map is schematic. City and hub positions are approximate, and distances are straight-line estimates, not road distances or travel times.",
    "Nearest-selected-hub assignment is a heuristic. It is not a facility-location optimisation, does not plan delivery sequences or routes, and does not search for the best set of hubs.",
    "Costs are one illustrative proxy. Vehicle operating costs are not broken down by category, and no capacity limits, service-time constraints, delivery frequency, fleet, product mix or regulatory requirements are modelled.",
    "Safety stock uses a single textbook formula with normally distributed demand and fixed lead time; lead-time variability is ignored.",
    "It is a learning prototype, not a recommendation, a deployed tool, a compliance tool or a representation of any real company.",
  ];
  return (
    <section aria-labelledby="limits-heading" className="border-t border-border bg-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 id="limits-heading" className="text-3xl font-medium">
          Limitations
        </h2>
        <ul className="mt-6 grid gap-x-10 gap-y-4 md:grid-cols-2">
          {items.map((t) => (
            <li key={t} className="border-l-2 border-primary pl-4 text-sm leading-relaxed text-foreground">
              {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function About() {
  return (
    <footer aria-labelledby="about-heading" className="border-t border-border">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2">
        <div>
          <h2 id="about-heading" className="text-3xl font-medium">
            About this project
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            The original was university coursework at SRH Hamburg in May–June 2024, completed in a
            coursework context. At a high level it worked through demand and inventory schedules for
            four regions, delivery sequences with lead-time calculations, vehicle operating-cost
            categories and safety-stock calculations.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            This page is an independent 2026 rebuild by Harsh Patil: a simplified learning prototype
            created with Lovable and AI assistance. It uses a nearest-selected-hub heuristic and an
            illustrative cost proxy, and does not recreate the original route plans or detailed
            vehicle-cost calculation. It is not employment or professional supply-chain planning
            experience, and it makes no claim of business impact.
          </p>
        </div>
        <div className="text-sm leading-relaxed text-muted-foreground lg:pt-2">
          <p>
            No original workbook, course slides, class exercises, course case, route sequences, city
            values, workbook formulas or calculated results are included. The formal assignment brief and
            title are not reproduced; "Poland Regional Distribution Planner" is a descriptive name
            for this rebuild. City names are real places used only as labels; the distributor,
            figures and hub sites are fictional.
          </p>
          <p className="mt-4">
            Code for this rebuild is released under the MIT License, © 2026 Harsh Patil. The licence
            covers this independent rebuild only, not any course content.
          </p>
        </div>
      </div>
    </footer>
  );
}
