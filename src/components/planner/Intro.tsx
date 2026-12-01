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
    body: "A fictional regional pharmaceutical distributor serves twelve Polish cities and is weighing which of four candidate warehouse hubs to operate.",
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
          Pharma Distribution Planner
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

export function ScenarioSection() {
  return (
    <section aria-labelledby="scenario-heading" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div>
          <h2 id="scenario-heading" className="text-3xl font-medium">
            The fictional scenario
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Kestrel Pharma Distribution is an invented company used only for this demo. It supplies
            pharmacies and clinics in twelve cities from up to four candidate regional hubs. Every
            demand figure, cost rate and lead time on this page is made up to illustrate the
            reasoning; none represents a real company, market or coursework result.
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-6">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Project question, summarised
          </p>
          <p className="mt-3 font-serif text-2xl leading-snug text-foreground">
            How can a regional pharmaceutical distributor assign city demand to warehouse hubs while
            balancing delivery distance, illustrative operating cost, lead time and safety stock?
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            A reconstruction of the coursework theme in my own words, not a quotation from the
            assignment. The original work considered city demand, regional warehouse locations,
            delivery routes and lead times, operating costs and safety stock.
          </p>
        </div>
      </div>
    </section>
  );
}
