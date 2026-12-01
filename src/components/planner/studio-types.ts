import type { Params, PresetId, RegionId, WeightMode } from "@/lib/planner/data";
import type { StageId } from "@/lib/planner/content";
import type { StudioResult, StudioState } from "@/lib/planner/model";

export const MODULE_IDS = ["network", "inventory", "distribution", "fleet", "warehouse", "orders", "kpi"] as const;
export type ModuleId = (typeof MODULE_IDS)[number];

export function isModuleId(v: string): v is ModuleId {
  return (MODULE_IDS as readonly string[]).includes(v);
}

export interface StudioActions {
  setParams: (patch: Partial<Params>) => void;
  setDemand: (id: string, value: number) => void;
  setWeightMode: (mode: WeightMode) => void;
  setRoute: (region: RegionId, ids: string[]) => void;
  setWarehouse: (stage: StageId, option: string) => void;
  applyPreset: (id: PresetId) => void;
  goTo: (module: ModuleId) => void;
}

export interface ModuleProps {
  state: StudioState;
  result: StudioResult;
  actions: StudioActions;
}
