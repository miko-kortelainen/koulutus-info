import { Accordion, Flex, Link, Stack, Text } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import DebouncedSearchInput from "@/components/DebouncedSearchInput";
import { FilterItem, selectFilter, toCollection } from "@/components/FilterAccordion";
import OptionSelect from "@/components/OptionSelect";
import Pagination from "@/components/Pagination";
import SchoolCard from "@/components/SchoolCard";
import { toaster } from "@/components/Toaster";
import Yhteishaku2027Cta from "@/components/Yhteishaku2027Cta";
import { CURRENT_PROGRAMME_ROUND, PROGRAMME_ROUND_OPTIONS, type ProgrammeRound } from "@/config/programmeRounds";
import { favoriteKey } from "@/hooks/useFavorites";
import PageContainer from "@/layout/PageContainer";
import { localizedText } from "@/lib/localizedText";
import type { KoulutuksetPageData } from "@/pages/koulutukset/+data";
import useFilteredDegrees from "@/pages/koulutukset/hooks/useFilteredDegrees";
import type { CurrentProgramsResponse } from "@/types.gen";

const PAGE_SIZE = 10;
const YLEISLINJA = "Lukion yleislinja";

const SEKTORI_LABELS: Record<string, string> = {
  amm: "Ammatillinen perustutkinto",
  lk: "Lukio",
  amk: "Ammattikorkeakoulu",
  yo: "Yliopisto",
};

const TASO_LABELS: Record<string, string> = {
  alempi: "Alempi",
  ylempi: "Ylempi",
};

function flattenToteutukset(programmes: CurrentProgramsResponse) {
  return programmes.flatMap((k) =>
    k.toteutukset.map((t) => ({
      ...t,
      sektori: k.sektori,
      tutkintotaso: k.tutkintotaso,
      linjaTaiTutkinto:
        k.sektori === "lk" ? localizedText(t.toteutusNimi) : k.sektori === "amm" ? localizedText(k.nimi) : undefined,
    })),
  );
}

