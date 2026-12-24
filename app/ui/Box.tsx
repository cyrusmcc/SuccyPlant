// STYLE.md §1: the box everything on a page sits in, an ink edge under a dark title bar.
import { useId, type ReactNode } from "react";

type Props = { title: ReactNode; children: ReactNode; id?: string; className?: string };

export function Box({ title, children, id, className = "" }: Props) {
  const heading = useId();
  return (
    <section aria-labelledby={heading} id={id} className={`border border-ink bg-card ${className}`}>
      <h2 id={heading} className="bg-ink px-3 py-1.5 text-sm font-semibold text-card [&_a]:text-card">
        {title}
      </h2>
      <div className="p-4">{children}</div>
    </section>
  );
}
