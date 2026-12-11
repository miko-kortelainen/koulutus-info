import type { SchoolListItem } from "@/pages/koulut/+data";

export type SortOption = "asc" | "desc" | "most_popular" | "least_popular" | "most_first_choice" | "least_first_choice";

export default function sortSchools(schools: SchoolListItem[], order: SortOption): SchoolListItem[] {
  return [...schools].sort((a, b) => {
    switch (order) {
      case "desc":
        return b.name.localeCompare(a.name, "fi");
      case "most_popular":
        return (b.kaikkiHakijat ?? Number.NEGATIVE_INFINITY) - (a.kaikkiHakijat ?? Number.NEGATIVE_INFINITY);
      case "least_popular":
        return (a.kaikkiHakijat ?? Number.POSITIVE_INFINITY) - (b.kaikkiHakijat ?? Number.POSITIVE_INFINITY);
      case "most_first_choice":
        return (
          (b.ensisijaisetHakijat ?? Number.NEGATIVE_INFINITY) - (a.ensisijaisetHakijat ?? Number.NEGATIVE_INFINITY)
        );
      case "least_first_choice":
        return (
          (a.ensisijaisetHakijat ?? Number.POSITIVE_INFINITY) - (b.ensisijaisetHakijat ?? Number.POSITIVE_INFINITY)
        );
      default:
        return a.name.localeCompare(b.name, "fi");
    }
  });
}
