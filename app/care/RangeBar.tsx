// DESIGN.md §4.2: a range is drawn as a bar on its field's scale.
import type { RangeField } from "~/realms/schema";
import { formatValue, scalePosition, type RangeValue } from "./resolve";

const pct = (n: number) => `${(n * 100).toFixed(2)}%`;

export function RangeBar({ field, value }: { field: RangeField; value: RangeValue }) {
  const from = scalePosition(field, value.min);
  const to = scalePosition(field, value.max);
  return (
    <div>
      <div className="font-mono text-sm">{formatValue(field, value)}</div>
      <div
        className="relative mt-1 h-3 rounded-pill border border-ink bg-card"
        role="img"
        aria-label={`${field.label}: ${formatValue(field, value)}, on a scale of ${field.scale[0]} to ${field.scale[1]}`}
      >
        <div className="absolute inset-y-0 rounded-pill bg-accent" style={{ left: pct(from), width: pct(Math.max(to - from, 0.02)) }} />
      </div>
      <div aria-hidden className="relative mt-1 h-4 font-mono text-xs text-muted">
        {field.ticks.map((tick) => (
          <span key={tick} className="absolute -translate-x-1/2" style={{ left: pct(scalePosition(field, tick)) }}>
            {tick}
          </span>
        ))}
      </div>
    </div>
  );
}
