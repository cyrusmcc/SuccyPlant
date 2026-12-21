import { verdictLabel, type Verdict } from "~/catalogue/tankmates";
import { TextLink } from "~/ui/TextLink";

export type TankmateEntry = {
  key: string;
  name: string;
  to: string;
  verdict: Verdict;
  note: string;
};

const order: Verdict[] = ["safe", "adults_only", "eats"];

export function TankmateList({ entries }: { entries: readonly TankmateEntry[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {order.map((verdict) => {
        const these = entries.filter((e) => e.verdict === verdict);
        if (these.length === 0) return null;
        return (
          <section key={verdict} aria-label={verdictLabel[verdict]}>
            <h3 className="flex items-center gap-2 font-medium">
              <span aria-hidden className={`size-2.5 rounded-pill ${dot[verdict]}`} />
              {verdictLabel[verdict]}
            </h3>
            <ul className="mt-2 space-y-3">
              {these.map((e) => (
                <li key={e.key}>
                  <TextLink to={e.to}>{e.name}</TextLink>
                  {e.note ? <p className="text-sm text-muted">{e.note}</p> : null}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

const dot: Record<Verdict, string> = { safe: "bg-ok-dot", adults_only: "bg-warn-dot", eats: "bg-bad" };
