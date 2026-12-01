# Poland Regional Distribution Planner

An interactive supply-chain planning studio on synthetic data. Seven linked modules show how zoning, inventory, delivery routes, fleet costs, warehouse processes and order flow connect, and how each assumption moves the numbers.

> **Synthetic data notice.** Every market, quantity, demand figure, position, cost, lead time and result in this demo is synthetic and illustrative. The distributor is fictional and the geography is schematic. This is a learning prototype, not a real recommendation, connected system, deployment, compliance tool or representation of any company.

**Live demo:** [hub-and-harbor-scenarios.lovable.app](https://hub-and-harbor-scenarios.lovable.app)

**Label:** independent interactive rebuild, 2026, informed by SRH Hamburg university coursework (May–June 2024).

**Title:** "Poland Regional Distribution Planner" is a descriptive title for this rebuild. It is not confirmed as the original formal coursework title.

## At a glance (for recruiters)

- **What it is:** a browser-based learning prototype that turns spreadsheet-style supply-chain reasoning into seven linked, explorable modules.
- **What it shows:** zoning and centre-of-gravity sites, safety stock, route sequencing, fleet cost categories, warehouse process trade-offs, a mock order flow and a live KPI scorecard with scenario presets.
- **Skills shown:** spreadsheet-style modelling, supply-chain network reasoning, scenario analysis, and transparent, tested formulas with stated assumptions.
- **What it is not:** employment or professional supply-chain planning experience. It makes no claim of business impact.

## Context: source themes and this prototype

**Origin.** University coursework at SRH Hamburg, May–June 2024, completed in a coursework context.

**Course framework (lecture slides).** The course project framework spans these themes. They describe the course framework and source themes, not a claim that every component was part of the final submission:

| Course framework theme | In this independent prototype |
| --- | --- |
| Company and strategy context | A fictional distributor and a summarised project question |
| Zoning concept | Network & zoning: four synthetic planning regions |
| Regional warehouse definition | Network & zoning: centre-of-gravity sites, or one central site |
| Inventory planning | Inventory: textbook safety stock and reorder point |
| Distribution planning | Distribution: editable stop sequences; Fleet cost module |
| Warehousing and packaging | Warehouse & packaging: qualitative process options |
| IT and ordering systems | IT & order flow: conceptual mock-up |
| KPIs | KPI & scenarios: live scorecard and comparison |
| Summary and literature | Formulas, assumptions and limitations; no literature reproduced |

**Project workbook themes.** The project-specific workbooks reviewed cover four regional demand and inventory schedules, delivery sequences with lead-time calculations, fleet operating-cost categories and safety-stock calculations. They are summarised here at theme level only.

**Not located, so not claimed.** The formal assignment brief, the final student presentation, the original project title, the exact company used in the course and the exact final conclusions were not located. Nothing in this repository claims them.

**Boundaries.** This 2026 rebuild is an independent, simplified learning prototype by Harsh Patil, made with Lovable and AI assistance. It uses textbook heuristics chosen for the rebuild and invented data. It does **not** recreate the original route plans, workbook calculations, cost figures or conclusions. No source file, workbook, case, slide, value, route sequence, formula, result, city name or company name is uploaded, quoted or reproduced.

**Project question (my own summary, not a quotation):** How can a regional distributor assign market demand to regional warehouses while balancing delivery distance, illustrative operating cost, lead time and safety stock?

## Page header: quick overview and animation

- **30-second overview.** A compact card near the top summarises the planning question (marked as a summary, not a quotation), the skills the prototype demonstrates, how it was made (an independent 2026 rebuild informed by SRH Hamburg coursework, made with Lovable and AI assistance) and that every input and result is synthetic. Buttons jump straight into the Network & zoning, Inventory, Distribution and KPI & scenarios modules. The full coursework context, formulas and limitations stay further down the page.
- **Illustrative route animation.** A small schematic beside the title loops one pulse along each region's current stop sequence. The paths and the caption's route count, stop count and straight-line km come from the same synthetic state as the studio, so editing a route redraws them. It is labelled as illustrative and calculated from synthetic data, not a real-time feed, vehicle tracking or business activity. It has a pause button and does not move for visitors whose device asks for reduced motion.

## Modules and how the interactions work

All modules read from one shared state, so a change anywhere updates every other module and the scorecard. The open module is kept in the URL (`?module=inventory`), so a view can be shared.

1. **Network & zoning.** Sixteen invented markets (N1–N4, W1–W4, E1–E4, S1–S4) sit in four synthetic regions on a schematic outline. You can edit each market's annual demand, switch between demand-weighted and equal centre-of-gravity weighting, and choose four regional warehouses or one central warehouse. Sites move live on the map. This is an educational location heuristic, not a facility-location optimiser.
2. **Inventory.** A live safety-stock calculator with editable service level (any value from 50 to 99.9%, plus quick buttons), working days, demand variability, average lead time and lead-time variability. It shows the formula with live numbers, per-region results, and the pooled stock for a single central warehouse. The model is an independently chosen textbook one, not a reproduction of the source workbook calculation.
3. **Distribution.** A route-sequence explorer per region. You can reorder stops with accessible up and down buttons, remove a stop, add any market not yet on a route, apply a nearest-neighbour ordering or reset the route. Straight-line segment distances and illustrative elapsed time recalculate. There is no road routing and there are no real travel times.
4. **Fleet cost.** An editable monthly breakdown covering fuel, vehicle lease, insurance, inspection, maintenance and tyres, plus route runs per month. Distance comes from the Distribution routes. All rates are invented; the model does not recreate the original cost calculation.
5. **Warehouse & packaging.** A process-flow explorer covering receiving, inspection, put-away and storage, picking, packing and dispatch. Each stage has three selectable textbook options with strengths and trade-offs. It is qualitative and makes no claims about any real facility design.
6. **IT & order flow.** A conceptual order-to-dispatch mock-up you step through with Back, Next and Restart. It reads live values from the other modules: allocated warehouse, reorder point, the chosen picking and packing options, and the stop position on a route. It is not a connected WMS or ERP and not a deployed workflow.
7. **KPI & scenarios.** A live scorecard showing total synthetic demand, warehouse sites, average distance, safety stock, route distance, monthly route km, monthly fleet cost and cost per km, plus a comparison table across presets. The presets are **Baseline**, **Service priority** (99% service level, 26 runs a month), **Network consolidation** (one central warehouse) and **Fuel-cost stress** (+50% fuel price). Presets set assumptions only and keep your demand, routes and warehouse choices. The scorecard shows no business impact, accuracy, on-time delivery or adoption metrics.

## What is synthetic

Everything. Market labels are neutral codes, positions are invented schematic coordinates, and demand values are invented round numbers. Rates, speeds, lead times, the distributor ("Kestrel Regional Distribution") and the warehouse sites are all fictional. The Poland outline is a simplified schematic, not a survey border. Costs are in illustrative currency units (c.u.), not a real currency.

## Formulas and assumptions

- **Centre of gravity:** `x* = Σ(w·x) ÷ Σw`, `y* = Σ(w·y) ÷ Σw`, where `w` = annual demand (or 1 with equal weights).
- **Distance:** `√((x₁ − x₂)² + (y₁ − y₂)²)` on schematic km (straight-line).
- **Safety stock:** `d = annual demand ÷ working days`, `σd = d × CV`, `SS = z × √(L × σd² + d² × σL²)`, `ROP = d × L + SS`. `z` is the inverse standard normal of the service level (95% → 1.6449, 99% → 2.3263).
- **Pooling (central warehouse):** `σd pooled = √(Σ regional σd²)`, assuming independent regional demand.
- **Route time:** `drive = km ÷ speed × 60`; elapsed time on arrival = Σ drive + service time at earlier stops.
- **Nearest-neighbour order:** always visit the closest unvisited stop next (a construction heuristic, not an optimum).
- **Fleet cost (monthly):** `monthly km = Σ route km × runs`; `fuel = km × L/100 km ÷ 100 × price`; `maintenance = km × rate`; `tyres = km × rate`; `lease, insurance = vehicles × monthly rate`; `inspection = vehicles × annual rate ÷ 12`.

The model also assumes:
- One service level, CV, lead time and lead-time variability for every region.
- Unlimited warehouse capacity.
- One dedicated vehicle per route with stops, with every route running the same number of times a month.
- A flat speed and service time, with no time windows or traffic.
- No driver wages, tolls, depreciation or overheads.

## How to run

```sh
bun install    # or npm install
bun run dev    # or npm run dev
bun run test   # model tests (vitest)
```

Then open the local URL the dev server prints.

## Stack

TanStack Start (React 19, TypeScript, Vite), Tailwind CSS v4, shadcn/ui primitives (Radix Tabs) and lucide-react icons. All calculations run in the browser; there is no backend and no external data.

## Project structure

```text
src/
  lib/planner/
    data.ts                 Synthetic regions, markets, outline, defaults, presets
    model.ts                Every calculation as pure functions
    content.ts              Warehouse options, framework mapping (qualitative copy)
  components/planner/
    Planner.tsx             Page layout and the single shared studio state
    Studio.tsx              Presets, live scorecard and module tabs
    NetworkModule.tsx       1. Network & zoning
    InventoryModule.tsx     2. Inventory
    DistributionModule.tsx  3. Distribution
    FleetModule.tsx         4. Fleet cost
    WarehouseModule.tsx     5. Warehouse & packaging
    OrderFlowModule.tsx     6. IT & order flow
    KpiModule.tsx           7. KPI & scenarios
    SchematicMap.tsx        Schematic SVG map
    ModelPulse.tsx          Illustrative looping route animation in the header
    Intro.tsx               Notice bar, header, 30-second overview, coursework context
    Method.tsx              Formulas, limitations, about
  routes/index.tsx          Single page route (?module= search param)
  test/planner-model.test.ts
```

## Limitations

- All inputs are synthetic; results say nothing about any real network, market or company.
- Geography is schematic. Distances are straight-line estimates, not road distances, and elapsed times are illustrations, not travel-time estimates.
- Centre of gravity and nearest-neighbour ordering are educational heuristics, not facility-location or vehicle-routing optimisers.
- Fleet cost is a simplified monthly proxy with invented rates; it does not recreate the original cost calculation.
- The safety-stock model is a single textbook form, with independent regional demand assumed when pooling.
- The warehouse and order-flow modules are qualitative and conceptual; they model no capacity, throughput, stock on hand or real systems.

## What this prototype demonstrates

These notes describe what the current prototype visibly does. They are not personal experiences or conclusions from the original coursework.

- **Planning assumptions are explicit.** Every input (demand, service level, working days, demand variability, lead times, route stops and fleet cost rates) is an editable, labelled synthetic value, and the formulas behind each result are shown in the app and listed above.
- **Service level and lead-time variation stay visible in safety stock.** The Inventory module shows the z value, demand variability and both average lead time and lead-time variability as separate terms, so changing any one of them visibly changes the regional safety-stock results.
- **Heuristic location estimates are distinguished from optimisation.** Centre-of-gravity sites and nearest-neighbour route ordering are labelled as educational heuristics, and distances as straight-line estimates, not as facility-location or vehicle-routing optimisation.
- **One shared synthetic scenario drives consistent views.** A single scenario state feeds every module and the KPI scorecard, so a demand edit, route change or preset updates the related figures everywhere at once.

The 2026 rebuild was made independently by Harsh Patil with Lovable and AI assistance, informed by SRH Hamburg coursework themes.

## License

MIT License © 2026 Harsh Patil. The licence covers this independent rebuild only, not any course content. See [LICENSE](./LICENSE).
