import { Box, Button, Stack, Tabs, Text } from "@chakra-ui/react";
import { memo, type SubmitEvent, useEffect, useRef, useState } from "react";
import { HiOutlineCalculator } from "react-icons/hi";
import type { CutoffRound } from "@/config/cutoffRounds";
import AmmForm, {
  type AmmFormErrors,
  type AmmFormState,
  emptyAmmFormState,
  isAmmFormState,
  parseAmmForm,
} from "@/pages/todistusvalintalaskuri/components/AmmForm";
import YoForm from "@/pages/todistusvalintalaskuri/components/YoForm";
import type { Calculation } from "@/pages/todistusvalintalaskuri/lib/scoreResults";
import { recalculateFromGrades } from "@/pages/todistusvalintalaskuri/lib/todistusvalinta/index";
import {
  emptyYoFormState,
  isYoFormState,
  parseYoForm,
  toUniversityGrades,
  type YoFormErrors,
  type YoFormState,
} from "@/pages/todistusvalintalaskuri/lib/yoForm";
import type { ScoreType } from "@/pages/todistusvalintalaskuri/scoreTypes";

interface ScoreFormProps {
  applied?: { mode: ScoreType; yo?: YoFormState; amm?: AmmFormState };
  onModeChange: (selectionMethod: ScoreType) => void;
  onSubmit: (calculation: Calculation) => void;
  round: CutoffRound;
}

interface StoredForms {
  amm?: AmmFormState;
  version: 1;
  yo?: YoFormState;
}

const STORAGE_KEY = "yhteishaku:pistelaskuri";

const SCORE_TYPE_TABS = [
  { id: "yo", label: "YO", value: "Todistusvalinta (YO)" },
  { id: "amm", label: "AMM", value: "Todistusvalinta (AMM)" },
] as const;

const SCORE_TYPE_TAB_ID = {
  "Todistusvalinta (YO)": "yo",
  "Todistusvalinta (AMM)": "amm",
} as const satisfies Record<ScoreType, (typeof SCORE_TYPE_TABS)[number]["id"]>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const readStoredForms = (): Omit<StoredForms, "version"> => {
  if (typeof window === "undefined") return {};

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== 1) return {};

    return {
      amm: isAmmFormState(parsed.amm) ? parsed.amm : undefined,
      yo: isYoFormState(parsed.yo) ? parsed.yo : undefined,
    };
  } catch {
    return {};
  }
};

const writeStoredForms = (next: Omit<StoredForms, "version">) => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, ...readStoredForms(), ...next }));
  } catch {
    // Storage is an optional enhancement; calculation should still succeed if it is unavailable.
  }
};

