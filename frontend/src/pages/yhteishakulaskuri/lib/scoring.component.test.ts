import { describe, expect, test } from "vitest";
import {
  calculateToinenAsteScores,
  generalPerformancePoints,
  INITIAL_STATE,
  parseStoredState,
  weightedArtsPoints,
} from "@/pages/yhteishakulaskuri/lib/scoring";

describe("generalPerformancePoints", () => {
  test("maps Opintopolku average boundaries to 0–16 points", () => {
    expect(generalPerformancePoints(549)).toBe(0);
    expect(generalPerformancePoints(550)).toBe(1);
    expect(generalPerformancePoints(574)).toBe(1);
    expect(generalPerformancePoints(575)).toBe(2);
    expect(generalPerformancePoints(700)).toBe(7);
    expect(generalPerformancePoints(800)).toBe(11);
    expect(generalPerformancePoints(924)).toBe(15);
    expect(generalPerformancePoints(925)).toBe(16);
    expect(generalPerformancePoints(1000)).toBe(16);
  });
});

describe("weightedArtsPoints", () => {
  test("maps top-3 arts/skills average boundaries to 0–8 points", () => {
    expect(weightedArtsPoints(599)).toBe(0);
    expect(weightedArtsPoints(600)).toBe(1);
    expect(weightedArtsPoints(649)).toBe(1);
    expect(weightedArtsPoints(650)).toBe(2);
    expect(weightedArtsPoints(800)).toBe(5);
    expect(weightedArtsPoints(949)).toBe(7);
    expect(weightedArtsPoints(950)).toBe(8);
    expect(weightedArtsPoints(1000)).toBe(8);
  });
});

describe("calculateToinenAsteScores", () => {
  test("returns null averages and total when no grades are filled", () => {
    const result = calculateToinenAsteScores(INITIAL_STATE);
    expect(result.lukioAverage).toBeNull();
    expect(result.allAverage).toBeNull();
    expect(result.artsTop3Average).toBeNull();
    expect(result.totalAmmPoints).toBeNull();
    expect(result.completionPoints).toBe(6);
    expect(result.firstChoicePoints).toBe(2);
  });

  test("calculates lukio average from lukuaineet + optional languages and picks top 3 arts", () => {
    const result = calculateToinenAsteScores({
      firstChoice: true,
      recentCompletion: true,
      weightedLukio: false,
      weights: {},
      grades: {
        aidinkieli: 8,
        toinen_kotimainen: 8,
        vieras_a1: 9,
        matematiikka: 8,
        biologia: 8,
        maantieto: 8,
        fysiikka: 8,
        kemia: 8,
        terveystieto: 8,
        uskonto_et: 8,
        historia: 8,
        yhteiskuntaoppi: 8,
        vieras_a2: 10,
        liikunta: 9,
        musiikki: 9,
        kuvataide: 8,
        kasityo: 6,
        kotitalous: 6,
      },
    });

    // 13 lukuaineet: sum = 107 -> 107 / 13 = 8.2307... -> 8.23
    expect(result.lukioCount).toBe(13);
    expect(result.lukioAverage).toBe(8.23);
    // All 18 subjects: sum = 145 -> 145 / 18 = 8.055... -> 8.06 -> 11 pts (8.00–8.24)
    expect(result.allCount).toBe(18);
    expect(result.allAverage).toBe(8.06);
    expect(result.generalPoints).toBe(11);
    // Top 3 arts: 9, 9, 8 -> 26 / 3 = 8.666... -> 8.67 -> 6 pts (8.50–8.99)
    expect(result.artsTop3Count).toBe(3);
    expect(result.artsTop3Average).toBe(8.67);
    expect(result.artsPoints).toBe(6);
    // Total: 11 + 6 + 6 + 2 = 25
    expect(result.totalAmmPoints).toBe(25);
    expect(result.hasFailingGrade).toBe(false);
  });

  test("reaches maximum 32 points with top grades and bonuses", () => {
    const result = calculateToinenAsteScores({
      firstChoice: true,
      recentCompletion: true,
      weightedLukio: false,
      weights: {},
      grades: { aidinkieli: 10, liikunta: 10, musiikki: 10, kuvataide: 10 },
    });
    expect(result.generalPoints).toBe(16);
    expect(result.artsPoints).toBe(8);
    expect(result.totalAmmPoints).toBe(32);
  });

  test("flags grade 4 as failing grade and respects unchecked bonuses", () => {
    const result = calculateToinenAsteScores({
      firstChoice: false,
      recentCompletion: false,
      weightedLukio: false,
      weights: {},
      grades: { matematiikka: 4, liikunta: 6 },
    });
    expect(result.hasFailingGrade).toBe(true);
    expect(result.completionPoints).toBe(0);
    expect(result.firstChoicePoints).toBe(0);
    expect(result.generalPoints).toBe(0);
    expect(result.artsPoints).toBe(1);
    expect(result.totalAmmPoints).toBe(1);
  });

  test("applies decimal subject weights to lukio average when weightedLukio is enabled without changing amm points", () => {
    const result = calculateToinenAsteScores({
      firstChoice: true,
      recentCompletion: true,
      weightedLukio: true,
      weights: { matematiikka: 1.2, musiikki: 2 },
      grades: { aidinkieli: 7, matematiikka: 10, musiikki: 9 },
    });

    // Weighted lukio: (7*1 + 10*1.2 + 9*2) / (1 + 1.2 + 2) = 37 / 4.2 = 8.8095... -> 8.81
    expect(result.lukioAverage).toBe(8.81);
    expect(result.lukioCount).toBe(3);
    // Unweighted all average for amm: (7 + 10 + 9) / 3 = 8.67 -> 13 pts
    expect(result.allAverage).toBe(8.67);
    expect(result.generalPoints).toBe(13);
  });
});

describe("parseStoredState", () => {
  test("restores valid v1 state and ignores invalid entries", () => {
    const parsed = parseStoredState(
      JSON.stringify({
        version: 1,
        firstChoice: false,
        recentCompletion: true,
        weightedLukio: true,
        weights: { matematiikka: 1.2, unknown: 2, fysiikka: 5, kemia: 0.5 },
        grades: { matematiikka: 9, unknown: 10, historia: 11 },
      }),
    );
    expect(parsed).toEqual({
      firstChoice: false,
      recentCompletion: true,
      weightedLukio: true,
      weights: { matematiikka: 1.2 },
      grades: { matematiikka: 9 },
    });
    expect(parseStoredState("not json")).toBeNull();
    expect(parseStoredState(JSON.stringify({ version: 2, grades: {} }))).toBeNull();
  });
});
