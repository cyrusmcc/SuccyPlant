/** A page's tab title, most specific part first. The trail reads that first part back (DESIGN.md §11). */
export const titled = (...parts: string[]) => [{ title: [...parts, "nichepedia"].join(" · ") }];
