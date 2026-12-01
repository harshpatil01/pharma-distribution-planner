# Poland Regional Distribution Planner

A simplified, interactive learning prototype that assigns synthetic city demand to regional warehouse hubs and shows how distance, safety stock and an illustrative cost proxy respond to each assumption.

> **Synthetic data notice.** Every quantity, demand figure, cost, lead time and result in this demo is synthetic and illustrative. The distributor is fictional and the map is schematic. This is a learning prototype, not a real recommendation, deployment, compliance tool or representation of any company.

**Live demo:** _link to be added once published_

## Context

- **Origin:** university coursework at SRH Hamburg, May–June 2024, completed in a coursework context. At a high level, the coursework covered:
  - demand and inventory schedules for four regions
  - delivery sequences, with lead-time calculations
  - vehicle operating costs, grouped by cost category
  - safety-stock calculations
- **Rebuilt as an interactive demo in 2026:** this repository is an independent, simplified learning prototype by Harsh Patil, created with Lovable and AI assistance and informed by the themes of that project. It uses a nearest-selected-hub heuristic and an illustrative cost proxy. It does **not** recreate the original route plans, delivery sequences or detailed vehicle-cost calculation.
- **What it is not:** it is not employment or professional supply-chain planning experience, and it makes no claim of business impact. No original workbook, course slides, class exercises, course case, route sequences, city values, workbook formulas, calculated results or real route or cost figures are included or reproduced.
- **Title:** "Poland Regional Distribution Planner" is a descriptive name for this rebuild, not the formal coursework title. The formal assignment brief is not reproduced.

**Project question (my own summary, not a quotation from the assignment):** How can a regional distributor assign city demand to warehouse hubs while balancing delivery distance, illustrative operating cost, lead time and safety stock?

## Features

- Side-by-side summary of what the 2024 coursework covered and what this simplified rebuild does
- Persistent on-screen notice that all data is synthetic and the map is schematic
- Schematic SVG map of Poland with 12 customer cities and 4 candidate hubs (no map tiles or external APIs)
- Editable synthetic annual demand for every city
- Controls for candidate hubs, service level (90 / 95 / 98%), demand variability (CV), lead time, facility-cost proxy and transport-cost proxy
- Instant nearest-hub allocation by straight-line distance, with distance, safety stock and cost proxy per hub
- Hub summary table, city allocation table, demand-share bars and cost-composition bar
- Four scenario presets and a reset
- Formulas panel with a live worked example, stated assumptions and limitations

## Skills shown

Spreadsheet-style data handling, supply-chain network reasoning (allocation, distance, safety stock trade-offs) and scenario analysis with transparent formulas.

## Stack

TanStack Start (React 19, TypeScript, Vite), Tailwind CSS v4, shadcn/ui primitives, lucide-react icons. All calculations run in the browser; there is no backend or external data.

## Synthetic data

City names are real Polish cities used only as labels. Positions come from rounded, approximate coordinates on a simplified planar projection, so distances are rough straight-line estimates. Demand values are invented round numbers. Hubs, rates and the distributor ("Kestrel Regional Distribution") are fictional. City labels and values were chosen independently for this demo, not taken from the coursework materials. Costs are in illustrative currency units (c.u.), not a real currency.

## Approach and formulas

1. **Allocation (nearest-selected-hub heuristic).** Each city is assigned to the nearest selected hub by straight-line distance on the schematic projection: `distance = √((x_city − x_hub)² + (y_city − y_hub)²)`. Ties go to the hub listed first. This is not road routing.
2. **Safety stock per hub.**
   - `daily demand = annual hub demand ÷ 250 working days`
   - `daily σ = daily demand × CV`
   - `safety stock = z × daily σ × √(lead time in days)`
   - z values: 90% → 1.2816, 95% → 1.6449, 98% → 2.0537
3. **Illustrative cost proxy** (not the original vehicle-cost calculation).
   - `transport proxy = Σ (city demand × distance × rate)`
   - `facility proxy = facility cost × number of selected hubs`
   - `total proxy = transport proxy + facility proxy`

Every cost is an illustrative arithmetic proxy, not a forecast or an actual project outcome.

## How to run

```sh
bun install    # or npm install
bun run dev    # or npm run dev
```

Then open the local URL the dev server prints.

## Project structure

```text
src/
  lib/planner/model.ts        Synthetic data, presets and all calculations
  components/planner/
    Planner.tsx               Page state and layout
    Intro.tsx                 Notice bar, header, scenario, question summary, coursework vs rebuild
    Controls.tsx              Presets, hub switches and assumption controls
    SchematicMap.tsx          SVG schematic map
    Results.tsx               KPI strip, demand and cost bars, hub table
    CityTable.tsx             Editable city demand and allocation table
    Method.tsx                Formulas, assumptions, limitations, about
  routes/index.tsx            Single page route
```

## Limitations

- All inputs are synthetic; results say nothing about any real network or company.
- Distances are straight-line estimates on a schematic map, not road distances or travel times.
- Nearest-selected-hub assignment is a heuristic, not a facility-location optimisation, and it does not plan delivery sequences or routes.
- Costs are a single illustrative proxy; vehicle operating costs are not broken down by category.
- No capacity, delivery frequency, fleet, product mix or regulatory constraints.
- Single textbook safety-stock formula with fixed lead time; lead-time variability and demand pooling effects are not modelled separately.

## What I learned

- Turning a spreadsheet-style model into explicit, testable functions makes every assumption visible.
- Small changes in service level and lead time move safety stock noticeably, while hub count trades transport distance against fixed facility cost.
- Clear labelling of synthetic data and limitations matters as much as the model when presenting analysis to others.

## License

MIT License © 2026 Harsh Patil. The licence covers this independent rebuild only, not any course content. See [LICENSE](./LICENSE).