export default function ProgrammeList({ data }: { data: KoulutuksetPageData | CurrentProgramsResponse }) {
  const toinenAste = Array.isArray(data);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRound, setSelectedRound] = useState<ProgrammeRound>(CURRENT_PROGRAMME_ROUND);
  const [selectedSektorit, setSelectedSektorit] = useState<Set<string>>(new Set());
  const [selectedKunnat, setSelectedKunnat] = useState<Set<string>>(new Set());
  const [selectedSchools, setSelectedSchools] = useState<Set<string>>(new Set());
  const [selectedTasot, setSelectedTasot] = useState<Set<string>>(new Set());
  const [selectedFields, setSelectedFields] = useState<Set<string>>(new Set());
  const programmes = toinenAste ? data : data[selectedRound];
  const toteutukset = useMemo(() => flattenToteutukset(programmes), [programmes]);
  const sektoriCollection = useMemo(
    () =>
      toCollection(
        programmes.map((k) => k.sektori),
        (s) => SEKTORI_LABELS[s] ?? s,
      ),
    [programmes],
  );
  const tasoCollection = useMemo(
    () =>
      toCollection(
        programmes.map((k) => k.tutkintotaso),
        (t) => TASO_LABELS[t] ?? t,
      ),
    [programmes],
  );
  const kuntaCollection = useMemo(() => toCollection(toteutukset.flatMap((t) => t.kunnat)), [toteutukset]);
  const schoolCollection = useMemo(() => toCollection(toteutukset.map((t) => t.oppilaitosNimi.fi)), [toteutukset]);
  const fieldCollection = useMemo(
    () =>
      toCollection(
        toteutukset.flatMap((t) => t.linjaTaiTutkinto ?? t.koulutusalat ?? []),
        (field) => (field === YLEISLINJA ? "Lukion normaalilinja" : field),
        YLEISLINJA,
      ),
    [toteutukset],
  );
  const filteredData = useFilteredDegrees(
    toteutukset,
    searchTerm,
    selectedSektorit,
    selectedKunnat,
    selectedSchools,
    selectedTasot,
    selectedFields,
  );

  const paginated = filteredData.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const sortControls = (
    <Stack gap={4} position={{ md: "sticky" }} width={{ base: "100%", md: "72" }}>
      <Flex justify="center">
        <Yhteishaku2027Cta />
      </Flex>
      {!toinenAste && (
        <OptionSelect
          ariaLabel="Yhteishaku"
          items={PROGRAMME_ROUND_OPTIONS}
          onChange={(round) => {
            setSelectedRound(round);
            setPage(1);
            setSelectedSektorit(new Set());
            setSelectedTasot(new Set());
            setSelectedFields(new Set());
            setSelectedKunnat(new Set());
            setSelectedSchools(new Set());
          }}
          placeholder="Valitse yhteishaku"
          size="sm"
          value={selectedRound}
        />
      )}
      <DebouncedSearchInput
        onChange={setSearchTerm}
        onInput={() => {
          if (page !== 1) setPage(1);
        }}
        placeholder="Etsi koulutuksia"
      />

      <Accordion.Root lazyMount multiple size="sm">
        <FilterItem
          collection={sektoriCollection}
          label={toinenAste ? "Koulutustyyppi" : "Sektori"}
          onChange={selectFilter(setSelectedSektorit, () => setPage(1))}
          selected={selectedSektorit}
          value="sektori"
        />
        {!toinenAste && (
          <FilterItem
            collection={tasoCollection}
            label="Koulutusaste"
            onChange={selectFilter(setSelectedTasot, () => setPage(1))}
            selected={selectedTasot}
            value="koulutusaste"
          />
        )}
        <FilterItem
          collection={fieldCollection}
          label={toinenAste ? "Linja tai tutkinto" : "Koulutusala"}
          onChange={selectFilter(setSelectedFields, () => setPage(1))}
          selected={selectedFields}
          value="koulutusala"
        />
        <FilterItem
          collection={kuntaCollection}
          label="Kunta"
          onChange={selectFilter(setSelectedKunnat, () => setPage(1))}
          selected={selectedKunnat}
          value="kunta"
        />
        <FilterItem
          collection={schoolCollection}
          label="Koulu"
          onChange={selectFilter(setSelectedSchools, () => setPage(1))}
          selected={selectedSchools}
          value="koulu"
        />
      </Accordion.Root>
    </Stack>
  );

  const cardList = (
    <Stack as="ul" direction="column" gap={4} listStyleType="none">
      {paginated.length === 0 ? (
        <Text as="li" color="fg.muted" fontSize="sm">
          Ei tuloksia valituilla hakuehdoilla.
        </Text>
      ) : null}
      {paginated.map((t) => (
        <SchoolCard
          key={favoriteKey(t)}
          onSaved={() =>
            toaster.create({
              title: "Koulutus lisätty omalle hakulistalle.",
              description: (
                <Link color="toastFg" href="/oma-hakulista/" textDecoration="underline">
                  Näytä
                </Link>
              ),
              type: "success",
            })
          }
          toteutus={t}
        />
      ))}
    </Stack>
  );

  return (
    <PageContainer align="flex-start">
      <Stack align="start" direction={{ base: "column", md: "row" }} gap={6} width="full">
        {sortControls}

        <Stack flex={1} gap={4} minW={0} position="relative" width="100%">
          <Text aria-live="polite" bottom="100%" color="fg.muted" fontSize="xs" position="absolute" right={0}>
            {new Intl.NumberFormat("fi-FI").format(filteredData.length)}{" "}
            {filteredData.length === 1 ? "tulos" : "tulosta"}
          </Text>
          {cardList}
          <Pagination count={filteredData.length} onPageChange={setPage} page={page} pageSize={PAGE_SIZE} />
        </Stack>
      </Stack>
    </PageContainer>
  );
}
