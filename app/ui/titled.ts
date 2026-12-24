/** A page's tab title, most specific part first. The trail reads that first part back (DESIGN.md §11). */
export const titled = (...parts: string[]) => [{ title: [...parts, "nichepedia"].join(" · ") }];

/** For pages that only make sense to whoever opened them: kept out of search engines. */
export const unlisted = (...parts: string[]) => [...titled(...parts), { name: "robots", content: "noindex" }];

const DESCRIPTION_LENGTH = 155;

/** The start of a text, cut between words, short enough for a search result to show whole. */
export function excerpt(text: string): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= DESCRIPTION_LENGTH) return flat;
  const cut = flat.slice(0, DESCRIPTION_LENGTH);
  return `${cut.slice(0, cut.lastIndexOf(" "))}...`;
}

type Shown = { title: string[]; description: string; image?: string | undefined };

/** What a search result or a link pasted in a chat shows of a page. */
export function described({ title, description, image }: Shown) {
  const text = excerpt(description);
  return [
    ...titled(...title),
    { name: "description", content: text },
    { property: "og:title", content: title[0] ?? "nichepedia" },
    { property: "og:description", content: text },
    ...(image ? [{ property: "og:image", content: image }, { name: "twitter:card", content: "summary_large_image" }] : []),
  ];
}
