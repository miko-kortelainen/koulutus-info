export const GRADES = [4, 5, 6, 7, 8, 9, 10] as const;
export type Grade = (typeof GRADES)[number];

export const MIN_SUBJECT_WEIGHT = 1;
export const MAX_SUBJECT_WEIGHT = 4;

export type SubjectGroup = "lukuaine" | "valinnainen_kieli" | "taito_taide";

export interface Subject {
  group: SubjectGroup;
  id: SubjectId;
  label: string;
}

export const SUBJECTS = [
  { group: "lukuaine", id: "aidinkieli", label: "Äidinkieli ja kirjallisuus" },
  { group: "lukuaine", id: "toinen_kotimainen", label: "Toinen kotimainen kieli" },
  { group: "lukuaine", id: "vieras_a1", label: "Vieras kieli (A1)" },
  { group: "lukuaine", id: "matematiikka", label: "Matematiikka" },
  { group: "lukuaine", id: "biologia", label: "Biologia" },
  { group: "lukuaine", id: "maantieto", label: "Maantieto" },
  { group: "lukuaine", id: "fysiikka", label: "Fysiikka" },
  { group: "lukuaine", id: "kemia", label: "Kemia" },
  { group: "lukuaine", id: "terveystieto", label: "Terveystieto" },
  { group: "lukuaine", id: "uskonto_et", label: "Uskonto tai elämänkatsomustieto" },
  { group: "lukuaine", id: "historia", label: "Historia" },
  { group: "lukuaine", id: "yhteiskuntaoppi", label: "Yhteiskuntaoppi" },
  { group: "valinnainen_kieli", id: "vieras_a2", label: "Valinnainen A2-kieli" },
  { group: "valinnainen_kieli", id: "vieras_b2", label: "Valinnainen B2-kieli" },
  { group: "taito_taide", id: "liikunta", label: "Liikunta" },
  { group: "taito_taide", id: "musiikki", label: "Musiikki" },
  { group: "taito_taide", id: "kuvataide", label: "Kuvataide" },
  { group: "taito_taide", id: "kasityo", label: "Käsityö" },
  { group: "taito_taide", id: "kotitalous", label: "Kotitalous" },
] as const;

export type SubjectId = (typeof SUBJECTS)[number]["id"];
export type GradeMap = Partial<Record<SubjectId, Grade>>;
export type WeightMap = Partial<Record<SubjectId, number>>;

export interface CalculatorState {
  firstChoice: boolean;
  grades: GradeMap;
  recentCompletion: boolean;
  weightedLukio: boolean;
  weights: WeightMap;
}

export interface ScoreSummary {
  allAverage: number | null;
  allCount: number;
  artsCount: number;
  artsPoints: number;
  artsTop3Average: number | null;
  artsTop3Count: number;
  completionPoints: number;
  firstChoicePoints: number;
  generalPoints: number;
  hasFailingGrade: boolean;
  lukioAverage: number | null;
  lukioCount: number;
  maxAmmPoints: 32;
  totalAmmPoints: number | null;
}

export const INITIAL_STATE: CalculatorState = {
  firstChoice: true,
  grades: {},
  recentCompletion: true,
  weightedLukio: false,
  weights: {},
};

const VALID_SUBJECT_IDS = new Set<string>(SUBJECTS.map((subject) => subject.id));
const VALID_GRADES = new Set<number>(GRADES);

export function defaultSubjectWeight(group: SubjectGroup): number | null {
  return group === "taito_taide" ? null : 1;
}

export function normalizeWeight(value: number): number | null {
  if (!Number.isFinite(value) || value < MIN_SUBJECT_WEIGHT || value > MAX_SUBJECT_WEIGHT) return null;
  return Math.round(value * 10) / 10;
}

export function parseWeightInput(raw: string): number | null {
  const trimmed = raw.trim().replace(",", ".");
  if (trimmed === "") return null;
  if (!/^[1-4](\.\d?)?$/.test(trimmed)) return null;
  return normalizeWeight(Number(trimmed));
}

function averageInCents(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sum = values.reduce((total, grade) => total + grade, 0);
  // Multiply integer sum by 100 before dividing to avoid floating-point rounding drift on .xx5 boundaries.
  return Math.round((sum * 100) / values.length);
}

