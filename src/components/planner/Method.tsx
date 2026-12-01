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

export function Method({ state, result }: { state: StudioState; result: StudioResult }) {
  const p = state.params;
  return (
    <section id="method" aria-labelledby="method-heading" className="scroll-mt-16 border-t border-border">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 id="method-heading" className="text-3xl font-medium">Formulas and assumptions</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Every number in the studio comes from the formulas below, run in your browser on synthetic
          inputs. They are independently chosen textbook models, not reproductions of any
          coursework workbook calculation.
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
      </div>
    </section>
  );
}

export function Limitations() {
  const items = [
    "All markets, demand, positions, costs, lead times and parameters are synthetic. No coursework workbook, value, route sequence, formula, place name or result is used or reproduced.",
    "Geography is schematic. Distances are straight-line estimates, not road distances; elapsed times are illustrations, not travel-time estimates.",
    "Centre of gravity and nearest-neighbour ordering are educational heuristics. Nothing here is a facility-location or vehicle-routing optimiser.",
    "Fleet cost is a simplified monthly proxy with invented rates. It does not recreate the original cost calculation or any real fleet budget.",
    "Warehouse and order-flow modules are qualitative and conceptual. They make no claim about any real facility design, WMS, ERP or deployed workflow.",
    "It is a learning prototype, not a recommendation, a deployed tool, a compliance tool or a representation of any real company.",
  ];
  return (
    <section aria-labelledby="limits-heading" className="border-t border-border bg-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 id="limits-heading" className="text-3xl font-medium">Limitations</h2>
        <ul className="mt-6 grid gap-x-10 gap-y-4 md:grid-cols-2">
          {items.map((t) => (
            <li key={t} className="border-l-2 border-primary pl-4 text-sm leading-relaxed text-foreground">{t}</li>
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
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <h2 id="about-heading" className="text-3xl font-medium text-foreground">About this project</h2>
          <p>
            The original was university coursework at SRH Hamburg in May–June 2024, completed in a
            coursework context. The course project framework spanned company and strategy context,
            zoning, regional warehouse definition, inventory planning, distribution planning,
            warehousing and packaging, IT and ordering systems, KPIs, and a summary with literature.
            The project workbooks reviewed covered four regional demand and inventory schedules,
            delivery sequences with lead-time calculations, fleet operating-cost categories and
            safety-stock calculations.
          </p>
          <p>
            This page is an independent 2026 rebuild by Harsh Patil: a simplified learning prototype
            made with Lovable and AI assistance and informed by those themes. It does not recreate
            the original route plans, workbook calculations or cost figures. It is not employment or
            professional supply-chain planning experience, and it makes no claim of business impact.
          </p>
        </div>
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground lg:pt-14">
          <p>
            No workbook, case, slide, value, route sequence, formula, result, place name or company
            name from the course is included. The formal brief, final presentation, original title,
            exact company and final conclusions were not located, so nothing here claims them.
            "Poland Regional Distribution Planner" is a descriptive title for this rebuild and is not
            confirmed as the original formal title.
          </p>
          <p>
            Code for this rebuild is released under the MIT License, © 2026 Harsh Patil. The licence
            covers this independent rebuild only, not any course content.
          </p>
        </div>
      </div>
    </footer>
  );
}
