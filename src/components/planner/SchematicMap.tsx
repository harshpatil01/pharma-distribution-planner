import { cn } from "@/lib/utils";
import { CITIES, HUBS, OUTLINE, type ModelResult, type Params } from "@/lib/planner/model";
import { tone } from "./tones";

type Anchor = "start" | "end" | "middle";
const CITY_LABEL: Record<string, { dx: number; dy: number; anchor: Anchor }> = {
  gdansk: { dx: 14, dy: 5, anchor: "start" },
  szczecin: { dx: 14, dy: 5, anchor: "start" },
  bydgoszcz: { dx: -14, dy: 5, anchor: "end" },
  bialystok: { dx: 0, dy: 30, anchor: "middle" },
  poznan: { dx: -15, dy: 5, anchor: "end" },
  warszawa: { dx: 18, dy: -8, anchor: "start" },
  lodz: { dx: -15, dy: 5, anchor: "end" },
  wroclaw: { dx: -15, dy: 5, anchor: "end" },
  lublin: { dx: 14, dy: 5, anchor: "start" },
  katowice: { dx: -15, dy: 5, anchor: "end" },
  krakow: { dx: 18, dy: 8, anchor: "start" },
  rzeszow: { dx: 14, dy: 5, anchor: "start" },
};

const HUB_LABEL: Record<string, { dx: number; dy: number; anchor: Anchor }> = {
  north: { dx: 20, dy: 7, anchor: "start" },
  west: { dx: -20, dy: 7, anchor: "end" },
  central: { dx: 0, dy: 34, anchor: "middle" },
  south: { dx: 0, dy: 36, anchor: "middle" },
};

function radius(demand: number) {
  return 5 + Math.sqrt(Math.max(0, demand) / 1000) * 1.5;
}

interface Props {
  params: Params;
  demand: Record<string, number>;
  result: ModelResult;
  onToggleHub: (id: string) => void;
}

export function SchematicMap({ params, demand, result, onToggleHub }: Props) {
  const outline = OUTLINE.map((p) => `${p.x},${p.y}`).join(" ");
  const allocationByCity = new Map(result.allocations.map((a) => [a.city.id, a]));

  const summary = result.hubs
    .map((h) => `${h.hub.name} serves ${h.cities.map((c) => c.city.name).join(", ") || "no cities"}`)
    .join(". ");

  return (
    <figure className="m-0">
      <svg
        viewBox="-10 -10 720 690"
        role="img"
        aria-labelledby="map-title map-desc"
        className="h-auto w-full"
      >
        <title id="map-title">Schematic map of city-to-hub assignments in Poland</title>
        <desc id="map-desc">
          Schematic, not to scale. Positions are approximate and illustrative. {summary}.
        </desc>

        <polygon
          points={outline}
          className="fill-map-land stroke-map-edge"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeDasharray="6 4"
        />

        {/* Assignment lines (straight-line estimate, not road routes) */}
        <g aria-hidden="true">
          {result.allocations.map((a) => (
            <line
              key={a.city.id}
              x1={a.city.x}
              y1={a.city.y}
              x2={a.hub.x}
              y2={a.hub.y}
              className={cn(tone(a.hub).stroke, "transition-all duration-300")}
              strokeWidth={2}
              strokeOpacity={0.55}
            />
          ))}
        </g>

        {/* Cities */}
        <g aria-hidden="true">
          {CITIES.map((c) => {
            const a = allocationByCity.get(c.id);
            const t = a ? tone(a.hub) : null;
            const l = CITY_LABEL[c.id] ?? { dx: 12, dy: 5, anchor: "start" as Anchor };
            return (
              <g key={c.id}>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={radius(demand[c.id] ?? 0)}
                  className={cn(t?.fill, t?.stroke, "transition-all duration-300")}
                  fillOpacity={0.22}
                  strokeWidth={2}
                />
                <circle cx={c.x} cy={c.y} r={2.5} className={t?.fill} />
                <text
                  x={c.x + l.dx}
                  y={c.y + l.dy}
                  textAnchor={l.anchor}
                  className="fill-foreground font-sans"
                  fontSize={19}
                >
                  {c.name}
                </text>
              </g>
            );
          })}
        </g>

        {/* Hubs (mouse shortcut; switches in the controls are the accessible path) */}
        <g aria-hidden="true">
          {HUBS.map((h) => {
            const on = params.activeHubs.includes(h.id);
            const locked = on && params.activeHubs.length === 1;
            const t = tone(h);
            const l = HUB_LABEL[h.id] ?? { dx: 0, dy: -18, anchor: "middle" as Anchor };
            return (
              <g
                key={h.id}
                onClick={() => {
                  if (!locked) onToggleHub(h.id);
                }}
                className={cn(locked ? "cursor-not-allowed" : "cursor-pointer", "group")}
              >
                <rect x={h.x - 18} y={h.y - 18} width={36} height={36} fill="transparent" />
                <rect
                  x={h.x - 9}
                  y={h.y - 9}
                  width={18}
                  height={18}
                  rx={2}
                  transform={`rotate(45 ${h.x} ${h.y})`}
                  className={cn(
                    "transition-all",
                    on ? cn(t.fill, "stroke-card") : "fill-card stroke-muted-foreground",
                    "group-hover:opacity-80",
                  )}
                  strokeWidth={on ? 2.5 : 2}
                  strokeDasharray={on ? undefined : "4 3"}
                />
                <text
                  x={h.x + l.dx}
                  y={h.y + l.dy}
                  textAnchor={l.anchor}
                  className={cn("font-sans", on ? "fill-foreground" : "fill-muted-foreground")}
                  fontSize={18}
                  fontWeight={600}
                >
                  {h.name}
                </text>
              </g>
            );
          })}
        </g>

        {/* Scale bar, schematic */}
        <g aria-hidden="true" transform="translate(10 660)">
          <line x1={0} y1={0} x2={100} y2={0} className="stroke-muted-foreground" strokeWidth={2} />
          <line x1={0} y1={-5} x2={0} y2={5} className="stroke-muted-foreground" strokeWidth={2} />
          <line x1={100} y1={-5} x2={100} y2={5} className="stroke-muted-foreground" strokeWidth={2} />
          <text x={110} y={5} className="fill-muted-foreground font-sans" fontSize={16}>
            approx. 100 km (schematic)
          </text>
        </g>
      </svg>
      <figcaption className="mt-3 space-y-2 text-xs text-muted-foreground">
        <span className="block">
          Schematic layout on a simplified projection. City positions are approximate and
          illustrative; lines show a straight-line assignment, not road routes.
        </span>
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rotate-45 rounded-[1px] bg-primary" />
            Selected hub
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-2.5 rotate-45 rounded-[1px] border border-dashed border-muted-foreground"
            />
            Not selected
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-full border border-primary" />
            Circle size = synthetic demand
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
