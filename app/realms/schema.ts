import { z } from "zod";

const rangeField = z.object({
  kind: z.literal("range"),
  key: z.string().regex(/^[a-z][a-z0-9_]*$/),
  label: z.string(),
  unit: z.string().optional(),
  scale: z.tuple([z.number(), z.number()]),
  ticks: z.array(z.number()).min(2),
});

const choiceField = z.object({
  kind: z.literal("choice"),
  key: z.string().regex(/^[a-z][a-z0-9_]*$/),
  label: z.string(),
  options: z.array(z.object({ value: z.string(), label: z.string() })).min(2),
});

export const careFieldSchema = z.discriminatedUnion("kind", [rangeField, choiceField]);

export const realmSchema = z
  .object({
    slug: z.enum(["shrimp", "fish", "plants", "reptiles"]),
    name: z.string(),
    brand: z.string().regex(/^succy[a-z]+$/),
    tagline: z.string(),
    variantKinds: z.array(z.enum(["line", "strain", "locality", "cultivar", "morph", "colour form"])).min(1),
    careFields: z.array(careFieldSchema).min(1),
  })
  .superRefine((realm, ctx) => {
    const keys = new Set<string>();
    for (const field of realm.careFields) {
      if (keys.has(field.key)) {
        ctx.addIssue({ code: "custom", message: `duplicate care field ${field.key}` });
      }
      keys.add(field.key);
      if (field.kind === "range") {
        const [lo, hi] = field.scale;
        if (lo >= hi) ctx.addIssue({ code: "custom", message: `${field.key}: scale must ascend` });
        if (field.ticks.some((t) => t < lo || t > hi)) {
          ctx.addIssue({ code: "custom", message: `${field.key}: ticks must sit on the scale` });
        }
      }
    }
  });

export type CareField = z.infer<typeof careFieldSchema>;
export type RangeField = Extract<CareField, { kind: "range" }>;
export type Realm = z.infer<typeof realmSchema>;
export type RealmSlug = Realm["slug"];
