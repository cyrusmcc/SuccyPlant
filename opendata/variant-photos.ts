// DESIGN.md §13: Commons has no category per line or morph, so these are picked by hand, and only
// files whose own title or description names the variant. A look-alike is never assumed to be one.
import type { Photo } from "~/catalogue/schema";
import type { RealmSlug } from "~/realms/schema";
import type { FetchJson } from "./fetch";
import { photo } from "./wikimedia";

type VariantFiles = { species: string; variant: string; files: readonly string[] };
export type ImportedVariant = { species: string; variant: string; photos: Photo[] };

export const variantFiles: Record<RealmSlug, readonly VariantFiles[]> = {
  shrimp: [
    {
      species: "caridina-cantonensis",
      variant: "crystal-red",
      files: [
        "Caridina-cf-cantonensis-crystal-red.jpg",
        'Crystal Red Shrimp (Caridina cf. cantonensis sp. "Crystal Red").jpg',
        "Caridina cf. cantonensis (crysta red shrimp).JPG",
        "Red Bee K10.jpg",
      ],
    },
    { species: "caridina-cantonensis", variant: "crystal-black", files: ["Caridina-cf-cantonensis-black-bee.jpg"] },
    {
      species: "neocaridina-davidi",
      variant: "red-cherry",
      files: [
        "Neocaridina davidi var. Red Cherry.jpg",
        "Red Cherry Shrimp (Neocaridina davidi) 01.png",
        "Red Cherry Shrimp (Neocaridina davidi) 04.png",
        "RedCherryShrimp.jpg",
        "Red Cherry Shrimp.jpg",
        "Two red cherry shrimp.jpg",
      ],
    },
  ],
  fish: [],
  plants: [],
  reptiles: [{ species: "python-regius", variant: "piebald", files: ["Piebald (Pied) Ball Python.jpg"] }],
};

export async function gatherVariants(get: FetchJson, wanted: readonly VariantFiles[]): Promise<ImportedVariant[]> {
  const gathered: ImportedVariant[] = [];
  for (const { species, variant, files } of wanted) {
    const photos: Photo[] = [];
    for (const file of files) {
      const found = await photo(get, file);
      if (found) photos.push(found);
      else console.log(`${species}/${variant}: no open photo at ${file}`);
    }
    gathered.push({ species, variant, photos });
  }
  return gathered;
}
