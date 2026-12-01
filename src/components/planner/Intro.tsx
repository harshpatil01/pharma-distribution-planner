import type { ReactNode } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { FRAMEWORK } from "@/lib/planner/content";
import type { StudioResult } from "@/lib/planner/model";
import { ModelPulse } from "./ModelPulse";
import { isModuleId, type ModuleId } from "./studio-types";

export function NoticeBar() {
  return (
    <div role="note" aria-label="Synthetic data notice" className="sticky top-0 z-30 border-b border-notice bg-notice text-notice-foreground">
      <p className="mx-auto max-w-7xl px-4 py-2 text-xs leading-relaxed sm:px-6 sm:text-sm">
        <strong className="font-semibold">Learning prototype.</strong> All quantities, demand,
        costs, locations, lead times and results are synthetic. Geography is schematic.
        <span className="hidden sm:inline">
          {" "}
          Not a real recommendation, connected system, deployment or company representation.
        </span>
      </p>
    </div>
  );
}

const OVERVIEW: { title: string; body: ReactNode }[] = [
  {
    title: "Planning question",
    body: (
      <>
        How can a regional distributor assign market demand to warehouses while balancing
        distance, illustrative cost, lead time and safety stock?{" "}
        <span className="text-xs">(My summary, not a quotation.)</span>
      </>
    ),
  },
  {
    title: "Skills demonstrated",
    body: (
      <ul className="list-disc space-y-1 pl-4 marker:text-primary">
        <li>Spreadsheet-style modelling with explicit assumptions</li>
        <li>Supply-chain network reasoning: zoning, safety stock, routes, fleet cost</li>
        <li>Scenario analysis with linked presets and a scorecard</li>
      </ul>
    ),
  },
  {
    title: "How it was made",
    body: "An independent 2026 learning rebuild informed by SRH Hamburg coursework (May–June 2024), made with Lovable and AI assistance. Not employment or professional planning experience.",
  },
  {
    title: "Data and boundaries",
    body: "Every input and result is synthetic, the map is schematic and distances are straight-line estimates. Textbook heuristics, not an optimiser or a recreation of the original workbooks.",
  },
];

const JUMPS: { id: ModuleId; label: string }[] = [
  { id: "network", label: "Network & zoning" },
  { id: "inventory", label: "Inventory" },
  { id: "distribution", label: "Distribution" },
  { id: "kpi", label: "KPI & scenarios" },
];

const secondaryBtn =
  "inline-flex items-center rounded-md border border-input bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden";

