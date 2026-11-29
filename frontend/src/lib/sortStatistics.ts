import { getHakijapaine, getSisaanpaasyprosentti } from "@/lib/statistics";
import type { StatisticsEntry } from "@/types.gen";

export type SortOption =
  | "asc"
  | "desc"
  | "most_popular"
  | "least_popular"
  | "most_first_choice"
  | "least_first_choice"
  | "lowest_pressure"
  | "highest_pressure"
  | "highest_acceptance_rate"
  | "lowest_acceptance_rate";

export function sortStatistics<T extends StatisticsEntry>(statistics: T[], order: SortOption): T[] {
  return [...statistics].sort((a, b) => {
    switch (order) {
      case "desc":
        return b.hakukohde.localeCompare(a.hakukohde, "fi");
      case "most_popular":
        return b.kaikkiHakijatLkm - a.kaikkiHakijatLkm;
      case "least_popular":
        return a.kaikkiHakijatLkm - b.kaikkiHakijatLkm;
      case "most_first_choice":
        return b.ensisijaisetHakijatLkm - a.ensisijaisetHakijatLkm;
      case "least_first_choice":
        return a.ensisijaisetHakijatLkm - b.ensisijaisetHakijatLkm;
      case "lowest_pressure":
      case "highest_pressure": {
        // Sorts by the exact ratio, not the meter level. Entries without a ratio go last in both directions.
        const aPressure = getHakijapaine(a);
        const bPressure = getHakijapaine(b);
        if (aPressure == null) return bPressure == null ? 0 : 1;
        if (bPressure == null) return -1;
        return order === "highest_pressure" ? bPressure - aPressure : aPressure - bPressure;
      }
      case "highest_acceptance_rate":
      case "lowest_acceptance_rate": {
        const aPercentage = getSisaanpaasyprosentti(a.valitutLkm, a.kaikkiHakijatLkm);
        const bPercentage = getSisaanpaasyprosentti(b.valitutLkm, b.kaikkiHakijatLkm);
        if (aPercentage == null) return bPercentage == null ? 0 : 1;
        if (bPercentage == null) return -1;
        return order === "highest_acceptance_rate" ? bPercentage - aPercentage : aPercentage - bPercentage;
      }
      case "asc":
        return a.hakukohde.localeCompare(b.hakukohde, "fi");
      default:
        return 0;
    }
  });
}
