// DESIGN.md §4.1: show resolved care, where each value comes from, and say so when nothing differs.
import { TextLink } from "~/ui/TextLink";
import type { CareField } from "~/realms/schema";
import { RangeBar } from "./RangeBar";
import { formatValue, resolveCare, type CareLayer, type CareLevel, type ResolvedCare } from "./resolve";

type Props = {
  fields: readonly CareField[];
  layers: readonly CareLayer[];
  level: CareLevel;
  /** Where the inherited care is written, when this page inherits it. */
  inheritsFrom?: { name: string; to: string };
};

function Row({ row, level }: { row: ResolvedCare; level: CareLevel }) {
  if (!row.value) return null;
  const inherited = row.setBy && row.setBy.level !== level;
  return (
    <div className="grid gap-x-6 gap-y-1 border-t border-rule py-3 sm:grid-cols-[10rem_1fr]">
      <dt className="font-medium">{row.field.label}</dt>
      <dd>
        {row.field.kind === "range" && row.value.kind === "range" ? (
          <RangeBar field={row.field} value={row.value} />
        ) : (
          <span>{formatValue(row.field, row.value)}</span>
        )}
        {inherited || row.replaced ? (
          <p className="mt-1 text-xs text-muted">
            {inherited && row.setBy ? `from ${row.setBy.name}` : null}
            {!inherited && row.replaced ? `differs from ${formatValue(row.field, row.replaced)}` : null}
          </p>
        ) : null}
      </dd>
    </div>
  );
}

export function CareSheet({ fields, layers, level, inheritsFrom }: Props) {
  const resolved = resolveCare(fields, layers);
  const shown = resolved.filter((r) => r.value !== undefined);
  const ownValues = shown.filter((r) => r.setBy?.level === level);
  const inherits = inheritsFrom !== undefined && ownValues.length < shown.length;
  const sourced = shown.filter((r) => r.source !== undefined);

  return (
    <section aria-labelledby="care-heading">
      <h2 id="care-heading" className="font-hand text-4xl">
        care
      </h2>
      {inherits ? (
        <p className="mt-1">
          {ownValues.length === 0 ? "same as " : "mostly the same as "}
          <TextLink to={inheritsFrom.to}>
            {inheritsFrom.name}
          </TextLink>
          {ownValues.length === 0
            ? ", no differences."
            : `, with ${ownValues.length === 1 ? "one difference" : `${ownValues.length} differences`} below.`}
        </p>
      ) : null}
      {shown.length === 0 ? (
        <p className="mt-2 text-muted">no care written yet.</p>
      ) : (
        <dl className="mt-3">
          {shown.map((row) => (
            <Row key={row.field.key} row={row} level={level} />
          ))}
        </dl>
      )}
      {shown.length > 0 && sourced.length === 0 ? (
        <p className="mt-3 text-sm text-muted">none of these values has a source yet.</p>
      ) : null}
      {sourced.length > 0 && sourced.length < shown.length ? (
        <p className="mt-3 text-sm text-muted">
          needs a source: {shown.filter((r) => r.source === undefined).map((r) => r.field.label).join(", ")}.
        </p>
      ) : null}
    </section>
  );
}
