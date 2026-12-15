import type { TutkintojenPalkatData } from "@/api/dataValidation";
import { readTutkintojenPalkat } from "@/api/serverData";

export interface TyollistyminenPageData {
  tutkintojenPalkat: TutkintojenPalkatData;
}

export const data = (): TyollistyminenPageData => ({
  tutkintojenPalkat: readTutkintojenPalkat(),
});
