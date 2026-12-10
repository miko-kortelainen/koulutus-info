import {
  Badge,
  Box,
  Card,
  Grid,
  Heading,
  HStack,
  IconButton,
  SimpleGrid,
  Stack,
  Text,
  VisuallyHidden,
} from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { HiOutlineSortAscending, HiOutlineSortDescending } from "react-icons/hi";
import { useData } from "vike-react/useData";
import OptionSelect from "@/components/OptionSelect";
import Pagination from "@/components/Pagination";
import SearchInput from "@/components/SearchInput";
import PageContainer from "@/layout/PageContainer";
import PageIntro from "@/layout/PageIntro";
import { ratioFormat } from "@/lib/statistics";
import type { AmkPuntariPageData, AmkTutkinto } from "@/pages/amk-puntari/+data";

type SortStat = "avop" | "work" | "dropout";
type SortDir = "desc" | "asc";

const PAGE_SIZE = 6;
const RATING_LEVELS = [1, 2, 3, 4] as const;

const SORT_OPTIONS: { label: string; value: SortStat }[] = [
  { label: "Opiskelijatyytyväisyys", value: "avop" },
  { label: "Opintojen hyöty työelämässä", value: "work" },
  { label: "Opintojen keskeyttäjät tai alanvaihtajat", value: "dropout" },
];

interface Rating {
  label: string;
  bg: string;
  color: string;
  level?: (typeof RATING_LEVELS)[number];
}

const MISSING_RATING: Rating = { label: "Ei tietoa", bg: "bg.muted", color: "gray.600" };

function scoreRating(score: number | null, avg: number, step: number): Rating {
  if (score == null) return MISSING_RATING;
  if (score >= avg + step) return { label: "Erinomainen", bg: "tier.lowBg", color: "tier.fg", level: 4 };
  if (score >= avg) return { label: "Hyvä", bg: "brand", color: "brand.fg", level: 3 };
  if (score >= avg - step) return { label: "Keskitasoa", bg: "tier.mediumBg", color: "tier.fg", level: 2 };
  return { label: "Alle keskitason", bg: "orange.400", color: "fg", level: 1 };
}

function dropoutRating(lahteePct: number | null, avg: number): Rating {
  if (lahteePct == null) return MISSING_RATING;
  if (lahteePct <= avg - 2.5) return { label: "Vähän", bg: "tier.lowBg", color: "tier.fg", level: 4 };
  if (lahteePct <= avg) return { label: "Melko vähän", bg: "brand", color: "brand.fg", level: 3 };
  if (lahteePct <= avg + 2.5) return { label: "Keskitasoa", bg: "tier.mediumBg", color: "tier.fg", level: 2 };
  return { label: "Paljon", bg: "orange.400", color: "fg", level: 1 };
}

function formatDropoutRatio(lahteePct: number | null): string | undefined {
  if (lahteePct == null) return undefined;
  return `${Math.round(lahteePct)} / 100`;
}

function MetricRow({ label, rating, value }: { label: string; rating: Rating; value?: string }) {
  return (
    <Grid
      alignItems="center"
      borderBottomWidth="1px"
      borderColor="border"
      columnGap={4}
      py={3}
      rowGap={1.5}
      templateColumns={{ base: "1fr", md: "minmax(0, 1fr) 22rem" }}
    >
      <Text as="dt" fontSize="sm" fontWeight="semibold">
        {label}
      </Text>
      <HStack as="dd" gap={{ base: 2.5, md: 4 }} m={0}>
        <HStack align="stretch" flex={1} gap={1.5}>
          <Badge
            bg={rating.bg}
            color={rating.color}
            flexShrink={0}
            fontWeight="semibold"
            justifyContent="center"
            order={rating.level}
            rounded="sm"
            size={{ base: "md", md: "lg" }}
            w={{ base: "8.25rem", md: "9.25rem" }}
          >
            {rating.label}
            {rating.level != null ? (
              <VisuallyHidden>
                , taso {rating.level} / {RATING_LEVELS.length}
              </VisuallyHidden>
            ) : null}
          </Badge>
          {rating.level != null
            ? RATING_LEVELS.filter((level) => level !== rating.level).map((level) => (
                <Box aria-hidden="true" bg="gray.200" flex={1} key={level} order={level} rounded="sm" />
              ))
            : null}
        </HStack>
        {value ? (
          <Text
            color="fg.muted"
            flexShrink={0}
            fontSize="sm"
            fontVariantNumeric="tabular-nums"
            minW="4rem"
            textAlign="right"
            whiteSpace="nowrap"
          >
            {value}
          </Text>
        ) : null}
      </HStack>
    </Grid>
  );
}