/** OKM asetus 699/2017: yleinen koulumenestys (kaikkien aineiden ka -> 0–16 p). */
export function generalPerformancePoints(averageCents: number): number {
  if (averageCents < 550) return 0;
  return Math.min(16, Math.floor((averageCents - 550) / 25) + 1);
}

/** OKM asetus 699/2017: painotettavat arvosanat (3 parhaan taito- ja taideaineen ka -> 0–8 p). */
export function weightedArtsPoints(averageCents: number): number {
  if (averageCents < 600) return 0;
  return Math.min(8, Math.floor((averageCents - 600) / 50) + 1);
}

export function calculateToinenAsteScores(state: CalculatorState): ScoreSummary {
  const artsGrades: Grade[] = [];
  const allGrades: Grade[] = [];
  let lukioWeightedSumTenths = 0;
  let lukioWeightTenthsTotal = 0;
  let lukioCount = 0;

  for (const subject of SUBJECTS) {
    const grade = state.grades[subject.id];
    if (grade === undefined) continue;
    allGrades.push(grade);
    if (subject.group === "taito_taide") {
      artsGrades.push(grade);
    }

    const rawWeight = state.weightedLukio
      ? (state.weights[subject.id] ?? defaultSubjectWeight(subject.group))
      : defaultSubjectWeight(subject.group);
    const weight = rawWeight === null ? null : normalizeWeight(rawWeight);
    const weightTenths = weight === null ? 0 : Math.round(weight * 10);
    if (weightTenths > 0) {
      lukioWeightedSumTenths += grade * weightTenths;
      lukioWeightTenthsTotal += weightTenths;
      lukioCount += 1;
    }
  }

  const top3Arts = [...artsGrades].sort((a, b) => b - a).slice(0, 3);
  const lukioCents =
    lukioWeightTenthsTotal === 0 ? null : Math.round((lukioWeightedSumTenths * 100) / lukioWeightTenthsTotal);
  const allCents = averageInCents(allGrades);
  const artsTop3Cents = averageInCents(top3Arts);

  const generalPoints = allCents === null ? 0 : generalPerformancePoints(allCents);
  const artsPoints = artsTop3Cents === null ? 0 : weightedArtsPoints(artsTop3Cents);
  const completionPoints = state.recentCompletion ? 6 : 0;
  const firstChoicePoints = state.firstChoice ? 2 : 0;

  return {
    allAverage: allCents === null ? null : allCents / 100,
    allCount: allGrades.length,
    artsCount: artsGrades.length,
    artsPoints,
    artsTop3Average: artsTop3Cents === null ? null : artsTop3Cents / 100,
    artsTop3Count: top3Arts.length,
    completionPoints,
    firstChoicePoints,
    generalPoints,
    hasFailingGrade: allGrades.includes(4),
    lukioAverage: lukioCents === null ? null : lukioCents / 100,
    lukioCount,
    maxAmmPoints: 32,
    totalAmmPoints: allGrades.length > 0 ? generalPoints + artsPoints + completionPoints + firstChoicePoints : null,
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export function parseStoredState(raw: string | null): CalculatorState | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== 1 || !isRecord(parsed.grades)) return null;

    const grades: GradeMap = {};
    for (const [key, value] of Object.entries(parsed.grades)) {
      if (VALID_SUBJECT_IDS.has(key) && typeof value === "number" && VALID_GRADES.has(value)) {
        grades[key as SubjectId] = value as Grade;
      }
    }

    const weights: WeightMap = {};
    if (isRecord(parsed.weights)) {
      for (const [key, value] of Object.entries(parsed.weights)) {
        const normalized = typeof value === "number" ? normalizeWeight(value) : null;
        if (VALID_SUBJECT_IDS.has(key) && normalized !== null) {
          weights[key as SubjectId] = normalized;
        }
      }
    }

    return {
      firstChoice: typeof parsed.firstChoice === "boolean" ? parsed.firstChoice : true,
      grades,
      recentCompletion: typeof parsed.recentCompletion === "boolean" ? parsed.recentCompletion : true,
      weightedLukio: typeof parsed.weightedLukio === "boolean" ? parsed.weightedLukio : false,
      weights,
    };
  } catch {
    return null;
  }
}
