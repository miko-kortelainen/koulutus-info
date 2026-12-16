import {
  Accordion,
  Alert,
  Box,
  Button,
  Card,
  Checkbox,
  Flex,
  Heading,
  Input,
  Link,
  Separator,
  Stack,
  Stat,
  Table,
  Text,
} from "@chakra-ui/react";
import { useEffect, useMemo, useState } from "react";
import { HiOutlineAdjustments, HiOutlineTrash } from "react-icons/hi";
import LukiotCta from "@/components/LukiotCta";
import OptionSelect from "@/components/OptionSelect";
import PageContainer from "@/layout/PageContainer";
import PageIntro from "@/layout/PageIntro";
import {
  type CalculatorState,
  calculateToinenAsteScores,
  defaultSubjectWeight,
  GRADES,
  type Grade,
  INITIAL_STATE,
  parseStoredState,
  parseWeightInput,
  SUBJECTS,
  type Subject,
  type SubjectId,
} from "@/pages/yhteishakulaskuri/lib/scoring";

const STORAGE_KEY = "yhteishaku:toinen-aste-pistelaskuri";

const AVERAGE_FORMAT = new Intl.NumberFormat("fi-FI", {
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

const LUKUAINEET = SUBJECTS.filter((subject) => subject.group === "lukuaine");
const VALINNAISET_KIELET = SUBJECTS.filter((subject) => subject.group === "valinnainen_kieli");
const TAITO_TAIDE = SUBJECTS.filter((subject) => subject.group === "taito_taide");

const EMPTY_GRADE = "none";
const GRADE_OPTIONS: readonly { label: string; value: string }[] = [
  { label: "–", value: EMPTY_GRADE },
  ...[...GRADES].reverse().map((grade) => ({ label: String(grade), value: String(grade) })),
];

const WEIGHT_INPUT_PATTERN = /^([1-4]([.,]\d?)?)?$/;

function formatWeight(value: number | null): string {
  return value === null ? "" : String(value).replace(".", ",");
}

function formatAverage(value: number | null): string {
  return value === null ? "–" : AVERAGE_FORMAT.format(value);
}

function readStoredState(): CalculatorState | null {
  if (typeof window === "undefined") return null;
  try {
    return parseStoredState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

function writeStoredState(state: CalculatorState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, ...state }));
  } catch {
    // Storage is optional; the calculator works without persistence.
  }
}

function SubjectGradeRow({
  onGradeChange,
  onWeightBlur,
  onWeightChange,
  selected,
  showWeight,
  subject,
  weightInput,
}: {
  onGradeChange: (id: SubjectId, value: string) => void;
  onWeightBlur: (id: SubjectId) => void;
  onWeightChange: (id: SubjectId, raw: string) => void;
  selected?: Grade;
  showWeight: boolean;
  subject: Subject;
  weightInput: string;
}) {
  return (
    <Flex
      align="center"
      borderBottomWidth={{ base: "0", sm: "1px" }}
      borderColor="border"
      gap={2}
      py={{ base: 0, sm: 2.5 }}
      width="full"
    >
      <Text flex={1} fontSize="sm" fontWeight="medium" minW={0}>
        {subject.label}
      </Text>
      <Box flexShrink={0} width="4rem">
        <OptionSelect
          ariaLabel={`${subject.label} arvosana`}
          items={GRADE_OPTIONS}
          onChange={(value) => onGradeChange(subject.id, value)}
          size="sm"
          value={selected === undefined ? EMPTY_GRADE : String(selected)}
        />
      </Box>
      {showWeight ? (
        <Input
          aria-label={`${subject.label} painokerroin`}
          flexShrink={0}
          fontVariantNumeric="tabular-nums"
          inputMode="decimal"
          onBlur={() => onWeightBlur(subject.id)}
          onChange={(event) => onWeightChange(subject.id, event.target.value)}
          placeholder={subject.group === "taito_taide" ? "–" : "1"}
          px={1}
          size="sm"
          textAlign="center"
          value={weightInput}
          width="2.5rem"
        />
      ) : null}
    </Flex>
  );
}

