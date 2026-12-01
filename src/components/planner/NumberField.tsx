import { useEffect, useId, useState } from "react";
import { cn } from "@/lib/utils";

interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  hint?: string;
  hideLabel?: boolean;
  className?: string;
}

/** Number input that keeps the typed text locally and commits a clamped number. */
export function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step,
  suffix,
  hint,
  hideLabel = false,
  className,
}: NumberFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const [text, setText] = useState(String(value));

  useEffect(() => {
    setText((prev) => (Number(prev) === value && prev !== "" ? prev : String(value)));
  }, [value]);

  return (
    <div className={cn("min-w-0", className)}>
      <label
        htmlFor={id}
        className={cn("mb-1.5 block text-sm font-medium text-foreground", hideLabel && "sr-only")}
      >
        {label}
      </label>
      <div className="flex items-center rounded-md border border-input bg-card focus-within:ring-2 focus-within:ring-ring">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={text}
          aria-describedby={hint ? hintId : undefined}
          onChange={(e) => {
            const raw = e.target.value;
            setText(raw);
            const n = Number(raw);
            if (raw !== "" && Number.isFinite(n)) onChange(Math.min(max, Math.max(min, n)));
          }}
          onBlur={() => {
            const n = Number(text);
            const clamped = text === "" || !Number.isFinite(n) ? min : Math.min(max, Math.max(min, n));
            onChange(clamped);
            setText(String(clamped));
          }}
          className="tabular w-full min-w-0 bg-transparent px-3 py-1.5 text-right font-mono text-sm outline-hidden"
        />
        {suffix ? (
          <span className="shrink-0 pr-3 text-xs text-muted-foreground">{suffix}</span>
        ) : null}
      </div>
      {hint ? (
        <p id={hintId} className="mt-1 text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
