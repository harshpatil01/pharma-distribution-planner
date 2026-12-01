import { CITIES, fmt, type ModelResult } from "@/lib/planner/model";
import { cn } from "@/lib/utils";
import { NumberField } from "./NumberField";
import { tone } from "./tones";

interface Props {
  demand: Record<string, number>;
  result: ModelResult;
  onDemand: (cityId: string, value: number) => void;
}

export function CityTable({ demand, result, onDemand }: Props) {
  const byCity = new Map(result.allocations.map((a) => [a.city.id, a]));
  const th = "px-3 py-2.5 text-right font-medium whitespace-nowrap";
  const td = "tabular px-3 py-2.5 text-right font-mono whitespace-nowrap";
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full text-sm">
        <caption className="sr-only">
          Editable synthetic annual demand per city with assigned hub and straight-line distance
        </caption>
        <thead className="border-b border-border bg-muted/60 text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="px-3 py-2.5 text-left font-medium">City</th>
            <th scope="col" className="px-3 py-2.5 text-right font-medium">
              Annual demand (synthetic units)
            </th>
            <th scope="col" className="px-3 py-2.5 text-left font-medium">Assigned hub</th>
            <th scope="col" className={th}>Straight-line km</th>
            <th scope="col" className={th}>Transport proxy (c.u.)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {CITIES.map((c) => {
            const a = byCity.get(c.id);
            return (
              <tr key={c.id}>
                <th scope="row" className="px-3 py-2 text-left font-medium whitespace-nowrap">
                  {c.name}
                </th>
                <td className="px-3 py-1.5">
                  <NumberField
                    label={`Annual demand for ${c.name}`}
                    hideLabel
                    value={demand[c.id] ?? 0}
                    min={0}
                    max={1000000}
                    step={500}
                    onChange={(v) => onDemand(c.id, v)}
                    className="ml-auto w-36"
                  />
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {a ? (
                    <span className="inline-flex items-center gap-2">
                      <span aria-hidden="true" className={cn("size-2.5 rotate-45 rounded-[1px]", tone(a.hub).bg)} />
                      {a.hub.name}
                    </span>
                  ) : (
                    "None"
                  )}
                </td>
                <td className={td}>{a ? fmt.dp1(a.distanceKm) : "–"}</td>
                <td className={td}>{a ? fmt.int(a.transportCost) : "–"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
