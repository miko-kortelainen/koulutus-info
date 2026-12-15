import type { TutkintoPalkkaItem, TutkintoTaso } from "@/api/dataValidation";
import { numberFormat } from "@/lib/statistics";

export const formatRate = (value: number | null | undefined) =>
  value == null ? "–" : `${numberFormat.format(value)} %`;

export type DegreeSort = "palkka-desc" | "palkka-asc" | "tyollisyys-1v" | "a-o" | "o-a";

export const DEGREE_LEVEL_ORDER: readonly TutkintoTaso[] = ["alempi", "ylempi", "amk", "yamk"];

export const DEGREE_LEVEL_LABELS: Record<TutkintoTaso, string> = {
  alempi: "Yliopisto (alempi)",
  ylempi: "Yliopisto (ylempi)",
  amk: "AMK",
  yamk: "YAMK",
};

/** Filters and sorts degree-level median incomes and employment rates. */
export function filterAndSortDegrees(
  items: TutkintoPalkkaItem[],
  search: string,
  selectedAlat: Set<string>,
  selectedTasot: Set<string>,
  sort: DegreeSort,
): TutkintoPalkkaItem[] {
  const query = search.trim().toLocaleLowerCase("fi");
  const filtered = items.filter((item) => {
    if (selectedAlat.size > 0 && !selectedAlat.has(item.ala)) return false;
    if (selectedTasot.size > 0 && !selectedTasot.has(item.taso)) return false;
    if (query && !item.nimi.toLocaleLowerCase("fi").includes(query)) return false;
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sort === "palkka-desc") return b.mediaaniPalkka - a.mediaaniPalkka || a.nimi.localeCompare(b.nimi, "fi");
    if (sort === "palkka-asc") return a.mediaaniPalkka - b.mediaaniPalkka || a.nimi.localeCompare(b.nimi, "fi");
    if (sort === "tyollisyys-1v") {
      return (b.tyollisyys1v ?? -1) - (a.tyollisyys1v ?? -1) || a.nimi.localeCompare(b.nimi, "fi");
    }
    if (sort === "a-o") return a.nimi.localeCompare(b.nimi, "fi");
    return b.nimi.localeCompare(a.nimi, "fi");
  });
}
