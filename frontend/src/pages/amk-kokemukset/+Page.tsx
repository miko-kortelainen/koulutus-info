import { Box, Button, Card, Flex, Heading, HStack, IconButton, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import { type ReactNode, useMemo, useState } from "react";
import { HiOutlineSortAscending, HiOutlineSortDescending } from "react-icons/hi";
import { useData } from "vike-react/useData";
import OptionSelect from "@/components/OptionSelect";
import Pagination from "@/components/Pagination";
import SearchInput from "@/components/SearchInput";
import PageContainer from "@/layout/PageContainer";
import PageIntro from "@/layout/PageIntro";
import { numberFormat, ratioFormat } from "@/lib/statistics";
import type { AmkKokemuksetPageData, AmkTutkinto } from "@/pages/amk-kokemukset/+data";

type DetailSection = "avop" | "opetus" | "harjoittelu" | "kulku" | "ura";
type SortStat = "avop" | "work" | "dropout";
type SortDir = "desc" | "asc";

const PAGE_SIZE = 6;

const SORT_OPTIONS: { label: string; value: SortStat }[] = [
  { label: "Opiskelijatyytyväisyys", value: "avop" },
  { label: "Opintojen hyöty työelämässä", value: "work" },
  { label: "Opintojen keskeyttäminen", value: "dropout" },
];

const scorePct = (value: number, max: number) => Math.max(0, Math.min(100, ((value - 1) / (max - 1)) * 100));
const dropoutBarPct = (lahteePct: number) => Math.max(8, Math.min(100, (lahteePct / 18) * 100));

function studyColor(score: number, avg: number) {
  if (score >= avg) return "brand";
  if (score >= avg - 0.2) return "viz.ylituotos";
  return "tier.highBg";
}

function retentionColor(lahteePct: number, avg: number) {
  if (lahteePct <= avg + 1) return "brand";
  if (lahteePct <= avg + 3) return "viz.ylituotos";
  return "tier.highBg";
}

function workColor(score: number, avg: number) {
  if (score >= avg) return "brand";
  if (score >= avg - 0.3) return "viz.ylituotos";
  return "tier.highBg";
}

function MetricCard({
  eyebrow,
  value,
  meta,
  barColor,
  barPct,
  isOpen,
  onToggle,
  disabled,
  children,
}: {
  eyebrow: string;
  value: string;
  meta?: string;
  barColor: string;
  barPct: number | null;
  isOpen: boolean;
  onToggle: () => void;
  disabled?: boolean;
  children?: ReactNode;
}) {
  const insideFill = barPct != null && barPct >= 40;
  const valueColor = insideFill && barColor === "tier.highBg" ? "tier.fg" : "text";

  return (
    <Stack bg="bg.panel" borderRadius="md" gap={2.5} px={{ base: 2, md: 4 }} py={{ base: 3, md: 4 }}>
      <Flex align="baseline" flexWrap="wrap" gap={2} justify="space-between">
        <Text color="fg.muted" fontSize="xs" fontWeight="semibold">
          {eyebrow}
        </Text>
        {meta ? (
          <Text color="fg.muted" fontSize="xs" fontVariantNumeric="tabular-nums">
            {meta}
          </Text>
        ) : null}
      </Flex>
      <Box bg="gray.200" borderRadius="sm" h="8" overflow="hidden" position="relative" width="full">
        {barPct == null ? null : <Box aria-hidden bg={barColor} h="100%" width={`${barPct}%`} />}
        <Flex
          align="center"
          h="100%"
          justify={insideFill ? "flex-start" : "flex-end"}
          left={0}
          pointerEvents="none"
          position="absolute"
          px={3}
          top={0}
          width="100%"
        >
          <Text color={valueColor} fontSize="sm" fontVariantNumeric="tabular-nums" fontWeight="bold">
            {value}
          </Text>
        </Flex>
      </Box>
      {disabled ? null : (
        <Button alignSelf="flex-start" onClick={onToggle} size="2xs" variant={isOpen ? "solid" : "outline"}>
          {isOpen ? "Piilota tarkemmat tiedot" : "Näytä tarkemmat tiedot"}
        </Button>
      )}
      {isOpen && children ? (
        <Stack bg="bg.muted" borderRadius="sm" display={{ base: "flex", md: "none" }} gap={2} mt={0.5} p={2.5}>
          {children}
        </Stack>
      ) : null}
    </Stack>
  );
}

function QuestionBarRow({
  text,
  value,
  max,
  color,
}: {
  text: string;
  value: number | null;
  max: 6 | 7;
  color: string;
}) {
  return (
    <Stack gap={{ base: 0.5, md: 1 }}>
      <Flex align="baseline" gap={2} justify="space-between">
        <Text fontSize={{ base: "2xs", md: "xs" }} lineHeight="1.35" textWrap="pretty">
          {text}
        </Text>
        <Text
          flexShrink={0}
          fontSize={{ base: "2xs", md: "xs" }}
          fontVariantNumeric="tabular-nums"
          fontWeight="semibold"
        >
          {value == null ? "–" : `${ratioFormat.format(value)} / ${max}`}
        </Text>
      </Flex>
      <Box bg="gray.200" borderRadius="full" h={{ base: "4px", md: "5px" }} overflow="hidden" width="full">
        {value == null ? null : <Box bg={color} borderRadius="full" h="100%" width={`${scorePct(value, max)}%`} />}
      </Box>
    </Stack>
  );
}

export default function AmkKokemuksetPage() {
  const {
    avopVuosi,
    kulkuVuosi,
    uraVuosi,
    avopKa,
    opetusOpiskeluKa,
    harjoitteluKa,
    lahteeKa,
    tyoVarmuusKa,
    avopKysymykset,
    kulkuSarakkeet,
    uraKysymykset,
    tutkinnot,
  } = useData<AmkKokemuksetPageData>();

  const defaultDegree = tutkinnot.find((t) => t.nimi === "Sairaanhoitaja (AMK)") ?? tutkinnot[0];
  const [selectedId, setSelectedId] = useState(defaultDegree.id);
  const [search, setSearch] = useState("");
  const [openDetail, setOpenDetail] = useState<DetailSection | null>(null);
  const [sortStat, setSortStat] = useState<SortStat>("avop");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);

  const selected = tutkinnot.find((t) => t.id === selectedId) ?? defaultDegree;

  const searchMatches = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("fi");
    if (!q) return [];
    return tutkinnot.filter((t) => t.nimi.toLocaleLowerCase("fi").includes(q)).slice(0, 8);
  }, [search, tutkinnot]);

  const sortedDegrees = useMemo(() => {
    const getVal = (t: AmkTutkinto) => {
      if (sortStat === "work") return t.tyoVarmuus;
      if (sortStat === "dropout") return t.lahteePct;
      return t.avopKa;
    };

    return [...tutkinnot].sort((a, b) => {
      const av = getVal(a);
      const bv = getVal(b);
      if (av == null && bv == null) return b.avopN - a.avopN;
      if (av == null) return 1;
      if (bv == null) return -1;
      return (sortDir === "desc" ? bv - av : av - bv) || b.avopN - a.avopN;
    });
  }, [tutkinnot, sortStat, sortDir]);

  const paginatedDegrees = sortedDegrees.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const avopGroups = useMemo(() => {
    const groups: { ryhma: string; items: { index: number; teksti: string }[] }[] = [];
    for (const [index, q] of avopKysymykset.entries()) {
      const existing = groups.find((g) => g.ryhma === q.ryhma);
      if (existing) existing.items.push({ index, teksti: q.teksti });
      else groups.push({ ryhma: q.ryhma, items: [{ index, teksti: q.teksti }] });
    }
    return groups;
  }, [avopKysymykset]);

  const studyBarColor = studyColor(selected.avopKa, avopKa);
  const opetusBarColor =
    selected.opetusOpiskeluKa != null ? studyColor(selected.opetusOpiskeluKa, opetusOpiskeluKa) : "bg.muted";
  const harjoitteluBarColor =
    selected.harjoitteluKa != null ? studyColor(selected.harjoitteluKa, harjoitteluKa) : "bg.muted";
  const retentionBarColor = selected.lahteePct != null ? retentionColor(selected.lahteePct, lahteeKa) : "bg.muted";
  const workBarColor = selected.tyoVarmuus != null ? workColor(selected.tyoVarmuus, tyoVarmuusKa) : "bg.muted";

  const selectDegree = (id: string) => {
    setSelectedId(id);
    setSearch("");
  };

  const toggleDetail = (section: DetailSection) => {
    setOpenDetail((prev) => (prev === section ? null : section));
  };

  const renderDetailContent = (section: DetailSection) => {
    if (section === "avop") {
      return (
        <>
          <Text color="fg.muted" fontSize={{ base: "2xs", md: "xs" }}>
            Lähde: Vipunen – AVOP ({avopVuosi})
          </Text>
          {avopGroups
            .filter((group) => group.ryhma === "Opiskelutyytyväisyys")
            .flatMap((group) => group.items)
            .map((item) => (
              <QuestionBarRow
                color="brand"
                key={item.teksti}
                max={7}
                text={item.teksti}
                value={selected.avopKysymysArvot[item.index] ?? null}
              />
            ))}
        </>
      );
    }
    if (section === "opetus") {
      return (
        <>
          <Text color="fg.muted" fontSize={{ base: "2xs", md: "xs" }}>
            Lähde: Vipunen – AVOP ({avopVuosi})
          </Text>
          <SimpleGrid columns={{ base: 1, md: 2 }} gap={{ base: 2, md: 3 }}>
            {avopGroups
              .filter((group) => group.ryhma === "Opetus" || group.ryhma === "Opiskelu")
              .flatMap((group) => group.items)
              .map((item) => (
                <QuestionBarRow
                  color="brand"
                  key={item.teksti}
                  max={7}
                  text={item.teksti}
                  value={selected.avopKysymysArvot[item.index] ?? null}
                />
              ))}
          </SimpleGrid>
        </>
      );
    }
    if (section === "harjoittelu") {
      return (
        <>
          <Text color="fg.muted" fontSize={{ base: "2xs", md: "xs" }}>
            Lähde: Vipunen – AVOP ({avopVuosi})
          </Text>
          <SimpleGrid columns={{ base: 1, md: 2 }} gap={{ base: 2, md: 3 }}>
            {avopGroups
              .filter((group) => group.ryhma === "Harjoittelu")
              .flatMap((group) => group.items)
              .map((item) => (
                <QuestionBarRow
                  color="brand"
                  key={item.teksti}
                  max={7}
                  text={item.teksti}
                  value={selected.avopKysymysArvot[item.index] ?? null}
                />
              ))}
          </SimpleGrid>
        </>
      );
    }
    if (section === "ura" && selected.uraKysymysArvot) {
      return (
        <>
          <Text color="fg.muted" fontSize={{ base: "2xs", md: "xs" }}>
            Lähde: Vipunen – AMK-uraseuranta ({uraVuosi})
          </Text>
          <SimpleGrid columns={{ base: 1, md: 2 }} gap={{ base: 2, md: 3 }}>
            {uraKysymykset.map((text, idx) => (
              <QuestionBarRow
                color="viz.school"
                key={text}
                max={6}
                text={text}
                value={selected.uraKysymysArvot?.[idx] ?? null}
              />
            ))}
          </SimpleGrid>
        </>
      );
    }
    if (section === "kulku" && selected.kulkuArvot && selected.kulkuN) {
      return (
        <>
          <Text color="fg.muted" fontSize={{ base: "2xs", md: "xs" }}>
            Tilanteen muutos lukuvuoden aikana. Lähde: Vipunen ({kulkuVuosi})
          </Text>
          <SimpleGrid columns={{ base: 1, md: 2 }} gap={{ base: 2, md: 3 }}>
            {kulkuSarakkeet.map((label, idx) => {
              const count = selected.kulkuArvot?.[idx] ?? null;
              const pct = count != null && selected.kulkuN ? (count / selected.kulkuN) * 100 : null;
              return (
                <Stack gap={{ base: 0.5, md: 1 }} key={label}>
                  <Flex align="baseline" gap={2} justify="space-between">
                    <Text fontSize={{ base: "2xs", md: "xs" }} lineHeight="1.35">
                      {label}
                    </Text>
                    <Text
                      flexShrink={0}
                      fontSize={{ base: "2xs", md: "xs" }}
                      fontVariantNumeric="tabular-nums"
                      fontWeight="semibold"
                    >
                      {count == null || pct == null
                        ? "alle 5"
                        : `${ratioFormat.format(pct)} % (${numberFormat.format(count)})`}
                    </Text>
                  </Flex>
                  <Box bg="gray.200" borderRadius="full" h={{ base: "4px", md: "5px" }} overflow="hidden" width="full">
                    {pct == null ? null : (
                      <Box bg={idx <= 1 ? "brand" : "viz.ylituotos"} borderRadius="full" h="100%" width={`${pct}%`} />
                    )}
                  </Box>
                </Stack>
              );
            })}
          </SimpleGrid>
        </>
      );
    }
    return null;
  };

  const row1Detail =
    openDetail === "avop" || openDetail === "opetus" || openDetail === "harjoittelu"
      ? renderDetailContent(openDetail)
      : null;
  const row2Detail = openDetail === "ura" || openDetail === "kulku" ? renderDetailContent(openDetail) : null;

  return (
    <>
      <PageIntro
        description="Katso, viihtyvätkö opiskelijat opinnoissa, pysyvätkö he mukana ja onko tutkinnosta hyötyä töissä."
        title="Miltä AMK-tutkinnot oikeasti tuntuvat?"
      />
      <PageContainer align="flex-start">
        <Stack gap={10} width="full">
          <Stack gap={4} width="full">
            <Stack gap={2}>
              <SearchInput
                label="Valitse kiinnostava AMK-tutkinto"
                onChange={setSearch}
                placeholder="Kirjoita esim. sairaanhoitaja, insinööri tai medianomi"
                value={search}
              />

              {search.trim().length > 0 ? (
                searchMatches.length > 0 ? (
                  <Flex flexWrap="wrap" gap={2}>
                    {searchMatches.map((t) => (
                      <Button
                        key={t.id}
                        onClick={() => {
                          setSelectedId(t.id);
                          setSearch("");
                        }}
                        size="xs"
                        variant={t.id === selected.id ? "solid" : "outline"}
                      >
                        {t.nimi}
                      </Button>
                    ))}
                  </Flex>
                ) : (
                  <Text color="fg.muted" fontSize="xs">
                    Ei osumia haulle "{search}".
                  </Text>
                )
              ) : null}
            </Stack>

            <Card.Root size="md" width="full">
              <Card.Body gap={5} px={{ base: 3, md: 6 }}>
                <Heading as="h2" px={{ base: 2, md: 4 }} size={{ base: "md", md: "lg" }}>
                  {selected.nimi}
                </Heading>

                <SimpleGrid alignItems="start" columns={{ base: 1, md: 3 }} gap={4}>
                  <MetricCard
                    barColor={studyBarColor}
                    barPct={scorePct(selected.avopKa, 7)}
                    eyebrow="Opiskelijatyytyväisyys"
                    isOpen={openDetail === "avop"}
                    onToggle={() => toggleDetail("avop")}
                    value={`${ratioFormat.format(selected.avopKa)} / 7`}
                  >
                    {renderDetailContent("avop")}
                  </MetricCard>

                  <MetricCard
                    barColor={opetusBarColor}
                    barPct={selected.opetusOpiskeluKa != null ? scorePct(selected.opetusOpiskeluKa, 7) : null}
                    disabled={selected.opetusOpiskeluKa == null}
                    eyebrow="Opetuksen laatu"
                    isOpen={openDetail === "opetus"}
                    onToggle={() => toggleDetail("opetus")}
                    value={
                      selected.opetusOpiskeluKa != null ? `${ratioFormat.format(selected.opetusOpiskeluKa)} / 7` : "–"
                    }
                  >
                    {renderDetailContent("opetus")}
                  </MetricCard>

                  <MetricCard
                    barColor={harjoitteluBarColor}
                    barPct={selected.harjoitteluKa != null ? scorePct(selected.harjoitteluKa, 7) : null}
                    disabled={selected.harjoitteluKa == null}
                    eyebrow="Harjoittelun laatu"
                    isOpen={openDetail === "harjoittelu"}
                    onToggle={() => toggleDetail("harjoittelu")}
                    value={selected.harjoitteluKa != null ? `${ratioFormat.format(selected.harjoitteluKa)} / 7` : "–"}
                  >
                    {renderDetailContent("harjoittelu")}
                  </MetricCard>
                </SimpleGrid>

                {row1Detail ? (
                  <Stack
                    bg="bg.muted"
                    borderRadius="md"
                    display={{ base: "none", md: "flex" }}
                    gap={2.5}
                    mx={{ md: 4 }}
                    p={4}
                  >
                    {row1Detail}
                  </Stack>
                ) : null}

                <SimpleGrid alignItems="start" columns={{ base: 1, md: 2 }} gap={4}>
                  <MetricCard
                    barColor={workBarColor}
                    barPct={selected.tyoVarmuus != null ? scorePct(selected.tyoVarmuus, 6) : null}
                    disabled={selected.uraKysymysArvot == null}
                    eyebrow="Opintojen hyöty työelämässä"
                    isOpen={openDetail === "ura"}
                    meta={selected.tyoVarmuus != null ? "5 v jälkeen" : undefined}
                    onToggle={() => toggleDetail("ura")}
                    value={selected.tyoVarmuus != null ? `${ratioFormat.format(selected.tyoVarmuus)} / 6` : "–"}
                  >
                    {renderDetailContent("ura")}
                  </MetricCard>

                  <MetricCard
                    barColor={retentionBarColor}
                    barPct={selected.lahteePct != null ? dropoutBarPct(selected.lahteePct) : null}
                    disabled={selected.kulkuArvot == null}
                    eyebrow="Opintojen keskeyttäminen"
                    isOpen={openDetail === "kulku"}
                    meta={selected.lahteePct != null ? "keskeyttää tai vaihtaa alaa" : undefined}
                    onToggle={() => toggleDetail("kulku")}
                    value={selected.lahteePct != null ? `${ratioFormat.format(selected.lahteePct)} %` : "–"}
                  >
                    {renderDetailContent("kulku")}
                  </MetricCard>
                </SimpleGrid>

                {row2Detail ? (
                  <Stack
                    bg="bg.muted"
                    borderRadius="md"
                    display={{ base: "none", md: "flex" }}
                    gap={2.5}
                    mx={{ md: 4 }}
                    p={4}
                  >
                    {row2Detail}
                  </Stack>
                ) : null}
              </Card.Body>
            </Card.Root>
          </Stack>

          <Stack gap={4} width="full">
            <HStack align="flex-end" gap={2} maxW={{ md: "22rem" }} width="full">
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
                aria-label={sortDir === "desc" ? "Suurin ensin, käännä nousevaksi" : "Pienin ensin, käännä laskevaksi"}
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

            <SimpleGrid as="ol" columns={{ base: 1, md: 2 }} gap={4} listStyleType="none" m={0} p={0}>
              {paginatedDegrees.map((t, index) => {
                const isSelected = t.id === selected.id;
                const rank = (page - 1) * PAGE_SIZE + index + 1;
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
                      <button onClick={() => selectDegree(t.id)} style={{ textAlign: "left" }} type="button">
                        <Card.Body gap={3}>
                          <Stack gap={1}>
                            <Text color="fg.muted" fontSize="xs" fontVariantNumeric="tabular-nums" fontWeight="bold">
                              #{rank}
                            </Text>
                            <Text fontSize="sm" fontWeight="semibold" lineHeight="1.35" textWrap="pretty">
                              {t.nimi}
                            </Text>
                          </Stack>

                          <Stack gap={2.5} mt="auto" pt={1}>
                            <Stack gap={1}>
                              <Flex align="baseline" justify="space-between">
                                <Text color="fg.muted" fontSize="xs">
                                  Opiskelijatyytyväisyys
                                </Text>
                                <Text fontSize="xs" fontVariantNumeric="tabular-nums" fontWeight="semibold">
                                  {ratioFormat.format(t.avopKa)} / 7
                                </Text>
                              </Flex>
                              <Box bg="bg.muted" borderRadius="full" h="6px" overflow="hidden" width="full">
                                <Box
                                  bg={studyColor(t.avopKa, avopKa)}
                                  borderRadius="full"
                                  h="100%"
                                  width={`${scorePct(t.avopKa, 7)}%`}
                                />
                              </Box>
                            </Stack>

                            <Stack gap={1}>
                              <Flex align="baseline" justify="space-between">
                                <Text color="fg.muted" fontSize="xs">
                                  Opintojen hyöty työelämässä
                                </Text>
                                <Text fontSize="xs" fontVariantNumeric="tabular-nums" fontWeight="semibold">
                                  {t.tyoVarmuus != null ? `${ratioFormat.format(t.tyoVarmuus)} / 6` : "–"}
                                </Text>
                              </Flex>
                              <Box bg="bg.muted" borderRadius="full" h="6px" overflow="hidden" width="full">
                                {t.tyoVarmuus == null ? null : (
                                  <Box
                                    bg={workColor(t.tyoVarmuus, tyoVarmuusKa)}
                                    borderRadius="full"
                                    h="100%"
                                    width={`${scorePct(t.tyoVarmuus, 6)}%`}
                                  />
                                )}
                              </Box>
                            </Stack>

                            <Stack gap={1}>
                              <Flex align="baseline" justify="space-between">
                                <Text color="fg.muted" fontSize="xs">
                                  Opintojen keskeyttäminen
                                </Text>
                                <Text fontSize="xs" fontVariantNumeric="tabular-nums" fontWeight="semibold">
                                  {t.lahteePct != null ? `${ratioFormat.format(t.lahteePct)} %` : "–"}
                                </Text>
                              </Flex>
                              <Box bg="bg.muted" borderRadius="full" h="6px" overflow="hidden" width="full">
                                {t.lahteePct == null ? null : (
                                  <Box
                                    bg={retentionColor(t.lahteePct, lahteeKa)}
                                    borderRadius="full"
                                    h="100%"
                                    width={`${dropoutBarPct(t.lahteePct)}%`}
                                  />
                                )}
                              </Box>
                            </Stack>
                          </Stack>
                        </Card.Body>
                      </button>
                    </Card.Root>
                  </Box>
                );
              })}
            </SimpleGrid>

            <Pagination
              count={sortedDegrees.length}
              onPageChange={setPage}
              page={page}
              pageSize={PAGE_SIZE}
              scrollToTop={false}
            />
          </Stack>

          <Text color="fg.muted" fontSize="xs">
            Arviot perustuvat Vipusen AMK-opiskelijapalautteeseen ({avopVuosi}), opintojen kulku -tilastoon (
            {kulkuVuosi}) ja AMK-uraseurantaan ({uraVuosi}, 5 v valmistumisesta).
          </Text>
        </Stack>
      </PageContainer>
    </>
  );
}
