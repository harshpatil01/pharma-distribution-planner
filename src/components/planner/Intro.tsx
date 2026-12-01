export function NoticeBar() {
  return (
    <div
      role="note"
      aria-label="Synthetic data notice"
      className="sticky top-0 z-30 border-b border-notice bg-notice text-notice-foreground"
    >
      <p className="mx-auto max-w-7xl px-4 py-2 text-xs leading-relaxed sm:px-6 sm:text-sm">
        <strong className="font-semibold">Learning prototype.</strong> All quantities, demand,
        costs, lead times and results are synthetic and illustrative. The map is schematic.
        <span className="hidden sm:inline">
          {" "}
          Not a real recommendation, deployment, compliance tool or company representation.
        </span>
      </p>
    </div>
  );
}

const GLANCE = [
  {
    title: "Business context",
    body: "A fictional regional distributor serves twelve Polish cities and is weighing which of four candidate warehouse hubs to operate.",
  },
  {
    title: "What the model demonstrates",
    body: "Nearest-hub demand allocation, safety stock from service level, variability and lead time, and a transparent cost proxy that updates as you change assumptions.",
  },
  {
    title: "Skills shown",
    body: "Spreadsheet-style data handling, supply-chain network reasoning, and scenario analysis with clearly stated formulas.",
  },
  {
    title: "Important limitations",
    body: "Synthetic data, straight-line distances on a schematic map, and simple arithmetic. It does not solve a real facility-location optimisation problem.",
  },
];

export function Intro() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-10 sm:px-6 lg:pt-16">
        <p className="text-sm text-muted-foreground">
          University project, SRH Hamburg · May–June 2024 ·{" "}
          <span className="text-foreground">Rebuilt as an interactive demo in 2026</span>
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl leading-tight font-medium text-foreground sm:text-5xl">
          Poland Regional Distribution Planner
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          An interactive learning prototype that assigns city demand to regional warehouse hubs and
          shows how distance, safety stock and an illustrative cost proxy respond to each
          assumption.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href="#model"
            className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden"
          >
            Explore the model
          </a>
          <a
            href="#method"
            className="inline-flex items-center rounded-md border border-input bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
          >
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

const COURSEWORK = [
  "Demand and inventory schedules for four regions",
  "Delivery sequences, with lead-time calculations",
  "Vehicle operating costs, grouped by cost category",
  "Safety-stock calculations",
];

const REBUILD = [
  "Assigns each city to its nearest selected hub by straight-line distance, a heuristic rather than an optimisation",
  "Uses one illustrative cost proxy: units × distance × rate, plus a flat facility cost per hub",
  "Calculates safety stock per hub with a single textbook formula",
  "Does not recreate the original route plans or the detailed vehicle-cost calculation",
];

export function ScenarioSection() {
  return (
    <section aria-labelledby="scenario-heading" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div>
          <h2 id="scenario-heading" className="text-3xl font-medium">
            The fictional scenario
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Kestrel Regional Distribution is an invented company used only for this demo. It supplies
            customers in twelve cities from up to four candidate regional hubs. Every
            demand figure, cost rate and lead time on this page is made up to illustrate the
            reasoning; none represents a real company, market or coursework result.
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-6">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Project question, summarised
          </p>
          <p className="mt-3 font-serif text-2xl leading-snug text-foreground">
            How can a regional distributor assign city demand to warehouse hubs while
            balancing delivery distance, illustrative operating cost, lead time and safety stock?
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            My own summary of the coursework theme, not a quotation from the assignment. The formal
            brief and project title are not reproduced; the page title is a descriptive name for
            this rebuild.
          </p>
        </div>
      </div>

      <h3 className="sr-only">Original coursework and this rebuild</h3>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-border p-6">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            2024 coursework, at a high level
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground marker:text-primary">
            {COURSEWORK.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            None of its workbooks, case details, route sequences, city values or calculated results
            appear on this page.
          </p>
        </div>
        <div className="rounded-lg border border-primary/40 bg-primary/5 p-6">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            This 2026 rebuild, simplified
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground marker:text-primary">
            {REBUILD.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            An independent learning prototype on synthetic inputs and a schematic map.
          </p>
        </div>
      </div>
    </section>
  );
}