export function Intro({ result, onOpenModule }: { result: StudioResult; onOpenModule: (m: ModuleId) => void }) {
  return (
    <header className="border-b border-border">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-8 pb-10 sm:px-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-x-12 lg:gap-y-6 lg:pt-10">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1 lg:self-center">
          <p className="text-sm text-muted-foreground">
            Informed by university coursework, SRH Hamburg · May–June 2024 ·{" "}
            <span className="text-foreground">Independent interactive rebuild, 2026</span>
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl leading-tight font-medium text-foreground sm:text-5xl">
            Poland Regional Distribution Planner
          </h1>
          <p className="mt-2 text-xs text-muted-foreground">
            Descriptive title for this rebuild; not confirmed as the original formal coursework title.
          </p>
          <p className="mt-4 max-w-2xl text-base leading-relaxed sm:text-lg text-muted-foreground">
            A supply-chain planning studio on synthetic data: see how zoning, inventory, routes,
            fleet costs, warehouse processes and order flow connect, and how each assumption moves
            the numbers.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#studio" className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden">
              Open the planning studio <ArrowDown aria-hidden="true" className="size-4" />
            </a>
            <a href="#context" className={secondaryBtn}>
              Coursework context
            </a>
            <a href="#method" className={secondaryBtn}>
              Formulas and limitations
            </a>
          </div>
        </div>

        <section
          aria-labelledby="overview-heading"
          className="min-w-0 rounded-lg border border-t-3 border-border border-t-primary bg-card p-5 sm:p-6 lg:col-span-2 lg:row-start-2"
        >
          <div className="flex flex-col gap-1 sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-3">
            <h2 id="overview-heading" className="text-2xl font-medium">30-second overview</h2>
            <span className="text-xs text-muted-foreground">Full context further down the page</span>
          </div>
          <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            {OVERVIEW.map((o) => (
              <div key={o.title} className="min-w-0">
                <dt className="text-sm font-semibold text-foreground">{o.title}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{o.body}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:flex-wrap sm:items-center">
            <p className="text-sm font-medium text-foreground">Jump into the studio:</p>
            <div className="flex flex-wrap gap-2">
              {JUMPS.map((j) => (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => onOpenModule(j.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-primary/60 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
                >
                  {j.label} <ArrowRight aria-hidden="true" className="size-3.5 text-primary" />
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="min-w-0 lg:col-start-2 lg:row-start-1">
          <ModelPulse result={result} />
        </div>
      </div>
    </header>
  );
}

const WORKBOOK_THEMES = [
  "Demand and inventory schedules for four regions",
  "Delivery sequences with lead-time calculations",
  "Fleet operating-cost categories",
  "Safety-stock calculations",
];

const NOT_LOCATED = [
  "The formal assignment brief",
  "The final student presentation",
  "The original project title",
  "The exact company used in the course",
  "The exact final conclusions",
];

export function ContextSection({ onOpenModule }: { onOpenModule: (m: ModuleId) => void }) {
  return (
    <section id="context" aria-labelledby="context-heading" className="scroll-mt-16 border-t border-border">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 id="context-heading" className="text-3xl font-medium">Coursework themes and this rebuild</h2>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div>
            <h3 className="text-xl font-medium">The fictional scenario</h3>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Kestrel Regional Distribution is an invented company used only for this demo. It
              serves sixteen synthetic markets, labelled by region code, across four planning
              regions on a schematic outline of Poland. Every demand figure, position, rate and
              lead time is made up for this rebuild; none comes from the coursework or any real
              company.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Project question, my summary</p>
            <p className="mt-3 font-serif text-2xl leading-snug text-foreground">
              How can a regional distributor assign market demand to regional warehouses while
              balancing delivery distance, illustrative operating cost, lead time and safety stock?
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              My own summary of the course theme, not a quotation from any assignment or course
              material.
            </p>
          </div>
        </div>

        <h3 className="mt-12 text-xl font-medium">Course framework and where it appears here</h3>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          The course project framework in the lecture slides spans the themes below. They describe
          the course framework and source themes, not a claim that every component was part of the
          final submission.
        </p>
        <div className="mt-4 overflow-x-auto rounded-md border border-border" role="region" aria-label="Course framework mapping" tabIndex={0}>
          <table className="w-full text-sm">
            <caption className="sr-only">Course framework themes mapped to modules in this prototype</caption>
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Course framework theme</th>
                <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">In this independent prototype</th>
                <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Module</th>
              </tr>
            </thead>
            <tbody>
              {FRAMEWORK.map((f) => (
                <tr key={f.theme} className="border-b border-border last:border-0">
                  <th scope="row" className="px-3 py-2 text-left font-medium whitespace-nowrap">{f.theme}</th>
                  <td className="min-w-64 px-3 py-2 text-muted-foreground">{f.prototype}</td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {f.module && isModuleId(f.module) ? (
                      <button
                        type="button"
                        onClick={() => onOpenModule(f.module as ModuleId)}
                        className="text-sm font-medium text-primary underline underline-offset-4 hover:no-underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
                      >
                        Open
                      </button>
                    ) : (
                      <span className="text-muted-foreground">Context and method</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-5">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Project workbook themes</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm marker:text-primary">
              {WORKBOOK_THEMES.map((t) => <li key={t}>{t}</li>)}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">Summarised at theme level only. No workbook, value, route sequence, formula or result is reproduced.</p>
          </div>
          <div className="rounded-lg border border-primary/40 bg-primary/5 p-5">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">This 2026 rebuild</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm marker:text-primary">
              <li>Independent, simplified learning prototype</li>
              <li>Textbook heuristics chosen for this rebuild</li>
              <li>Invented markets, values, rates and routes</li>
              <li>Does not recreate the original route plans or cost calculations</li>
            </ul>
          </div>
          <div className="rounded-lg border border-border bg-card p-5">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Not located, so not claimed</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm marker:text-primary">
              {NOT_LOCATED.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
