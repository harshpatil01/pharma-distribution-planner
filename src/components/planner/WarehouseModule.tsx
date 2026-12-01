import { useState } from "react";
import { ChevronRight, Warehouse } from "lucide-react";
import { cn } from "@/lib/utils";
import { DEFAULT_WAREHOUSE, STAGES, optionFor, type StageId } from "@/lib/planner/content";
import { ModuleHeader, Note, Panel } from "./ui";
import type { ModuleProps } from "./studio-types";

export function WarehouseModule({ state, actions }: ModuleProps) {
  const [stageId, setStageId] = useState<StageId>("receiving");
  const stage = STAGES.find((s) => s.id === stageId) ?? STAGES[0]!;
  const changed = STAGES.filter((s) => state.warehouse[s.id] !== DEFAULT_WAREHOUSE[s.id]).length;

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Warehouse}
        title="Warehouse & packaging"
        tag="Conceptual"
        tryThis="Open Picking and switch to zone picking, then see the choice carried into the IT & order flow mock-up."
      >
        A process-flow explorer from receiving to dispatch. Each stage offers common textbook
        options with their trade-offs. It is qualitative: no throughput figures and no claims
        about any actual facility design.
      </ModuleHeader>

      <nav aria-label="Warehouse process stages">
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {STAGES.map((s, i) => {
            const active = s.id === stageId;
            return (
              <li key={s.id} className="relative min-w-0">
                <button
                  type="button"
                  aria-current={active ? "step" : undefined}
                  onClick={() => setStageId(s.id)}
                  className={cn(
                    "flex h-full w-full flex-col items-start rounded-md border px-3 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
                    active ? "border-primary bg-accent" : "border-border bg-card hover:border-primary/50 hover:bg-muted",
                  )}
                >
                  <span className="tabular font-mono text-[11px] text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-sm font-semibold">{s.label}</span>
                  <span className="mt-0.5 text-xs text-muted-foreground">{optionFor(state.warehouse, s.id)?.label}</span>
                </button>
                {i < STAGES.length - 1 ? (
                  <ChevronRight aria-hidden="true" className="absolute top-1/2 -right-2.5 z-10 hidden size-4 -translate-y-1/2 text-muted-foreground lg:block" />
                ) : null}
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel>
          <fieldset>
            <legend className="text-lg font-medium">
              {stage.label}: <span className="text-muted-foreground">{stage.question}</span>
            </legend>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {stage.options.map((o) => {
                const checked = state.warehouse[stage.id] === o.id;
                return (
                  <label
                    key={o.id}
                    className={cn(
                      "flex cursor-pointer flex-col rounded-md border p-3 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
                      checked ? "border-primary bg-accent/60" : "border-border hover:bg-muted",
                    )}
                  >
                    <span className="flex items-start gap-2">
                      <input
                        type="radio"
                        name={`stage-${stage.id}`}
                        value={o.id}
                        checked={checked}
                        onChange={() => actions.setWarehouse(stage.id, o.id)}
                        className="mt-1 accent-primary"
                      />
                      <span className="text-sm font-semibold">{o.label}</span>
                    </span>
                    <span className="mt-2 text-sm text-muted-foreground">{o.summary}</span>
                    <span className="mt-3 text-xs"><span className="font-semibold">Strength: </span>{o.strengths}</span>
                    <span className="mt-1 text-xs"><span className="font-semibold">Trade-off: </span>{o.tradeOffs}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </Panel>

        <Panel title="Your configured flow" aside={<Note>{changed} of 6 changed from the starting set-up</Note>}>
          <ol className="space-y-2 text-sm" aria-live="polite">
            {STAGES.map((s, i) => (
              <li key={s.id} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-2">
                <span className="tabular font-mono text-xs text-muted-foreground">{i + 1}</span>
                <span className="min-w-0">
                  <span className="font-medium">{s.label}</span>
                  <span className="block text-xs text-muted-foreground">{optionFor(state.warehouse, s.id)?.label}</span>
                </span>
              </li>
            ))}
          </ol>
          <Note className="mt-4">
            Trade-offs are general textbook observations, not measured results. Real choices also
            depend on product type, volumes, staff, regulation and site layout.
          </Note>
        </Panel>
      </div>
    </div>
  );
}
