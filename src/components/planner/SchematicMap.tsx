import { useId } from "react";
import { cn } from "@/lib/utils";
import { NODES, OUTLINE, REGIONS, ZONE_CENTER, type RegionId } from "@/lib/planner/data";
import type { StudioResult } from "@/lib/planner/model";
import { tone } from "./tones";

function radius(demand: number) {
  return 6 + Math.sqrt(Math.max(0, demand) / 1000) * 1.6;
}

interface Props {
  result: StudioResult;
  demand: Record<string, number>;
  /** "network" shows zones, spokes and sites; "route" draws one region's stop sequence. */
  mode: "network" | "route";
  routeRegion?: RegionId;
  highlightNode?: string;
  title: string;
}

export function SchematicMap({ result, demand, mode, routeRegion, highlightNode, title }: Props) {
  const uid = useId();
  const clipId = `${uid}-clip`;
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;
  const outline = OUTLINE.map((p) => `${p.x},${p.y}`).join(" ");
  const regionOf = new Map(REGIONS.map((r) => [r.id, r]));
  const siteFor = new Map(result.regions.map((r) => [r.region.id, r.site]));
  const consolidated = result.sites.length === 1;
  const route = routeRegion ? result.routes.find((r) => r.region.id === routeRegion) : undefined;
  const onRoute = new Map(route?.stops.map((s, i) => [s.id, i + 1]) ?? []);

  const desc =
    mode === "route" && route
      ? `${route.region.name} route from ${route.depotLabel}: ${route.stops.map((s) => s.label).join(", ") || "no stops"}, then back.`
      : result.sites.map((s) => `${s.label} at schematic x ${Math.round(s.point.x)}, y ${Math.round(s.point.y)}`).join(". ");

  return (
    <figure className="m-0 min-w-0">
      <svg viewBox="-10 -10 720 680" role="img" aria-labelledby={`${titleId} ${descId}`} className="h-auto w-full">
        <title id={titleId}>{title}</title>
        <desc id={descId}>Schematic, not to scale; synthetic positions. {desc}</desc>
        <defs>
          <clipPath id={clipId}>
            <polygon points={outline} />
          </clipPath>
        </defs>

        <polygon points={outline} className="fill-map-land stroke-map-edge" strokeWidth={2} strokeLinejoin="round" strokeDasharray="6 4" />

        {/* Zoning: two diagonals through the zone centre, clipped to the outline */}
        <g clipPath={`url(#${clipId})`} aria-hidden="true">
          <line x1={0} y1={0} x2={ZONE_CENTER.x * 2} y2={ZONE_CENTER.y * 2} className="stroke-map-edge" strokeWidth={1.5} strokeDasharray="3 6" />
          <line x1={ZONE_CENTER.x * 2} y1={0} x2={0} y2={ZONE_CENTER.y * 2} className="stroke-map-edge" strokeWidth={1.5} strokeDasharray="3 6" />
        </g>

        {mode === "network" ? (
          <g aria-hidden="true">
            {NODES.map((n) => {
              const site = siteFor.get(n.region);
              const r = regionOf.get(n.region);
              if (!site || !r) return null;
              return (
                <line key={n.id} x1={n.x} y1={n.y} x2={site.x} y2={site.y} className={cn(tone(r).stroke, "transition-all duration-300")} strokeWidth={1.75} strokeOpacity={0.45} />
              );
            })}
          </g>
        ) : null}

        {mode === "route" && route && route.stops.length > 0 ? (
          <polyline
            aria-hidden="true"
            points={[route.depot, ...route.stops, route.depot].map((p) => `${p.x},${p.y}`).join(" ")}
            className={cn(tone(route.region).stroke, "fill-none transition-all duration-300")}
            strokeWidth={3}
            strokeLinejoin="round"
          />
        ) : null}

        {/* Market nodes */}
        <g aria-hidden="true">
          {NODES.map((n) => {
            const r = regionOf.get(n.region);
            if (!r) return null;
            const t = tone(r);
            const stopNo = onRoute.get(n.id);
            const faded = mode === "route" && stopNo === undefined;
            const highlighted = highlightNode === n.id;
            return (
              <g key={n.id} opacity={faded ? 0.35 : 1} className="transition-opacity">
                {highlighted ? <circle cx={n.x} cy={n.y} r={radius(demand[n.id] ?? 0) + 7} className="fill-none stroke-foreground" strokeWidth={2} strokeDasharray="4 3" /> : null}
                <circle cx={n.x} cy={n.y} r={radius(demand[n.id] ?? 0)} className={cn(t.fill, t.stroke, "transition-all duration-300")} fillOpacity={0.2} strokeWidth={2} />
                {stopNo !== undefined ? (
                  <>
                    <circle cx={n.x} cy={n.y} r={11} className={cn(t.fill)} />
                    <text x={n.x} y={n.y + 5} textAnchor="middle" className="fill-card font-sans" fontSize={14} fontWeight={700}>
                      {stopNo}
                    </text>
                  </>
                ) : (
                  <circle cx={n.x} cy={n.y} r={3} className={t.fill} />
                )}
              </g>
            );
          })}
        </g>

        {/* Regional centres of gravity when the network is consolidated */}
        {mode === "network" && consolidated ? (
          <g aria-hidden="true">
            {result.regions.map((r) => (
              <g key={r.region.id} className={tone(r.region).stroke}>
                <line x1={r.cog.x - 8} y1={r.cog.y} x2={r.cog.x + 8} y2={r.cog.y} strokeWidth={2} />
                <line x1={r.cog.x} y1={r.cog.y - 8} x2={r.cog.x} y2={r.cog.y + 8} strokeWidth={2} />
              </g>
            ))}
          </g>
        ) : null}

        {/* Warehouse sites */}
        <g aria-hidden="true">
          {(mode === "route" && route ? [{ label: route.depotLabel, point: route.depot, regions: [route.region.id] }] : result.sites).map((s) => {
            const r = s.regions.length === 1 ? regionOf.get(s.regions[0]!) : undefined;
            const fill = consolidated ? "fill-foreground" : r ? tone(r).fill : "fill-foreground";
            return (
              <g key={s.label} className="transition-all duration-300">
                <rect x={s.point.x - 13} y={s.point.y - 13} width={26} height={26} rx={2} transform={`rotate(45 ${s.point.x} ${s.point.y})`} className={cn(fill, "stroke-card")} strokeWidth={3} />
                <text x={s.point.x} y={s.point.y + 5} textAnchor="middle" className="fill-card font-sans" fontSize={14} fontWeight={700}>
                  {r && !consolidated ? r.code : "C"}
                </text>
              </g>
            );
          })}
        </g>

        {/* Market labels last, so sites never cover them */}
        <g aria-hidden="true">
          {NODES.map((n) => (
            <text
              key={n.id}
              x={n.x + 14}
              y={n.y - 12}
              opacity={mode === "route" && !onRoute.has(n.id) ? 0.45 : 1}
              className="fill-foreground stroke-card font-sans"
              strokeWidth={4}
              paintOrder="stroke"
              fontSize={20}
              fontWeight={500}
            >
              {n.id}
            </text>
          ))}
        </g>

        <g aria-hidden="true" transform="translate(10 655)">
          <line x1={0} y1={0} x2={100} y2={0} className="stroke-muted-foreground" strokeWidth={2} />
          <line x1={0} y1={-5} x2={0} y2={5} className="stroke-muted-foreground" strokeWidth={2} />
          <line x1={100} y1={-5} x2={100} y2={5} className="stroke-muted-foreground" strokeWidth={2} />
          <text x={110} y={5} className="fill-muted-foreground font-sans" fontSize={15}>
            approx. 100 schematic km
          </text>
        </g>
      </svg>
      <figcaption className="mt-3 space-y-2 text-xs text-muted-foreground">
        <span className="block">
          Schematic outline and invented market positions, not to scale. Lines are straight-line
          estimates, not road routes.
        </span>
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {REGIONS.map((r) => (
            <span key={r.id} className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className={cn("size-2.5 rounded-full", tone(r).bg)} />
              {r.name}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rotate-45 rounded-[1px] bg-foreground" />
            {consolidated ? "Warehouse site (C = central)" : "Warehouse site (letter = region)"}
          </span>
          {mode === "network" && consolidated ? (
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="font-mono text-sm leading-none text-foreground">+</span>
              Regional centre of gravity
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-full border border-primary" />
            Circle size = synthetic demand
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
