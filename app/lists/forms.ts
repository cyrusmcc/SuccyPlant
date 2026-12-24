// DESIGN.md §12: what a keeper may post about their favourites and lists, checked before the database.
import { z } from "zod";

const pagePath = z.string().regex(/^\/[a-z0-9/-]+$/, "not a page on nichepedia").max(200);
const listId = z.uuid();

export const NOTE_LENGTH = 120;

export const favouriteForm = z.object({ intent: z.enum(["add", "remove"]), path: pagePath });

export const listsForm = z.discriminatedUnion("intent", [
  z.object({ intent: z.literal("note"), path: pagePath, note: z.string().trim().max(NOTE_LENGTH, `keep a note under ${NOTE_LENGTH} characters`) }),
  z.object({ intent: z.literal("create"), name: z.string().trim().min(1, "give the list a name").max(60, "keep the name under 60 characters") }),
  z.object({ intent: z.literal("rename"), id: listId, name: z.string().trim().min(1, "give the list a name").max(60, "keep the name under 60 characters") }),
  z.object({ intent: z.enum(["share", "unshare", "delete"]), id: listId }),
  z.object({ intent: z.enum(["put", "take"]), id: listId, path: pagePath }),
]);

export type ListsForm = z.infer<typeof listsForm>;
