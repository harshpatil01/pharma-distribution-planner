import type { Dispatch, ReactNode, SetStateAction } from "react";
import { Boxes, Gauge, MapPinned, RotateCcw, Route as RouteIcon, Truck, Warehouse, Workflow, type LucideIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { PRESETS } from "@/lib/planner/data";
import { fmt, initialState, type StudioResult, type StudioState } from "@/lib/planner/model";
import { DistributionModule } from "./DistributionModule";
import { FleetModule } from "./FleetModule";
import { InventoryModule } from "./InventoryModule";
import { KpiModule } from "./KpiModule";
import { NetworkModule } from "./NetworkModule";
import { OrderFlowModule } from "./OrderFlowModule";
import { WarehouseModule } from "./WarehouseModule";
import { ScenarioSaveControls } from "./ScenarioCompare";
import { isModuleId, type ModuleId, type ModuleProps, type SavedScenarios, type StudioActions } from "./studio-types";

const TABS: { id: ModuleId; label: string; icon: LucideIcon; Component: (p: ModuleProps) => ReactNode }[] = [
  { id: "network", label: "Network & zoning", icon: MapPinned, Component: NetworkModule },
  { id: "inventory", label: "Inventory", icon: Boxes, Component: InventoryModule },
  { id: "distribution", label: "Distribution", icon: RouteIcon, Component: DistributionModule },
  { id: "fleet", label: "Fleet cost", icon: Truck, Component: FleetModule },
  { id: "warehouse", label: "Warehouse & packaging", icon: Warehouse, Component: WarehouseModule },
  { id: "orders", label: "IT & order flow", icon: Workflow, Component: OrderFlowModule },
  { id: "kpi", label: "KPI & scenarios", icon: Gauge, Component: KpiModule },
];

interface StudioProps {
  module: ModuleId;
  onModuleChange: (m: ModuleId) => void;
  state: StudioState;
  setState: Dispatch<SetStateAction<StudioState>>;
  result: StudioResult;
  scenarios: SavedScenarios;
  setScenarios: Dispatch<SetStateAction<SavedScenarios>>;
}

export function Studio({ module, onModuleChange, state, setState, result, scenarios, setScenarios }: StudioProps) {
  const activePreset = PRESETS.find((p) => p.id === state.presetId);

  const actions: StudioActions = {
    setParams: (patch) => setState((s) => ({ ...s, params: { ...s.params, ...patch }, presetId: null })),
    setDemand: (id, value) => setState((s) => ({ ...s, demand: { ...s.demand, [id]: value } })),
    setWeightMode: (weightMode) => setState((s) => ({ ...s, weightMode })),
    setRoute: (region, ids) => setState((s) => ({ ...s, routes: { ...s.routes, [region]: ids } })),
    setWarehouse: (stage, option) => setState((s) => ({ ...s, warehouse: { ...s.warehouse, [stage]: option } })),
    applyPreset: (id) => {
      const p = PRESETS.find((x) => x.id === id);
      if (p) setState((s) => ({ ...s, params: { ...p.params }, presetId: p.id }));
    },
    goTo: (m) => {
      onModuleChange(m);
      document.getElementById("studio-tabs")?.scrollIntoView({ block: "start" });
    },
    saveScenario: (slot) =>
      setScenarios((all) => ({ ...all, [slot]: { name: activePreset?.label ?? "Custom settings", state } })),
    restoreScenario: (slot) => {
      const saved = scenarios[slot];
      if (saved) setState(saved.state);
    },
    clearScenarios: () => setScenarios({}),
  };

  const strip = [
    { label: "Synthetic demand", value: `${fmt.int(result.kpi.annualDemand)}`, unit: "units/yr" },
    { label: "Warehouses", value: String(result.kpi.warehouses), unit: state.params.hubMode === "consolidated" ? "central" : "regional" },
    { label: "Safety stock", value: fmt.int(result.kpi.safetyStock), unit: `units at ${fmt.dp1(state.params.serviceLevel)}%` },
    { label: "Route distance", value: fmt.int(result.kpi.cycleKm), unit: "km per run" },
    { label: "Monthly fleet cost", value: fmt.int(result.kpi.monthlyFleetCost), unit: "c.u." },
  ];

  return (
    <section id="studio" aria-labelledby="studio-heading" className="scroll-mt-16 border-t border-border bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 id="studio-heading" className="text-3xl font-medium">Planning studio</h2>
            <p className="mt-2 text-muted-foreground">
              Seven linked modules share one synthetic model. Change demand, a route or a cost
              assumption in any module and the others, and the scorecard below, update with it.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setState(initialState())}
            className="inline-flex items-center gap-1.5 rounded-md border border-input bg-card px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
          >
            <RotateCcw aria-hidden="true" className="size-4" /> Reset everything
          </button>
        </div>

        <div className="mt-6 rounded-lg border border-border bg-card p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 id="preset-label" className="font-sans text-sm font-semibold">Scenario presets</h3>
            <p className="text-xs text-muted-foreground" aria-live="polite">
              {activePreset ? `Active: ${activePreset.label}. ${activePreset.description}` : "Custom scenario: an assumption was edited after the last preset."}
            </p>
          </div>
          <div role="group" aria-labelledby="preset-label" className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {PRESETS.map((p) => {
              const active = state.presetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => actions.applyPreset(p.id)}
                  className={cn(
                    "rounded-md border px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
                    active ? "border-primary bg-accent" : "border-border hover:border-primary/50 hover:bg-muted",
                  )}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Presets set assumptions only. Your demand edits, routes and warehouse choices are kept.
          </p>

          <div className="mt-4 border-t border-border pt-4">
            <ScenarioSaveControls
              scenarios={scenarios}
              actions={actions}
              onCompare={module === "kpi" ? undefined : () => actions.goTo("kpi")}
            />
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-4 sm:grid-cols-3 lg:grid-cols-5" aria-label="Live scorecard" aria-live="polite">
            {strip.map((s) => (
              <div key={s.label} className="min-w-0">
                <dt className="text-xs text-muted-foreground">{s.label}</dt>
                <dd className="tabular font-mono text-lg font-medium">{s.value}</dd>
                <dd className="text-xs text-muted-foreground">{s.unit}</dd>
              </div>
            ))}
          </dl>
        </div>

        <Tabs
          value={module}
          onValueChange={(v) => {
            if (isModuleId(v)) onModuleChange(v);
          }}
          className="mt-8"
        >
          <div id="studio-tabs" className="scroll-mt-20">
            <TabsList aria-label="Planning modules" className="flex h-auto w-full justify-start gap-1 overflow-x-auto rounded-lg border border-border bg-card p-1">
              {TABS.map((t) => (
                <TabsTrigger
                  key={t.id}
                  value={t.id}
                  className="shrink-0 gap-2 px-3 py-2 text-muted-foreground hover:text-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
                >
                  <t.icon aria-hidden="true" className="size-4" strokeWidth={1.75} />
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
            <p className="mt-1.5 text-xs text-muted-foreground sm:hidden">Swipe the module bar sideways for all seven modules.</p>
          </div>
          {TABS.map((t) => (
            <TabsContent key={t.id} value={t.id} className="mt-6">
              <t.Component state={state} result={result} actions={actions} scenarios={scenarios} />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}