function SubjectGroupSection({
  collapsible = false,
  description,
  grades,
  onGradeChange,
  onWeightBlur,
  onWeightChange,
  showWeight,
  subjects,
  title,
  weightDrafts,
  weights,
}: {
  collapsible?: boolean;
  description?: string;
  grades: CalculatorState["grades"];
  onGradeChange: (id: SubjectId, value: string) => void;
  onWeightBlur: (id: SubjectId) => void;
  onWeightChange: (id: SubjectId, raw: string) => void;
  showWeight: boolean;
  subjects: readonly Subject[];
  title: string;
  weightDrafts: Partial<Record<SubjectId, string>>;
  weights: CalculatorState["weights"];
}) {
  const columnLabels = (
    <>
      <Text color="fg.muted" flexShrink={0} fontSize="xs" textAlign="center" width="4rem">
        Arvosana
      </Text>
      {showWeight ? (
        <Text color="fg.muted" flexShrink={0} fontSize="xs" textAlign="center" width="2.5rem">
          Kerroin
        </Text>
      ) : null}
    </>
  );

  const rows = (
    <Stack borderColor="border" borderTopWidth={{ base: "0", sm: "1px" }} gap={{ base: 2.5, sm: 0 }}>
      {subjects.map((subject) => (
        <SubjectGradeRow
          key={subject.id}
          onGradeChange={onGradeChange}
          onWeightBlur={onWeightBlur}
          onWeightChange={onWeightChange}
          selected={grades[subject.id]}
          showWeight={showWeight}
          subject={subject}
          weightInput={
            weightDrafts[subject.id] ?? formatWeight(weights[subject.id] ?? defaultSubjectWeight(subject.group))
          }
        />
      ))}
    </Stack>
  );

  if (collapsible) {
    return (
      <Accordion.Root collapsible size="md" width="full">
        <Accordion.Item value={title}>
          <Heading as="h2" size="md">
            <Accordion.ItemTrigger py={4}>
              <Text flex="1" fontWeight="semibold" textAlign="start">
                {title}
              </Text>
              <Accordion.ItemIndicator />
            </Accordion.ItemTrigger>
          </Heading>
          <Accordion.ItemContent>
            <Accordion.ItemBody pb={6}>
              <Stack gap={2} width="full">
                {description ? (
                  <Text color="fg.muted" fontSize="sm" textWrap="pretty">
                    {description}
                  </Text>
                ) : null}
                <Flex gap={2} justify="flex-end" width="full">
                  {columnLabels}
                </Flex>
                {rows}
              </Stack>
            </Accordion.ItemBody>
          </Accordion.ItemContent>
        </Accordion.Item>
      </Accordion.Root>
    );
  }

  return (
    <Stack as="section" gap={2} width="full">
      {description ? (
        <Stack gap={1}>
          <Heading as="h2" size="md">
            {title}
          </Heading>
          <Text color="fg.muted" fontSize="sm" textWrap="pretty">
            {description}
          </Text>
          <Flex gap={2} justify="flex-end" width="full">
            {columnLabels}
          </Flex>
        </Stack>
      ) : (
        <Flex align="baseline" gap={2} width="full">
          <Heading as="h2" flex={1} size="md">
            {title}
          </Heading>
          {columnLabels}
        </Flex>
      )}
      {rows}
    </Stack>
  );
}

