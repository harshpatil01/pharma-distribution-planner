import type { ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  CURRENCY_LABEL,
  HUBS,
  PRESETS,
  SERVICE_LEVELS,
  Z_VALUES,
  type Params,
  type ServiceLevel,
} from "@/lib/planner/model";
import { NumberField } from "./NumberField";
import { tone } from "./tones";

interface ControlsProps {
  params: Params;
  presetId: string | null;
  onPreset: (id: string) => void;
  onReset: () => void;
  onToggleHub: (id: string) => void;
  onChange: (patch: Partial<Params>) => void;
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-border pt-5 first:border-t-0 first:pt-0">
      <legend className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

function Range({
  id,
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <output htmlFor={id} className="tabular font-mono text-sm text-foreground">
          {display}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer accent-primary"
      />
      <div className="mt-0.5 flex justify-between text-xs text-muted-foreground" aria-hidden="true">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

export function Controls({ params, presetId, onPreset, onReset, onToggleHub, onChange }: ControlsProps) {
  const activeCount = params.activeHubs.length;

  return (
    <div className="space-y-6 rounded-lg border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-xl font-medium">Scenario controls</h3>
        <Button variant="outline" size="sm" onClick={onReset}>
          <RotateCcw aria-hidden="true" />
          Reset
        </Button>
      </div>

      <Group title="Presets">
        <div className="grid gap-2">
          {PRESETS.map((p) => {
            const active = presetId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                onClick={() => onPreset(p.id)}
                className={cn(
                  "rounded-md border px-3 py-2 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
                  active
                    ? "border-primary bg-accent"
                    : "border-border bg-card hover:border-primary/50 hover:bg-muted",
                )}
              >
                <span className="block text-sm font-medium">{p.label}</span>
                <span className="block text-xs text-muted-foreground">{p.description}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">
          {presetId ? "Preset applied. Any edit switches to a custom scenario." : "Custom scenario."}
        </p>
      </Group>

      <Group title="Candidate hubs">
        <ul className="space-y-2.5">
          {HUBS.map((h) => {
            const on = params.activeHubs.includes(h.id);
            const locked = on && activeCount === 1;
            const id = `hub-${h.id}`;
            return (
              <li key={h.id} className="flex items-center justify-between gap-3">
                <label htmlFor={id} className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={cn("size-3 shrink-0 rounded-[2px]", on ? tone(h).bg : "border border-muted-foreground")}
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{h.name}</span>
                    <span className="block text-xs text-muted-foreground">{h.area} (illustrative)</span>
                  </span>
                </label>
                <Switch
                  id={id}
                  checked={on}
                  disabled={locked}
                  onCheckedChange={() => onToggleHub(h.id)}
                />
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-xs text-muted-foreground">
          At least one hub stays selected. You can also click hubs on the map.
        </p>
      </Group>

      <Group title="Inventory assumptions">
        <div className="space-y-5">
          <div role="radiogroup" aria-labelledby="sl-label">
            <div className="mb-1.5 flex items-baseline justify-between">
              <span id="sl-label" className="text-sm font-medium">
                Service level
              </span>
              <span className="tabular font-mono text-xs text-muted-foreground">
                z = {Z_VALUES[params.serviceLevel].toFixed(4)}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1 rounded-md bg-muted p-1">
              {SERVICE_LEVELS.map((sl: ServiceLevel) => (
                <label
                  key={sl}
                  className="cursor-pointer rounded-[4px] py-1.5 text-center text-sm font-medium text-muted-foreground transition-colors has-checked:bg-card has-checked:text-foreground has-checked:shadow-xs has-focus-visible:ring-2 has-focus-visible:ring-ring"
                >
                  <input
                    type="radio"
                    name="service-level"
                    value={sl}
                    checked={params.serviceLevel === sl}
                    onChange={() => onChange({ serviceLevel: sl })}
                    className="sr-only"
                  />
                  {sl}%
                </label>
              ))}
            </div>
          </div>
          <Range
            id="cv"
            label="Demand variability (CV)"
            value={Math.round(params.cv * 100)}
            min={5}
            max={60}
            step={5}
            display={`${Math.round(params.cv * 100)}%`}
            onChange={(v) => onChange({ cv: v / 100 })}
          />
          <Range
            id="lead"
            label="Replenishment lead time"
            value={params.leadTimeDays}
            min={1}
            max={14}
            step={1}
            display={`${params.leadTimeDays} ${params.leadTimeDays === 1 ? "day" : "days"}`}
            onChange={(v) => onChange({ leadTimeDays: v })}
          />
        </div>
      </Group>

      <Group title="Cost proxies (illustrative)">
        <div className="space-y-4">
          <NumberField
            label="Annual facility-cost proxy per hub"
            value={params.facilityCost}
            min={0}
            max={5000000}
            step={10000}
            suffix={`${CURRENCY_LABEL}/yr`}
            onChange={(v) => onChange({ facilityCost: v })}
          />
          <NumberField
            label="Transport-cost proxy"
            value={params.transportRate}
            min={0}
            max={1}
            step={0.005}
            suffix={`${CURRENCY_LABEL}/unit·km`}
            hint="c.u. = illustrative currency units, not a real currency."
            onChange={(v) => onChange({ transportRate: v })}
          />
        </div>
      </Group>
    </div>
  );
}
