import OptionSelect from "@/components/OptionSelect";
import type { SortOption } from "@/lib/sortStatistics";

const SORT_OPTIONS: { label: string; value: SortOption }[] = [
  { label: "A-Ö", value: "asc" },
  { label: "Ö-A", value: "desc" },
  { label: "Eniten hakijoita", value: "most_popular" },
  { label: "Vähiten hakijoita", value: "least_popular" },
  { label: "Eniten ensisijaisia hakijoita", value: "most_first_choice" },
  { label: "Vähiten ensisijaisia hakijoita", value: "least_first_choice" },
  { label: "Korkein hakijapaine", value: "highest_pressure" },
  { label: "Matalin hakijapaine", value: "lowest_pressure" },
  { label: "Korkein sisäänpääsyprosentti", value: "highest_acceptance_rate" },
  { label: "Matalin sisäänpääsyprosentti", value: "lowest_acceptance_rate" },
];

interface SortControlProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}

export default function SortControl({ value, onChange }: SortControlProps) {
  return (
    <OptionSelect
      ariaLabel="Järjestys"
      items={SORT_OPTIONS}
      mobileContentMinWidth="min(17rem, calc(100vw - 2rem))"
      onChange={onChange}
      placeholder="Valitse järjestys"
      size="sm"
      value={value}
    />
  );
}
