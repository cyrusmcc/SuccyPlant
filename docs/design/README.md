# docs/design: the design sources of truth

What nichepedia *is*, decided. Two documents:

| document | owns |
|---|---|
| [`DESIGN.md`](./DESIGN.md) | the product: who it is for, the realms, care, taxonomy, collections, community, launch scope, decisions, open questions |
| [`STYLE.md`](./STYLE.md) | the look and the voice: palette, type, photos, doodles, words |

`docs/ARCHITECTURE.md` says how the code is built; these say what the code is for. Where they
disagree about the product, these win; about engineering, the architecture doc wins.

## Rules

1. **These documents are the truth.** A feature is what its section here says. Mocks, chat and old
   versions are provenance, never authority.
2. **They change only by agreement.** Nothing here is edited to match work in progress, to record an
   assumption or to fill a gap. A change is agreed with the owner first, then written here, then
   built. If code disagrees with a section, the code is wrong until the section is changed on purpose.
3. **They stay current.** An agreed change lands in the same commit as the code that builds it.
   Overturned decisions get a row in the decision log with the reason; nothing is silently deleted.
4. **Section numbers are stable,** because code cites them (`// DESIGN.md §4.1`).
5. **No specifics that were not agreed.** A section says less rather than invent a detail. Gaps are
   open questions.
6. **⚑ WIP sections** are agreed in direction, not detail. Their specifics may change without a
   decision-log row. Clearing the marker is itself a decision.

## Provenance

The agreed plan, the concept audit and the signed-off mocks (December 2026) are where these
sections came from. They are linked from the owner's project, not copied here, and are not edited to
track the product.
