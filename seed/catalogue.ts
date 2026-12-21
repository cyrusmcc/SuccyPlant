import { fishTankmates, fishTaxa } from "./fish";
import { plantCareGroups, plantTaxa } from "./plants";
import { reptileTaxa } from "./reptiles";
import { shrimpCareGroups, shrimpTaxa } from "./shrimp";
import type { SeedCatalogue } from "./types";

export const catalogue: SeedCatalogue = {
  careGroups: [...shrimpCareGroups, ...plantCareGroups],
  taxa: [...shrimpTaxa, ...fishTaxa, ...plantTaxa, ...reptileTaxa],
  tankmates: fishTankmates,
};
