import type { ReactNode } from "react";
import { fmt, type StudioResult, type StudioState } from "@/lib/planner/model";
import { Formula } from "./ui";

function Block({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <h3 className="text-lg font-medium">
        {n}. {title}
      </h3>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </div>
  );
}

const LIMITATIONS = [
  "All markets, demand, positions, costs, lead times and parameters are synthetic. Coursework themes are summarised at topic level only; no workbook, value, route sequence, formula, place name or result is reproduced.",
  "Geography is schematic. Distances are straight-line estimates, not road distances; elapsed times are illustrations, not travel-time estimates.",
  "Centre of gravity and nearest-neighbour ordering are educational heuristics. Nothing here is a facility-location or vehicle-routing optimiser.",
  "Fleet cost is a simplified monthly proxy with invented rates. It does not recreate the original route plans, cost calculation or any real fleet budget.",
  "Warehouse and order-flow modules are qualitative and conceptual. They make no claim about any real facility design, WMS, ERP or deployed workflow.",
  "This is a learning prototype, not a recommendation, a deployed tool or a representation of any real company. It shows no business impact and is not professional planning experience.",
  "The original brief, final presentation, formal title, company and conclusions of the coursework were not located, so none of them is claimed here.",
];

export function Method({ state, result }: { state: StudioState; result: StudioResult }) {
  const p = state.params;
  return (
    <section id="method" aria-labelledby="method-heading" className="scroll-mt-16 border-t border-border">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 id="method-heading" className="text-3xl font-medium">Formulas and limitations</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Every number in the studio comes from the formulas below, run in your browser on synthetic
          inputs. They are textbook models chosen for this rebuild.
        </p>

        <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-2">
          <Block n={1} title="Network & zoning">
            <p>Four zones are formed by two diagonals across the schematic outline. Each market belongs to one zone.</p>
            <Formula>{`centre x* = Σ(w × x) ÷ Σw,  y* = Σ(w × y) ÷ Σw
w = annual demand  (or 1 with equal weights)
distance = √((x₁ − x₂)² + (y₁ − y₂)²)`}</Formula>
            <p>Consolidated mode places one site at the centre of gravity of all markets.</p>
          </Block>
          <Block n={2} title="Inventory">
            <Formula>{`d   = annual demand ÷ working days (${p.workingDays})
σd  = d × CV
SS  = z × √(L × σd² + d² × σL²)
ROP = d × L + SS
pooled σd = √(Σ regional σd²)`}</Formula>
            <p>z comes from the inverse standard normal of the service level (currently z = {result.z.toFixed(4)} at {fmt.dp1(p.serviceLevel)}%).</p>
          </Block>
          <Block n={3} title="Distribution">
            <Formula>{`route  = site → stop 1 → … → stop n → site
leg km = straight-line distance
drive  = km ÷ speed × 60 min
elapsed on arrival = Σ drive + service time at earlier stops`}</Formula>
            <p>The nearest-neighbour button always visits the closest unvisited stop next; it is a construction heuristic, not an optimal route.</p>
          </Block>
          <Block n={4} title="Fleet cost">
            <Formula>{`monthly km  = Σ route km × runs per month
fuel        = monthly km × L/100 km ÷ 100 × price
maintenance = monthly km × rate;  tyres = monthly km × rate
lease, insurance = vehicles × monthly rate
inspection  = vehicles × annual rate ÷ 12`}</Formula>
            <p>All rates are invented, in illustrative currency units (c.u.).</p>
          </Block>
          <Block n={5} title="KPI & scenarios">
            <p>
              The scorecard sums or averages values from modules 1 to 4. Presets replace the
              assumptions only (service level, network structure, run frequency, fuel price); demand,
              routes and warehouse choices stay as you set them.
            </p>
            <Formula>{`avg delivery time = Σ(demand × arrival minutes) ÷ Σ demand
difference        = Scenario B − Scenario A  (and % of A)
site load share   = site annual demand ÷ total demand`}</Formula>
            <p>
              Scenario A and B are full saved copies of the studio. The key takeaway names the site
              with the largest load and the fleet cost line with the largest share.
            </p>
          </Block>
          <Block n={6} title="Warehouse and order flow">
            <p>
              Both are qualitative. Warehouse options describe general textbook trade-offs. The order
              flow is a conceptual mock-up that reads values from the other modules; it calls no
              system and stores nothing.
            </p>
          </Block>
        </div>

        <div className="mt-12 max-w-3xl">
          <h3 className="text-lg font-medium">Stated assumptions</h3>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground marker:text-primary">
            <li>Coordinates are schematic km on an invented layout; distances are straight-line estimates.</li>
            <li>One service level, CV, lead time and lead-time variability apply to every region.</li>
            <li>Regional demand is independent when pooled; warehouses have unlimited capacity.</li>
            <li>Each route uses one dedicated vehicle and runs the same number of times a month.</li>
            <li>Average speed and service time are flat; there are no time windows, breaks or traffic.</li>
            <li>Driver wages, tolls, depreciation and overheads are not included in fleet cost.</li>
          </ul>
        </div>

        <div className="mt-12">
          <h3 className="text-lg font-medium">Limitations</h3>
          <ul className="mt-4 grid gap-x-10 gap-y-4 md:grid-cols-2">
            {LIMITATIONS.map((t) => (
              <li key={t} className="border-l-2 border-primary pl-4 text-sm leading-relaxed text-foreground">{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const LINKS = [
  { label: "LinkedIn", href: "https://linkedin.com/in/harshpatil05" },
  { label: "GitHub", href: "https://github.com/harshpatil01" },
];

export function Footer() {
  return (
    <footer className="border-t border-border">
      <p className="mx-auto max-w-7xl px-4 py-6 text-sm text-muted-foreground sm:px-6">
        Built by <span className="font-medium text-foreground">Harsh Patil</span>
        {LINKS.map((l) => (
          <span key={l.href}>
            {" · "}
            <a
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline underline-offset-4 hover:no-underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
            >
              {l.label}
            </a>
          </span>
        ))}
      </p>
    </footer>
  );
}
