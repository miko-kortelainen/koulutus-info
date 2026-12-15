import { Accordion, createListCollection, Stack, Text } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { useData } from "vike-react/useData";
import DebouncedSearchInput from "@/components/DebouncedSearchInput";
import { FilterItem, selectFilter, toCollection } from "@/components/FilterAccordion";
import OptionSelect from "@/components/OptionSelect";
import Pagination from "@/components/Pagination";
import PageContainer from "@/layout/PageContainer";
import PageIntro from "@/layout/PageIntro";
import { numberFormat } from "@/lib/statistics";
import type { TyollistyminenPageData } from "@/pages/tyollistyminen/+data";
import DegreeEmploymentCard from "@/pages/tyollistyminen/components/DegreeEmploymentCard";
import {
  DEGREE_LEVEL_LABELS,
  DEGREE_LEVEL_ORDER,
  type DegreeSort,
  filterAndSortDegrees,
} from "@/pages/tyollistyminen/lib/tyollistyminen";

const PAGE_SIZE = 10;

const TASO_COLLECTION = createListCollection<{ label: string; value: string }>({
  items: DEGREE_LEVEL_ORDER.map((value) => ({ label: DEGREE_LEVEL_LABELS[value], value })),
});

const SORT_OPTIONS: { label: string; value: DegreeSort }[] = [
  { label: "Korkein palkka", value: "palkka-desc" },
  { label: "Matalin palkka", value: "palkka-asc" },
  { label: "Korkein työllisyys (1 v)", value: "tyollisyys-1v" },
  { label: "A–Ö", value: "a-o" },
  { label: "Ö–A", value: "o-a" },
];

export default function TyollistyminenPage() {
  const { tutkintojenPalkat } = useData<TyollistyminenPageData>();
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<DegreeSort>("palkka-desc");
  const [selectedTasot, setSelectedTasot] = useState<Set<string>>(new Set());
  const [selectedAlat, setSelectedAlat] = useState<Set<string>>(new Set());

  const alaCollection = useMemo(
    () => toCollection(tutkintojenPalkat.items.map((item) => item.ala)),
    [tutkintojenPalkat.items],
  );

  const filteredDegrees = useMemo(
    () => filterAndSortDegrees(tutkintojenPalkat.items, searchTerm, selectedAlat, selectedTasot, sortOrder),
    [tutkintojenPalkat.items, searchTerm, selectedAlat, selectedTasot, sortOrder],
  );

  const paginated = filteredDegrees.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const sidebar = (
    <Stack gap={4} position={{ md: "sticky" }} width={{ base: "100%", md: "72" }}>
      <DebouncedSearchInput
        onChange={setSearchTerm}
        onInput={() => {
          if (page !== 1) setPage(1);
        }}
        placeholder="Hae tutkintoa"
      />
      <Accordion.Root multiple size="sm">
        <FilterItem
          collection={TASO_COLLECTION}
          label="Tutkintotaso"
          onChange={selectFilter(setSelectedTasot, () => setPage(1))}
          selected={selectedTasot}
          value="taso"
        />
        <FilterItem
          collection={alaCollection}
          label="Koulutusala"
          onChange={selectFilter(setSelectedAlat, () => setPage(1))}
          selected={selectedAlat}
          value="ala"
        />
      </Accordion.Root>
    </Stack>
  );

  return (
    <>
      <PageIntro
        description="Vertaa yliopisto- ja AMK-tutkintojen työllistymistä ja palkkoja vuoden kuluttua valmistumisesta."
        title="Työllistyminen ja palkat"
      />
      <PageContainer align="flex-start">
        <Stack align="start" direction={{ base: "column", md: "row" }} gap={6} width="full">
          {sidebar}

          <Stack flex={1} gap={4} minW={0} width="100%">
            <OptionSelect<DegreeSort>
              ariaLabel="Järjestys"
              items={SORT_OPTIONS}
              onChange={(value) => {
                setSortOrder(value);
                setPage(1);
              }}
              placeholder="Valitse järjestys"
              size="sm"
              value={sortOrder}
            />

            <Text aria-live="polite" color="fg.muted" fontSize="xs" ml="auto">
              {numberFormat.format(filteredDegrees.length)} {filteredDegrees.length === 1 ? "hakutulos" : "hakutulosta"}
            </Text>

            <Stack as="ul" direction="column" gap={4} listStyleType="none" m={0} p={0}>
              {paginated.length === 0 ? (
                <Text as="li" color="fg.muted" fontSize="sm">
                  Ei tuloksia valituilla hakuehdoilla.
                </Text>
              ) : (
                paginated.map((degree) => <DegreeEmploymentCard degree={degree} key={degree.koodi} />)
              )}
            </Stack>

            <Pagination count={filteredDegrees.length} onPageChange={setPage} page={page} pageSize={PAGE_SIZE} />
          </Stack>
        </Stack>

        <Text color="fg.muted" fontSize="xs">
          Lähde: Tilastokeskus, {tutkintojenPalkat.vuosi}
        </Text>
      </PageContainer>
    </>
  );
}
