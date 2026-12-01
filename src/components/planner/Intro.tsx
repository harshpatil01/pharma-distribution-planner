import { FRAMEWORK } from "@/lib/planner/content";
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

const GLANCE = [
  {
    title: "What it is",
    body: "An independent 2026 learning prototype informed by SRH Hamburg supply-chain coursework, rebuilt as seven linked interactive modules.",
  },
  {
    title: "What you can explore",
    body: "Zoning and centre-of-gravity sites, safety stock, stop sequences, fleet cost categories, warehouse process options, a mock order flow and a live scorecard.",
  },
  {
    title: "Skills shown",
    body: "Spreadsheet-style modelling, supply-chain network reasoning, scenario analysis and clear, testable formulas with stated assumptions.",
  },
  {
    title: "Boundaries",
    body: "Synthetic inputs, schematic geography and textbook heuristics. Not an optimiser, not a recreation of the original workbooks and not professional experience.",
  },
];

export function Intro() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-10 sm:px-6 lg:pt-16">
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
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          A supply-chain planning studio on synthetic data: see how zoning, inventory, routes,
          fleet costs, warehouse processes and order flow connect, and how each assumption moves
          the numbers.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#studio" className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden">
            Open the planning studio
          </a>
          <a href="#context" className="inline-flex items-center rounded-md border border-input bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden">
            Coursework context
          </a>
          <a href="#method" className="inline-flex items-center rounded-md border border-input bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden">
            Formulas and limitations
          </a>
        </div>

        <h2 className="sr-only">At a glance</h2>
        <dl className="mt-12 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {GLANCE.map((g) => (
            <div key={g.title} className="border-t-2 border-primary pt-3">
              <dt className="text-sm font-semibold text-foreground">{g.title}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{g.body}</dd>
            </div>
          ))}
        </dl>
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
