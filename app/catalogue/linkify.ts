// DESIGN.md §11: names in text link to their pages without writers linking them.
export type Term = { phrase: string; to: string };
export type Segment = { text: string; to?: string };

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Splits text into plain and linked segments. Longer phrases win over shorter ones they contain,
 * each target is linked once (at its first mention). A page's own names, and names that mean more
 * than one page, are matched but left plain, so no shorter name inside them gets linked instead.
 */
export function linkify(text: string, terms: readonly Term[], self?: string): Segment[] {
  // A realm has thousands of names and a text mentions a few, so only those go into the pattern.
  const lower = text.toLowerCase();
  const usable = terms.filter((t) => t.phrase.trim().length > 1 && lower.includes(t.phrase.toLowerCase()));
  if (usable.length === 0 || text === "") return [{ text }];
  const targets = new Map<string, Set<string>>();
  for (const t of usable) {
    const key = t.phrase.toLowerCase();
    targets.set(key, (targets.get(key) ?? new Set()).add(t.to));
  }
  const byPhrase = new Map<string, string | undefined>();
  for (const [phrase, tos] of targets) {
    const [only] = tos;
    byPhrase.set(phrase, tos.size === 1 && only !== self ? only : undefined);
  }
  const phrases = [...byPhrase.keys()].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(${phrases.map(escape).join("|")})s?(?![\\p{L}\\p{N}])`, "giu");

  const segments: Segment[] = [];
  const linked = new Set<string>();
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const phrase = match[1];
    if (phrase === undefined) continue;
    const to = byPhrase.get(phrase.toLowerCase());
    if (to === undefined || linked.has(to)) continue;
    linked.add(to);
    if (match.index > last) segments.push({ text: text.slice(last, match.index) });
    segments.push({ text: match[0], to });
    last = match.index + match[0].length;
  }
  if (last < text.length) segments.push({ text: text.slice(last) });
  return segments.length > 0 ? segments : [{ text }];
}
