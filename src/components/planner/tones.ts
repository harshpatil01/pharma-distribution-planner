import type { Region } from "@/lib/planner/data";

// Literal class names so Tailwind can see them.
export const TONE = {
  1: { fill: "fill-hub-1", stroke: "stroke-hub-1", bg: "bg-hub-1", text: "text-hub-1", border: "border-hub-1" },
  2: { fill: "fill-hub-2", stroke: "stroke-hub-2", bg: "bg-hub-2", text: "text-hub-2", border: "border-hub-2" },
  3: { fill: "fill-hub-3", stroke: "stroke-hub-3", bg: "bg-hub-3", text: "text-hub-3", border: "border-hub-3" },
  4: { fill: "fill-hub-4", stroke: "stroke-hub-4", bg: "bg-hub-4", text: "text-hub-4", border: "border-hub-4" },
} as const satisfies Record<Region["tone"], Record<string, string>>;

export function tone(region: Pick<Region, "tone">) {
  return TONE[region.tone];
}
