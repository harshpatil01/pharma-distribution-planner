/**
 * Qualitative, textbook-style content for the warehouse and order-flow modules
 * and the coursework-framework mapping. Written for this rebuild; nothing here
 * describes a real facility, system or the original coursework submission.
 */

export type StageId = "receiving" | "inspection" | "storage" | "picking" | "packing" | "dispatch";

export interface StageOption {
  id: string;
  label: string;
  summary: string;
  strengths: string;
  tradeOffs: string;
}

export interface Stage {
  id: StageId;
  label: string;
  question: string;
  options: StageOption[];
}

export const STAGES: Stage[] = [
  {
    id: "receiving",
    label: "Receiving",
    question: "How do inbound deliveries arrive at the dock?",
    options: [
      {
        id: "appointments",
        label: "Scheduled dock appointments",
        summary: "Suppliers book time slots; the team plans labour around them.",
        strengths: "Even workload and predictable dock use.",
        tradeOffs: "Needs booking discipline; late arrivals disrupt the plan.",
      },
      {
        id: "open",
        label: "First-come unloading",
        summary: "Vehicles are unloaded in arrival order.",
        strengths: "Simple, with no booking system to run.",
        tradeOffs: "Queues and idle time swing with arrival patterns.",
      },
      {
        id: "crossdock",
        label: "Cross-dock flow-through",
        summary: "Some inbound goods go straight to outbound staging.",
        strengths: "Less storage and handling for fast-moving items.",
        tradeOffs: "Inbound and outbound timing must line up closely.",
      },
    ],
  },
  {
    id: "inspection",
    label: "Inspection",
    question: "How thoroughly are goods checked on arrival?",
    options: [
      {
        id: "full",
        label: "Full count and check",
        summary: "Every line is counted and checked against the order.",
        strengths: "Issues are caught before stock becomes available.",
        tradeOffs: "Slowest path to availability; most labour.",
      },
      {
        id: "sample",
        label: "Sample-based check",
        summary: "A defined share of lines is checked; the rest is accepted.",
        strengths: "Faster, with a measured level of control.",
        tradeOffs: "Some discrepancies surface later, at picking.",
      },
      {
        id: "exception",
        label: "Exception-only check",
        summary: "Only flagged or damaged deliveries are inspected.",
        strengths: "Quickest availability for trusted suppliers.",
        tradeOffs: "Relies heavily on supplier data and trust.",
      },
    ],
  },
  {
    id: "storage",
    label: "Put-away & storage",
    question: "How are storage locations assigned?",
    options: [
      {
        id: "fixed",
        label: "Fixed locations",
        summary: "Each item always lives in the same slot.",
        strengths: "Easy to learn and find without a system.",
        tradeOffs: "Empty reserved slots waste space.",
      },
      {
        id: "random",
        label: "Dynamic slotting",
        summary: "Goods go to any free slot; a system records where.",
        strengths: "Good space use as volumes change.",
        tradeOffs: "Depends on accurate location records.",
      },
      {
        id: "abc",
        label: "Velocity-based zones",
        summary: "Fast movers sit closest to packing; slow movers further back.",
        strengths: "Shorter walking for most picks.",
        tradeOffs: "Needs periodic re-slotting as demand shifts.",
      },
    ],
  },
  {
    id: "picking",
    label: "Picking",
    question: "How are customer orders collected from storage?",
    options: [
      {
        id: "discrete",
        label: "Discrete order picking",
        summary: "One picker completes one order at a time.",
        strengths: "Simple, with clear responsibility per order.",
        tradeOffs: "Most travel per item picked.",
      },
      {
        id: "batch",
        label: "Batch picking",
        summary: "Several orders are picked together, then split.",
        strengths: "Less travel when orders share items.",
        tradeOffs: "Adds a sorting step and room for mix-ups.",
      },
      {
        id: "zone",
        label: "Zone picking",
        summary: "Each picker covers one zone; orders pass between zones.",
        strengths: "Pickers know their area well.",
        tradeOffs: "Hand-offs need balancing so no zone backs up.",
      },
    ],
  },
  {
    id: "packing",
    label: "Packing",
    question: "What do orders ship in?",
    options: [
      {
        id: "standard",
        label: "Standard carton sizes",
        summary: "A small set of carton sizes covers all orders.",
        strengths: "Simple stock of packaging; fast packing.",
        tradeOffs: "More void fill and wasted vehicle space.",
      },
      {
        id: "right",
        label: "Right-sized cartons",
        summary: "Carton size is chosen to fit each order.",
        strengths: "Less void fill; denser vehicle loads.",
        tradeOffs: "More packaging types to stock and choose from.",
      },
      {
        id: "totes",
        label: "Reusable totes",
        summary: "Orders travel in returnable crates.",
        strengths: "Less single-use packaging.",
        tradeOffs: "Totes must be collected, cleaned and tracked.",
      },
    ],
  },
  {
    id: "dispatch",
    label: "Dispatch",
    question: "How are packed orders staged for vehicles?",
    options: [
      {
        id: "sequenced",
        label: "Route-sequenced staging",
        summary: "Orders are staged in reverse stop order, so the first stop loads last.",
        strengths: "Faster unloading at each stop.",
        tradeOffs: "Route order must be known before loading.",
      },
      {
        id: "single",
        label: "Single dispatch wave",
        summary: "All vehicles load and leave in one window.",
        strengths: "Simple to plan and supervise.",
        tradeOffs: "Peak workload and dock congestion in that window.",
      },
      {
        id: "waves",
        label: "Multiple dispatch waves",
        summary: "Vehicles leave in several timed waves.",
        strengths: "Smoother workload across the shift.",
        tradeOffs: "Later order cut-offs are harder to manage.",
      },
    ],
  },
];

export type WarehouseChoices = Record<StageId, string>;

export const DEFAULT_WAREHOUSE: WarehouseChoices = {
  receiving: "appointments",
  inspection: "sample",
  storage: "abc",
  picking: "batch",
  packing: "standard",
  dispatch: "sequenced",
};

export function optionFor(choices: WarehouseChoices, stage: StageId): StageOption | undefined {
  const s = STAGES.find((x) => x.id === stage);
  return s?.options.find((o) => o.id === choices[stage]) ?? s?.options[0];
}

/** Course framework themes, phrased as themes; not claims about the final submission. */
export const FRAMEWORK: { theme: string; prototype: string; module: string | null }[] = [
  { theme: "Company and strategy context", prototype: "A fictional distributor and a summarised project question.", module: null },
  { theme: "Zoning concept", prototype: "Four synthetic planning regions on a schematic map.", module: "network" },
  { theme: "Regional warehouse definition", prototype: "Demand-weighted centre-of-gravity sites, or one central site.", module: "network" },
  { theme: "Inventory planning", prototype: "Textbook safety stock and reorder point per region.", module: "inventory" },
  { theme: "Distribution planning", prototype: "Editable stop sequences with straight-line legs and elapsed time, plus a linked fleet-cost module.", module: "distribution" },
  { theme: "Warehousing and packaging", prototype: "Qualitative process options and trade-offs.", module: "warehouse" },
  { theme: "IT and ordering systems", prototype: "A conceptual order-to-dispatch mock-up.", module: "orders" },
  { theme: "KPIs", prototype: "A live scorecard of synthetic quantities and scenario comparison.", module: "kpi" },
  { theme: "Summary and literature", prototype: "Formulas, assumptions and limitations; no literature is reproduced.", module: null },
];
