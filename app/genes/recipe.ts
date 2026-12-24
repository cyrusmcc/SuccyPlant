// DESIGN.md §5.5 and §5.6: how a gene is passed on, and how a combination names its genes.
export type Inheritance = "recessive" | "co-dominant" | "dominant" | "polygenic";

/** Copies of a gene an animal carries: one from one parent, or one from each. */
export type Copies = 1 | 2;

export const inheritanceExplained: Record<Inheritance, { shows: string; oneCopy: string }> = {
  recessive: { shows: "needs a copy from both parents to show", oneCopy: "looks normal, and is sold as het" },
  "co-dominant": { shows: "shows with one copy, and two copies make a super form", oneCopy: "shows the gene" },
  dominant: { shows: "shows with one copy, and two look the same as one", oneCopy: "shows the gene" },
  polygenic: { shows: "bred up over generations from many genes, not passed on as one", oneCopy: "not a question of copies" },
};

/** What keepers call an animal carrying this many copies: "het piebald", "super pastel" or just the name. */
export function geneLabel(name: string, inheritance: Inheritance, copies: Copies): string {
  if (inheritance === "recessive" && copies === 1) return `het ${name}`;
  if (inheritance === "co-dominant" && copies === 2) return `super ${name}`;
  return name;
}

export function isCopies(n: number): n is Copies {
  return n === 1 || n === 2;
}
