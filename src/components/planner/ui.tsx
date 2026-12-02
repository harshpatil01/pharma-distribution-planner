import { useId, type ReactNode } from "react";
import { Download, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function ModuleHeader({
  icon: Icon,
  title,
  children,
  tryThis,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
  tryThis: string;
}) {
  return (
    <div className="grid gap-4 border-b border-border pb-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Icon aria-hidden="true" className="size-5 shrink-0 text-primary" strokeWidth={1.75} />
          <h3 className="text-2xl font-medium">{title}</h3>
        </div>
        <div className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">{children}</div>
      </div>
      <p className="rounded-md border-l-2 border-primary bg-accent/60 px-3 py-2 text-sm text-foreground">
        <span className="font-semibold">Try this: </span>
        {tryThis}
      </p>
    </div>
  );
}

export function Panel({
  title,
  children,
  className,
  aside,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
  aside?: ReactNode;
}) {
  return (
    <section className={cn("min-w-0 rounded-lg border border-border bg-card p-4 sm:p-5", className)}>
      {title ? (
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h4 className="text-sm font-semibold text-foreground">{title}</h4>
          {aside}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function Note({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-xs leading-relaxed text-muted-foreground", className)}>{children}</p>;
}

export function Formula({ children }: { children: ReactNode }) {
  return (
    <pre className="overflow-x-auto rounded-md border border-border bg-muted/60 px-3 py-2.5 font-mono text-xs leading-relaxed text-foreground sm:text-sm">
      {children}
    </pre>
  );
}

export interface SegmentOption<T extends string> {
  value: T;
  label: ReactNode;
}

/** Radio group styled as a segmented control. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  hideLabel = false,
}: {
  label: string;
  value: T;
  options: SegmentOption<T>[];
  onChange: (v: T) => void;
  hideLabel?: boolean;
}) {
  const id = useId();
  return (
    <div role="radiogroup" aria-labelledby={`${id}-label`} className="min-w-0">
      <span id={`${id}-label`} className={cn("mb-1.5 block text-sm font-medium", hideLabel && "sr-only")}>
        {label}
      </span>
      <div className="flex flex-wrap gap-1 rounded-md bg-muted p-1">
        {options.map((o) => (
          <label
            key={o.value}
            className="flex-1 cursor-pointer rounded-[4px] px-2.5 py-1.5 text-center text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors has-checked:bg-card has-checked:text-foreground has-checked:shadow-xs has-focus-visible:ring-2 has-focus-visible:ring-ring"
          >
            <input
              type="radio"
              name={id}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </div>
  );
}

export function RangeField({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <span className="tabular font-mono text-xs text-muted-foreground">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-primary"
      />
    </div>
  );
}

export function Stat({
  label,
  value,
  sub,
  className,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="tabular mt-0.5 font-mono text-lg font-medium text-foreground">{value}</dd>
      {sub ? <dd className="text-xs text-muted-foreground">{sub}</dd> : null}
    </div>
  );
}

/** Wrapper that lets wide tables scroll sideways on phones. */
export function TableWrap({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="relative overflow-x-auto rounded-md border border-border focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden">
      {children}
    </div>
  );
}

export const th = "px-3 py-2 text-left text-xs font-medium text-muted-foreground whitespace-nowrap";
export const thR = "px-3 py-2 text-right text-xs font-medium text-muted-foreground whitespace-nowrap";
export const td = "px-3 py-2 whitespace-nowrap";
export const tdR = "tabular px-3 py-2 text-right font-mono whitespace-nowrap";

/** "Download results (CSV)" with a screen-reader suffix saying which table. */
export function DownloadButton({ onClick, what }: { onClick: () => void; what: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-input bg-card px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
    >
      <Download aria-hidden="true" className="size-4" />
      Download results (CSV)
      <span className="sr-only"> for {what}</span>
    </button>
  );
}