function ScoreForm({ applied, onModeChange, onSubmit, round }: ScoreFormProps) {
  const [mode, setMode] = useState<ScoreType>("Todistusvalinta (YO)");
  const [yoState, setYoState] = useState(emptyYoFormState());
  const [yoErrors, setYoErrors] = useState<YoFormErrors>({});
  const [ammState, setAmmState] = useState(emptyAmmFormState());
  const [ammErrors, setAmmErrors] = useState<AmmFormErrors>({});
  const [calcError, setCalcError] = useState<string>();
  const [isCalculating, setIsCalculating] = useState(false);
  const isSubmitting = useRef(false);

  useEffect(() => {
    const storedForms = readStoredForms();
    if (storedForms.yo) setYoState(storedForms.yo);
    if (storedForms.amm) setAmmState(storedForms.amm);
  }, []);

  useEffect(() => {
    if (!applied) return;
    setMode(applied.mode);
    if (applied.yo) {
      setYoState(applied.yo);
      setYoErrors({});
    }
    if (applied.amm) {
      setAmmState(applied.amm);
      setAmmErrors({});
    }
    setCalcError(undefined);
  }, [applied]);

  const handleModeChange = (value: string) => {
    const next = SCORE_TYPE_TABS.find((tab) => tab.id === value)?.value;
    if (isCalculating || !next) return;

    setMode(next);
    setYoErrors({});
    setAmmErrors({});
    setCalcError(undefined);
    onModeChange(next);
  };

  const runCalculation = async (build: () => Promise<Calculation>) => {
    isSubmitting.current = true;
    setIsCalculating(true);
    try {
      onSubmit(await build());
      window.sa_event?.("calculate_score");
    } catch (error) {
      setCalcError(error instanceof Error ? error.message : "Todistuspisteiden laskenta epäonnistui.");
    } finally {
      isSubmitting.current = false;
      setIsCalculating(false);
    }
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting.current) return;
    setCalcError(undefined);

    if (mode === "Todistusvalinta (YO)") {
      const result = parseYoForm(yoState);
      if (!("input" in result)) {
        setYoErrors(result.errors);
        return;
      }
      setYoErrors({});
      await runCalculation(async () => {
        const yoGrades = toUniversityGrades(yoState);
        const scored = await recalculateFromGrades({ selectionMethod: "Todistusvalinta (YO)", yoGrades }, round);
        writeStoredForms({ yo: yoState });
        return { ...scored, selectionMethod: "Todistusvalinta (YO)", yoGrades };
      });
      return;
    }

    if (mode === "Todistusvalinta (AMM)") {
      const result = parseAmmForm(ammState);
      if (!("input" in result)) {
        setAmmErrors(result.errors);
        return;
      }
      setAmmErrors({});
      await runCalculation(async () => {
        const ammGrades = result.input;
        const scored = await recalculateFromGrades({ selectionMethod: "Todistusvalinta (AMM)", ammGrades }, round);
        writeStoredForms({ amm: ammState });
        return { ...scored, ammGrades, selectionMethod: "Todistusvalinta (AMM)" };
      });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Tabs.Root onValueChange={({ value }) => handleModeChange(value)} size="sm" value={SCORE_TYPE_TAB_ID[mode]}>
        <Stack>
          <Text fontSize="sm" fontWeight="medium">
            Valintatapa
          </Text>
          <Tabs.List aria-label="Valintatapa" borderRadius="md" borderWidth="1px" width="full">
            {SCORE_TYPE_TABS.map(({ id, label }) => (
              <Tabs.Trigger
                _selected={{ color: "fg.accent" }}
                flex="1"
                fontSize="xs"
                fontWeight="semibold"
                justifyContent="center"
                key={id}
                letterSpacing="wide"
                value={id}
              >
                {label}
              </Tabs.Trigger>
            ))}
            <Tabs.Indicator bg="bg.muted" />
          </Tabs.List>
        </Stack>

        <Box mt={6}>
          <Tabs.Content p={0} value={SCORE_TYPE_TAB_ID["Todistusvalinta (YO)"]}>
            <YoForm
              errors={yoErrors}
              onChange={(state) => {
                setYoState(state);
                setYoErrors({});
                setCalcError(undefined);
              }}
              value={yoState}
            />
          </Tabs.Content>
          <Tabs.Content p={0} value={SCORE_TYPE_TAB_ID["Todistusvalinta (AMM)"]}>
            <AmmForm
              errors={ammErrors}
              onChange={(state) => {
                setAmmState(state);
                setAmmErrors({});
              }}
              value={ammState}
            />
          </Tabs.Content>
          <Box display="flex" justifyContent="flex-end">
            <Button
              _hover={{ bg: "accentFg", color: "bg" }}
              bg="brand"
              boxShadow="0 2px 4px rgba(0, 0, 0, 0.2)"
              color="brand.fg"
              loading={isCalculating}
              mt={6}
              size="md"
              type="submit"
              variant="solid"
              width={{ base: "full", md: "auto" }}
            >
              <HiOutlineCalculator aria-hidden="true" />
              Laske pisteet / näytä koulutukset
            </Button>
          </Box>
          {calcError ? (
            <Text color="fg.error" fontSize="xs" mt={2} role="alert">
              {calcError}
            </Text>
          ) : null}
        </Box>
      </Tabs.Root>
    </form>
  );
}

export default memo(ScoreForm);
