import type { Photo } from "./schema";

export type ShelfItem = { name: string; sub: string; to: string; photo?: Photo | undefined };
export type Shelf = { title: string; items: ShelfItem[] };