function CardStatRow({ label, rating, value }: { label: string; rating: Rating; value?: string }) {
  return (
    <Stack gap={1}>
      <Text color="fg.muted" fontSize="xs">
        {label}
      </Text>
      <HStack align="center" gap={2}>
        <Badge
          bg={rating.bg}
          color={rating.color}
          fontWeight="semibold"
          justifyContent="center"
          rounded="sm"
          size="md"
          w="8.25rem"
        >
          {rating.label}
        </Badge>
        {value ? (
          <Text color="gray.600" fontSize="xs" fontVariantNumeric="tabular-nums">
            {value}
          </Text>
        ) : null}
      </HStack>
    </Stack>
  );
}

export default function AmkPuntariPage() {
  const {
    avopVuosi,
    kulkuVuosi,
    uraVuosi,
    avopKa,
    opetusOpiskeluKa,
    harjoitteluKa,
    lahteeKa,
    tyoVarmuusKa,
    tutkinnot,
  } = useData<AmkPuntariPageData>();

  const defaultDegree = tutkinnot.find((t) => t.nimi === "Sairaanhoitaja (AMK)") ?? tutkinnot[0];
  const [selectedId, setSelectedId] = useState(defaultDegree.id);
  const [search, setSearch] = useState("");
  const [sortStat, setSortStat] = useState<SortStat>("avop");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);

  const selected = tutkinnot.find((t) => t.id === selectedId) ?? defaultDegree;

  const sortedDegrees = useMemo(() => {
    const getVal = (t: AmkTutkinto) => {
      if (sortStat === "work") return t.tyoVarmuus;
      if (sortStat === "dropout") return t.lahteePct;
      return t.avopKa;
    };

    return [...tutkinnot]
      .sort((a, b) => {
        const av = getVal(a);
        const bv = getVal(b);
        if (av == null && bv == null) return b.avopN - a.avopN;
        if (av == null) return 1;
        if (bv == null) return -1;
        return (sortDir === "desc" ? bv - av : av - bv) || b.avopN - a.avopN;
      })
      .map((tutkinto, index) => ({ tutkinto, rank: index + 1 }));
  }, [tutkinnot, sortStat, sortDir]);

  const filteredDegrees = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("fi");
    if (!q) return sortedDegrees;
    return sortedDegrees.filter(({ tutkinto }) => tutkinto.nimi.toLocaleLowerCase("fi").includes(q));
  }, [search, sortedDegrees]);

  const paginatedDegrees = filteredDegrees.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <PageIntro
        description="Vertaa AMK-tutkintoja opiskelijatyytyväisyyden, opetuksen ja harjoittelun laadun, keskeyttämisen sekä työelämähyödyn mukaan."
        title="AMK-puntari"
      />
      <PageContainer align="flex-start">
        <Stack gap={10} width="full">
          <Stack gap={4} width="full">
            <Heading as="h2" size={{ base: "md", md: "lg" }}>
              {selected.nimi}
            </Heading>

            <Stack as="dl" borderColor="border" borderTopWidth="1px" gap={0} m={0} width="full">
              <MetricRow
                label="Opiskelijatyytyväisyys"
                rating={scoreRating(selected.avopKa, avopKa, 0.2)}
                value={`${ratioFormat.format(selected.avopKa)} / 7`}
              />

              <MetricRow
                label="Opetuksen laatu"
                rating={scoreRating(selected.opetusOpiskeluKa, opetusOpiskeluKa, 0.2)}
                value={
                  selected.opetusOpiskeluKa != null ? `${ratioFormat.format(selected.opetusOpiskeluKa)} / 7` : undefined
                }
              />

              <MetricRow
                label="Harjoittelun laatu"
                rating={scoreRating(selected.harjoitteluKa, harjoitteluKa, 0.25)}
                value={selected.harjoitteluKa != null ? `${ratioFormat.format(selected.harjoitteluKa)} / 7` : undefined}
              />
              <MetricRow
                label="Opintojen hyöty työelämässä"
                rating={scoreRating(selected.tyoVarmuus, tyoVarmuusKa, 0.3)}
                value={selected.tyoVarmuus != null ? `${ratioFormat.format(selected.tyoVarmuus)} / 6` : undefined}
              />

              <MetricRow
                label="Opintojen keskeyttäjät tai alanvaihtajat"
                rating={dropoutRating(selected.lahteePct, lahteeKa)}
                value={formatDropoutRatio(selected.lahteePct)}
              />
            </Stack>
          </Stack>

          <Stack gap={4} width="full">
            <Stack align={{ md: "flex-end" }} direction={{ base: "column", md: "row" }} gap={4} width="full">
              <Box flex={1}>
                <SearchInput
                  label="Hae tutkintoa"
                  onChange={(value) => {
                    setSearch(value);
                    setPage(1);
                  }}
                  placeholder="Esim. sairaanhoitaja, insinööri tai medianomi"
                  value={search}
                />
              </Box>
              <HStack align="flex-end" flex={{ md: 1 }} gap={2} maxW={{ md: "22rem" }} width="full">
                <Box flex={1}>
                  <OptionSelect<SortStat>
                    items={SORT_OPTIONS}
                    label="Järjestys"
                    onChange={(value) => {
                      setSortStat(value);
                      setSortDir(value === "dropout" ? "asc" : "desc");
                      setPage(1);
                    }}
                    value={sortStat}
                  />
                </Box>
                <IconButton
                  aria-label={
                    sortDir === "desc" ? "Suurin ensin, käännä nousevaksi" : "Pienin ensin, käännä laskevaksi"
                  }
                  onClick={() => {
                    setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
                    setPage(1);
                  }}
                  size="sm"
                  title={sortDir === "desc" ? "Suurin ensin (vaihda)" : "Pienin ensin (vaihda)"}
                  variant="outline"
                >
                  {sortDir === "desc" ? <HiOutlineSortDescending /> : <HiOutlineSortAscending />}
                </IconButton>
              </HStack>
            </Stack>

            {filteredDegrees.length === 0 ? (
              <Text color="fg.muted" fontSize="sm">
                Ei tuloksia haulle "{search}".
              </Text>
            ) : (
              <>
                <SimpleGrid as="ol" columns={{ base: 1, md: 2 }} gap={4} listStyleType="none" m={0} p={0}>
                  {paginatedDegrees.map(({ tutkinto: t, rank }) => {
                    const isSelected = t.id === selected.id;
                    return (
                      <Box as="li" key={t.id}>
                        <Card.Root
                          _hover={{ borderColor: "accent" }}
                          asChild
                          bg={isSelected ? "bg.muted" : "bg"}
                          borderColor={isSelected ? "accent" : "border"}
                          borderWidth="1px"
                          cursor="pointer"
                          height="full"
                          size="md"
                          width="full"
                        >
                          <button onClick={() => setSelectedId(t.id)} style={{ textAlign: "left" }} type="button">
                            <Card.Body gap={3}>
                              <Stack gap={1}>
                                <Text
                                  color="fg.muted"
                                  fontSize="xs"
                                  fontVariantNumeric="tabular-nums"
                                  fontWeight="bold"
                                >
                                  #{rank}
                                </Text>
                                <Text fontSize="sm" fontWeight="semibold" lineHeight="1.35" textWrap="pretty">
                                  {t.nimi}
                                </Text>
                              </Stack>

                              <Stack gap={3} mt="auto" pt={1}>
                                <CardStatRow
                                  label="Opiskelijatyytyväisyys"
                                  rating={scoreRating(t.avopKa, avopKa, 0.2)}
                                  value={`${ratioFormat.format(t.avopKa)} / 7`}
                                />
                                <CardStatRow
                                  label="Opintojen hyöty työelämässä"
                                  rating={scoreRating(t.tyoVarmuus, tyoVarmuusKa, 0.3)}
                                  value={t.tyoVarmuus != null ? `${ratioFormat.format(t.tyoVarmuus)} / 6` : undefined}
                                />
                                <CardStatRow
                                  label="Opintojen keskeyttäjät tai alanvaihtajat"
                                  rating={dropoutRating(t.lahteePct, lahteeKa)}
                                  value={formatDropoutRatio(t.lahteePct)}
                                />
                              </Stack>
                            </Card.Body>
                          </button>
                        </Card.Root>
                      </Box>
                    );
                  })}
                </SimpleGrid>

                {filteredDegrees.length > PAGE_SIZE ? (
                  <Pagination
                    count={filteredDegrees.length}
                    onPageChange={setPage}
                    page={page}
                    pageSize={PAGE_SIZE}
                    scrollToTop={false}
                  />
                ) : null}
              </>
            )}
          </Stack>

          <Text color="fg.muted" fontSize="xs">
            Lähteet: Opetushallinnon tilastopalvelu Vipunen: AMK-opiskelijapalaute (AVOP {avopVuosi}), AMK-opintojen
            kulku ({kulkuVuosi}) ja AMK-uraseuranta ({uraVuosi}).
          </Text>
        </Stack>
      </PageContainer>
    </>
  );
}
