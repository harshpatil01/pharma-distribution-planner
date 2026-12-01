import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Workflow } from "lucide-react";
import { cn } from "@/lib/utils";
import { NODES } from "@/lib/planner/data";
import { optionFor } from "@/lib/planner/content";
import { fmt } from "@/lib/planner/model";
import { NumberField } from "./NumberField";
import { ModuleHeader, Note, Panel } from "./ui";
import type { ModuleProps } from "./studio-types";

interface Step {
  title: string;
  lane: string;
  body: string;
  link?: { label: string; module: "network" | "inventory" | "distribution" | "warehouse" };
}

const btn =
  "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-40";

export function OrderFlowModule({ state, result, actions }: ModuleProps) {
  const [marketId, setMarketId] = useState("E3");
  const [qty, setQty] = useState(120);
  const [step, setStep] = useState(0);

  const node = NODES.find((n) => n.id === marketId) ?? NODES[0]!;
  const region = result.regions.find((r) => r.region.id === node.region)!;
  const consolidated = state.params.hubMode === "consolidated";
  const inv = result.inventory;
  const ss = consolidated ? inv.pooledSafetyStock : region.safetyStock;
  const rop = consolidated ? inv.pooledDaily * state.params.leadTimeDays + ss : region.reorderPoint;
  const route = result.routes.find((r) => r.stops.some((s) => s.id === node.id));
  const stopIdx = route ? route.stops.findIndex((s) => s.id === node.id) : -1;
  const arrive = route && stopIdx >= 0 ? route.legs[stopIdx]?.arriveMin : undefined;
  const pick = optionFor(state.warehouse, "picking");
  const store = optionFor(state.warehouse, "storage");
  const pack = optionFor(state.warehouse, "packing");
  const disp = optionFor(state.warehouse, "dispatch");

  const steps: Step[] = [
    {
      title: "Order captured",
      lane: "Ordering portal (mock)",
      body: `A mock order for ${fmt.int(qty)} units arrives from ${node.label}. Nothing is sent, stored or connected to any system.`,
    },
    {
      title: "Order validated and allocated",
      lane: "Order management (mock)",
      body: `The market and quantity pass basic checks. ${node.label} is in the ${region.region.name}, so the order is allocated to ${region.siteLabel}.`,
      link: { label: "See the network", module: "network" },
    },
    {
      title: "Availability check",
      lane: "Order management (mock)",
      body: `Stock on hand is not modelled. This is where a check would sit; for context, ${region.siteLabel} reorders at about ${fmt.int(rop)} units, including ${fmt.int(ss)} units of safety stock.`,
      link: { label: "See inventory", module: "inventory" },
    },
    {
      title: "Pick list released",
      lane: "Warehouse management (mock)",
      body: `A pick list is released using ${pick?.label.toLowerCase() ?? "the chosen method"}, from storage organised by ${store?.label.toLowerCase() ?? "the chosen layout"}.`,
      link: { label: "Change warehouse options", module: "warehouse" },
    },
    {
      title: "Packed",
      lane: "Warehouse management (mock)",
      body: `The order is packed in ${pack?.label.toLowerCase() ?? "the chosen packaging"}. ${pack?.tradeOffs ?? ""}`,
      link: { label: "Change warehouse options", module: "warehouse" },
    },
    {
      title: "Route assigned",
      lane: "Transport planning (mock)",
      body:
        route && stopIdx >= 0
          ? `${node.label} is stop ${stopIdx + 1} of ${route.stops.length} on the ${route.region.name} route from ${route.depotLabel}. Illustrative elapsed time on arrival: ${fmt.duration(arrive ?? 0)} (straight-line).`
          : `${node.label} is not on any route right now, so the mock planner could not assign it. Add it to a route in Distribution.`,
      link: { label: "See the route", module: "distribution" },
    },
    {
      title: "Dispatched",
      lane: "Transport planning (mock)",
      body: `Orders are staged by ${disp?.label.toLowerCase() ?? "the chosen method"} and leave with the route vehicle. Delivery confirmation would be recorded here; it is not modelled.`,
    },
  ];
  const current = steps[step] ?? steps[0]!;
  const last = steps.length - 1;

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Workflow}
        title="IT & order flow"
        tag="Conceptual mock-up"
        tryThis="Pick a market, step through to Route assigned, then remove that market from its route in Distribution and come back."
      >
        A conceptual order-to-dispatch walk-through that reads live values from the other modules.
        It is a mock-up, not a connected WMS or ERP, and not a deployed workflow.
      </ModuleHeader>

      <Panel title="Mock order (synthetic)">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
          <div className="min-w-0">
            <label htmlFor="order-market" className="mb-1.5 block text-sm font-medium">Ordering market</label>
            <select
              id="order-market"
              value={marketId}
              onChange={(e) => {
                setMarketId(e.target.value);
                setStep(0);
              }}
              className="w-full rounded-md border border-input bg-card px-3 py-1.5 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
            >
              {NODES.map((n) => (
                <option key={n.id} value={n.id}>{n.label}</option>
              ))}
            </select>
          </div>
          <NumberField label="Quantity" value={qty} min={1} max={100000} step={10} suffix="units" onChange={setQty} />
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <ol className="space-y-1.5" aria-label="Order flow steps">
          {steps.map((s, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <li key={s.title}>
                <button
                  type="button"
                  aria-current={active ? "step" : undefined}
                  onClick={() => setStep(i)}
                  className={cn(
                    "grid w-full grid-cols-[1.75rem_minmax(0,1fr)] items-center gap-3 rounded-md border px-3 py-2 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
                    active ? "border-primary bg-accent" : "border-border bg-card hover:bg-muted",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-7 items-center justify-center rounded-full border text-xs font-semibold",
                      done ? "border-primary bg-primary text-primary-foreground" : active ? "border-primary text-primary" : "border-border text-muted-foreground",
                    )}
                  >
                    {done ? <Check className="size-3.5" /> : i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{s.title}</span>
                    <span className="block text-xs text-muted-foreground">{s.lane}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="min-w-0 space-y-4">
          <section aria-live="polite" aria-labelledby="order-step-title" className="rounded-lg border border-primary/40 bg-card p-5">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Step {step + 1} of {steps.length} · {current.lane}
            </p>
            <h4 id="order-step-title" className="mt-2 font-serif text-2xl">{current.title}</h4>
            <p className="mt-3 text-sm leading-relaxed">{current.body}</p>
            {current.link ? (
              <button
                type="button"
                onClick={() => actions.goTo(current.link!.module)}
                className="mt-3 text-sm font-medium text-primary underline underline-offset-4 hover:no-underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
              >
                {current.link.label}
              </button>
            ) : null}
          </section>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={cn(btn, "border-border bg-card hover:bg-muted")} disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
              <ArrowLeft aria-hidden="true" className="size-4" /> Back
            </button>
            <button type="button" className={cn(btn, "border-primary bg-primary text-primary-foreground hover:bg-primary/90")} disabled={step === last} onClick={() => setStep((s) => Math.min(last, s + 1))}>
              Next step <ArrowRight aria-hidden="true" className="size-4" />
            </button>
            <button type="button" className={cn(btn, "border-border bg-card hover:bg-muted")} onClick={() => setStep(0)}>
              <RotateCcw aria-hidden="true" className="size-4" /> Restart
            </button>
          </div>
          <Note>
            System names are generic roles (ordering portal, order management, warehouse
            management, transport planning), not products. No data leaves your browser.
          </Note>
        </div>
      </div>
    </div>
  );
}
