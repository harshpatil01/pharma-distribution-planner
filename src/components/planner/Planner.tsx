import { useMemo, useState } from "react";
import {
  DEFAULT_DEMAND,
  DEFAULT_PARAMS,
  HUBS,
  PRESETS,
  runModel,
  type Params,
  type Scenario,
} from "@/lib/planner/model";
import { CityTable } from "./CityTable";
import { Controls } from "./Controls";
import { About, Limitations, Method } from "./Method";
import { HubSummary, HubTable, KpiStrip } from "./Results";
import { SchematicMap } from "./SchematicMap";
import { Intro, NoticeBar, ScenarioSection } from "./Intro";

const initial = (): Scenario => ({ params: { ...DEFAULT_PARAMS }, demand: { ...DEFAULT_DEMAND } });

export function Planner() {
  const [scenario, setScenario] = useState<Scenario>(initial);
  const [presetId, setPresetId] = useState<string | null>("baseline");
  const { params, demand } = scenario;
  const result = useMemo(() => runModel(params, demand), [params, demand]);

  const update = (patch: Partial<Params>) => {
    setScenario((s) => ({ ...s, params: { ...s.params, ...patch } }));
    setPresetId(null);
  };

  const toggleHub = (id: string) => {
    setScenario((s) => {
      const on = s.params.activeHubs.includes(id);
      if (on && s.params.activeHubs.length === 1) return s;
      const next = on
        ? s.params.activeHubs.filter((h) => h !== id)
        : HUBS.map((h) => h.id).filter((h) => h === id || s.params.activeHubs.includes(h));
      return { ...s, params: { ...s.params, activeHubs: next } };
    });
    setPresetId(null);
  };

  const applyPreset = (id: string) => {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    setScenario(p.build());
    setPresetId(id);
  };

  return (
    <div className="min-h-screen bg-background">
      <NoticeBar />
      <Intro />
      <main>
        <ScenarioSection />

        <section
          id="model"
          aria-labelledby="model-heading"
          className="scroll-mt-16 border-t border-border bg-secondary/40"
        >
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
            <h2 id="model-heading" className="text-3xl font-medium">
              Interactive model
            </h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              Switch hubs on and off, choose a preset or change any assumption. Allocation, distance,
              safety stock and the cost proxy recalculate instantly.
            </p>

            <div className="mt-8 grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
              <Controls
                params={params}
                presetId={presetId}
                onPreset={applyPreset}
                onReset={() => applyPreset("baseline")}
                onToggleHub={toggleHub}
                onChange={update}
              />
              <div className="min-w-0 space-y-6">
                <div aria-live="polite" aria-atomic="true">
                  <KpiStrip params={params} result={result} />
                </div>
                <div className="grid gap-6 rounded-lg border border-border bg-card p-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                  <SchematicMap
                    params={params}
                    demand={demand}
                    result={result}
                    onToggleHub={toggleHub}
                  />
                  <HubSummary result={result} />
                </div>
              </div>
            </div>

            <div className="mt-12">
              <h3 className="text-2xl font-medium">Hub assignments</h3>
              <p className="mt-1 mb-4 text-sm text-muted-foreground">
                Per-hub totals for the current scenario. All values are illustrative.
              </p>
              <HubTable result={result} />
            </div>

            <div className="mt-12">
              <h3 className="text-2xl font-medium">City demand and allocation</h3>
              <p className="mt-1 mb-4 max-w-2xl text-sm text-muted-foreground">
                Edit the synthetic annual demand for any city. Values are invented round numbers for
                demonstration only.
              </p>
              <CityTable
                demand={demand}
                result={result}
                onDemand={(cityId, value) => {
                  setScenario((s) => ({ ...s, demand: { ...s.demand, [cityId]: value } }));
                  setPresetId(null);
                }}
              />
            </div>
          </div>
        </section>

        <Method params={params} result={result} />
        <Limitations />
      </main>
      <About />
    </div>
  );
}