export default function ToinenAstePistelaskuriPage() {
  const [state, setState] = useState<CalculatorState>(INITIAL_STATE);
  const [weightDrafts, setWeightDrafts] = useState<Partial<Record<SubjectId, string>>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = readStoredState();
    if (stored) setState(stored);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeStoredState(state);
  }, [hydrated, state]);

  const summary = useMemo(() => calculateToinenAsteScores(state), [state]);

  const handleGradeChange = (id: SubjectId, value: string) => {
    setState((prev) => {
      const nextGrades = { ...prev.grades };
      if (value === EMPTY_GRADE) {
        delete nextGrades[id];
      } else {
        nextGrades[id] = Number(value) as Grade;
      }
      return { ...prev, grades: nextGrades };
    });
  };

  const handleWeightChange = (id: SubjectId, raw: string) => {
    if (!WEIGHT_INPUT_PATTERN.test(raw)) return;
    const parsed = parseWeightInput(raw);
    if (raw !== "" && parsed === null) return;
    setWeightDrafts((prev) => ({ ...prev, [id]: raw }));
    if (raw === "") {
      const subject = SUBJECTS.find((item) => item.id === id);
      if (subject?.group === "taito_taide") {
        setState((prev) => {
          const nextWeights = { ...prev.weights };
          delete nextWeights[id];
          return { ...prev, weights: nextWeights };
        });
      }
      return;
    }
    if (parsed !== null) {
      setState((prev) => ({ ...prev, weights: { ...prev.weights, [id]: parsed } }));
    }
  };

  const handleWeightBlur = (id: SubjectId) => {
    setWeightDrafts((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleClearGrades = () => {
    setState((prev) => ({ ...prev, grades: {}, weights: {} }));
    setWeightDrafts({});
  };

  const hasInputs = summary.allCount > 0 || Object.keys(state.weights).length > 0;

  const activeWeights = useMemo(() => {
    if (!state.weightedLukio) return [];
    return SUBJECTS.flatMap((subject) => {
      const weight = state.weights[subject.id];
      if (weight === undefined || weight === defaultSubjectWeight(subject.group)) return [];
      return [{ id: subject.id, label: subject.label, weight }];
    });
  }, [state.weightedLukio, state.weights]);

  return (
    <>
      <PageIntro
        description="Laske peruskoulun päättötodistuksen keskiarvosi lukioon ja valintapisteesi ammatilliseen koulutukseen."
        title="Yhteishakulaskuri 2027"
      />
      <PageContainer align="flex-start">
        <Stack align="start" direction={{ base: "column", md: "row" }} gap={6} width="full">
          <Stack flex={1} gap={6} minW={0} width="full">
            <Flex align="center" gap={4} justify="space-between" width="full" wrap="wrap">
              {hasInputs ? (
                <Button onClick={handleClearGrades} size={{ base: "2xs", sm: "xs" }} type="button" variant="outline">
                  <HiOutlineTrash aria-hidden="true" />
                  Tyhjennä arvosanat
                </Button>
              ) : null}
              <Button
                aria-pressed={state.weightedLukio}
                bg={state.weightedLukio ? "brand" : undefined}
                color={state.weightedLukio ? "brand.fg" : undefined}
                ml="auto"
                onClick={() => setState((prev) => ({ ...prev, weightedLukio: !prev.weightedLukio }))}
                size={{ base: "2xs", sm: "xs" }}
                type="button"
                variant={state.weightedLukio ? "solid" : "outline"}
              >
                <HiOutlineAdjustments aria-hidden="true" />
                Näytä painokertoimet
              </Button>
            </Flex>

            <SubjectGroupSection
              grades={state.grades}
              onGradeChange={handleGradeChange}
              onWeightBlur={handleWeightBlur}
              onWeightChange={handleWeightChange}
              showWeight={state.weightedLukio}
              subjects={LUKUAINEET}
              title="Lukuaineet"
              weightDrafts={weightDrafts}
              weights={state.weights}
            />

            <SubjectGroupSection
              grades={state.grades}
              onGradeChange={handleGradeChange}
              onWeightBlur={handleWeightBlur}
              onWeightChange={handleWeightChange}
              showWeight={state.weightedLukio}
              subjects={TAITO_TAIDE}
              title="Taito- ja taideaineet"
              weightDrafts={weightDrafts}
              weights={state.weights}
            />

            <SubjectGroupSection
              collapsible
              description="Täytä vain, jos todistuksessasi on valinnainen A2- tai B2-kieli."
              grades={state.grades}
              onGradeChange={handleGradeChange}
              onWeightBlur={handleWeightBlur}
              onWeightChange={handleWeightChange}
              showWeight={state.weightedLukio}
              subjects={VALINNAISET_KIELET}
              title="Valinnaiset kielet"
              weightDrafts={weightDrafts}
              weights={state.weights}
            />
          </Stack>

          <Stack
            aria-live="polite"
            gap={4}
            position={{ md: "sticky" }}
            top={{ md: 6 }}
            width={{ base: "full", md: "22rem" }}
          >
            {summary.hasFailingGrade ? (
              <Alert.Root size="sm" status="warning">
                <Alert.Indicator />
                <Alert.Description fontSize="xs">
                  Hylätty arvosana (4) estää perusopetuksen päättötodistuksen saamisen. Korota arvosana vähintään 5:een
                  ennen hakua.
                </Alert.Description>
              </Alert.Root>
            ) : null}

            <Card.Root size="md" width="full">
              <Card.Body gap={4}>
                <Heading as="h2" size="sm">
                  Lukio
                </Heading>

                <Stat.Root>
                  <Stat.Label color="fg.muted" fontSize="xs">
                    Lukuaineiden keskiarvo
                  </Stat.Label>
                  <Stat.ValueText fontSize="3xl" fontVariantNumeric="tabular-nums" fontWeight="bold">
                    {formatAverage(summary.lukioAverage)}
                  </Stat.ValueText>
                  {summary.allAverage !== null ? (
                    <Stat.HelpText color="fg.muted" fontSize="xs" fontVariantNumeric="tabular-nums">
                      Kaikkien aineiden keskiarvo {formatAverage(summary.allAverage)}
                    </Stat.HelpText>
                  ) : null}
                </Stat.Root>
                {activeWeights.length > 0 ? (
                  <Stack gap={0} width="full">
                    <Separator />
                    <Table.Root aria-label="Lukion painokertoimet" size="sm" variant="line">
                      <Table.Body>
                        {activeWeights.map((item, index) => {
                          const isLast = index === activeWeights.length - 1;
                          return (
                            <Table.Row bg="transparent" key={item.id}>
                              <Table.Cell borderBottomWidth={isLast ? "0" : undefined} px={0}>
                                <Text fontSize="xs" fontWeight="medium">
                                  {item.label}
                                </Text>
                              </Table.Cell>
                              <Table.Cell
                                borderBottomWidth={isLast ? "0" : undefined}
                                fontVariantNumeric="tabular-nums"
                                px={0}
                                textAlign="end"
                              >
                                {formatWeight(item.weight)}×
                              </Table.Cell>
                            </Table.Row>
                          );
                        })}
                      </Table.Body>
                    </Table.Root>
                  </Stack>
                ) : null}
                <LukiotCta fullWidth />
              </Card.Body>
            </Card.Root>

            <Card.Root size="md" width="full">
              <Card.Body gap={4}>
                <Heading as="h2" size="sm">
                  Ammatillinen koulutus
                </Heading>

                <Stat.Root>
                  <Stat.Label color="fg.muted" fontSize="xs">
                    Valintapisteet yhteensä
                  </Stat.Label>
                  <Stat.ValueText fontSize="3xl" fontVariantNumeric="tabular-nums" fontWeight="bold">
                    {summary.totalAmmPoints === null ? "–" : `${summary.totalAmmPoints} / ${summary.maxAmmPoints} p`}
                  </Stat.ValueText>
                </Stat.Root>

                <Separator />

                <Table.Root aria-label="Ammatillisen koulutuksen pisteiden erittely" size="sm" variant="line">
                  <Table.Body>
                    <Table.Row bg="transparent">
                      <Table.Cell px={0}>
                        <Text fontSize="xs" fontWeight="medium">
                          1. hakutoive
                        </Text>
                      </Table.Cell>
                      <Table.Cell fontVariantNumeric="tabular-nums" px={0} textAlign="end">
                        {summary.firstChoicePoints} / 2 p
                      </Table.Cell>
                    </Table.Row>

                    <Table.Row bg="transparent">
                      <Table.Cell px={0}>
                        <Text fontSize="xs" fontWeight="medium">
                          Yleinen koulumenestys
                        </Text>
                      </Table.Cell>
                      <Table.Cell fontVariantNumeric="tabular-nums" px={0} textAlign="end">
                        {summary.allAverage === null ? "–" : `${summary.generalPoints} / 16 p`}
                      </Table.Cell>
                    </Table.Row>

                    <Table.Row bg="transparent">
                      <Table.Cell px={0}>
                        <Text fontSize="xs" fontWeight="medium">
                          Painotettavat arvosanat
                        </Text>
                      </Table.Cell>
                      <Table.Cell fontVariantNumeric="tabular-nums" px={0} textAlign="end">
                        {summary.artsTop3Average === null ? "–" : `${summary.artsPoints} / 8 p`}
                      </Table.Cell>
                    </Table.Row>

                    <Table.Row bg="transparent">
                      <Table.Cell borderBottomWidth="0" px={0}>
                        <Text fontSize="xs" fontWeight="medium">
                          Perusopetus / valmentava
                        </Text>
                      </Table.Cell>
                      <Table.Cell borderBottomWidth="0" fontVariantNumeric="tabular-nums" px={0} textAlign="end">
                        {summary.completionPoints} / 6 p
                      </Table.Cell>
                    </Table.Row>
                  </Table.Body>
                </Table.Root>

                <Separator />

                <Stack gap={3} width="full">
                  <Checkbox.Root
                    alignItems="flex-start"
                    checked={state.firstChoice}
                    onCheckedChange={({ checked }) => setState((prev) => ({ ...prev, firstChoice: checked === true }))}
                    size="sm"
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    <Checkbox.Label fontSize="xs" fontWeight="normal" lineHeight="short">
                      Koulutus on 1. hakutoiveeni (+2 p)
                    </Checkbox.Label>
                  </Checkbox.Root>

                  <Checkbox.Root
                    alignItems="flex-start"
                    checked={state.recentCompletion}
                    onCheckedChange={({ checked }) =>
                      setState((prev) => ({ ...prev, recentCompletion: checked === true }))
                    }
                    size="sm"
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    <Checkbox.Label fontSize="xs" fontWeight="normal" lineHeight="short">
                      Perusopetus tai tietty valmentava koulutus suoritettu hakuvuonna tai sitä edeltävänä vuonna (+6 p)
                    </Checkbox.Label>
                  </Checkbox.Root>
                </Stack>
              </Card.Body>
            </Card.Root>
          </Stack>
        </Stack>

        <Text color="fg.muted" fontSize="xs" mt={2} textWrap="pretty">
          Katso tarkemmat valintaperusteet{" "}
          <Link
            href="https://opintopolku.fi/konfo/fi/sivu/perusopetuksen-jalkeisen-koulutuksen-yhteishaun-valintaperusteet"
            rel="noopener noreferrer"
            target="_blank"
            textDecoration="underline"
          >
            Opintopolusta
          </Link>
          .
        </Text>
        <Text color="fg.muted" fontSize="xs" textWrap="pretty">
          Löysitkö virheen? Ilmoita siitä{" "}
          <Link href="/palaute/" textDecoration="underline">
            täällä
          </Link>
          .
        </Text>
      </PageContainer>
    </>
  );
}
