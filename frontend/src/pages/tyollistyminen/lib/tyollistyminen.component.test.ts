import { expect, test } from "vitest";
import type { TutkintoPalkkaItem } from "@/api/dataValidation";
import { filterAndSortDegrees } from "@/pages/tyollistyminen/lib/tyollistyminen";

const degreeItems: TutkintoPalkkaItem[] = [
  {
    koodi: "772101",
    nimi: "Lääketieteen lisensiaatti",
    ala: "Terveys- ja hyvinvointialat",
    taso: "ylempi",
    mediaaniPalkka: 4418,
  },
  {
    koodi: "671101",
    nimi: "Sairaanhoitaja",
    ala: "Terveys- ja hyvinvointialat",
    taso: "amk",
    mediaaniPalkka: 2708,
    tyollisyys1v: 92.9,
  },
  {
    koodi: "750701",
    nimi: "Insinööri, tuotantotalous",
    ala: "Tekniikan alat",
    taso: "yamk",
    mediaaniPalkka: 4132,
    tyollisyys1v: 92,
  },
];

const empty = new Set<string>();

test("filters and sorts degree salaries", () => {
  expect(filterAndSortDegrees(degreeItems, "", empty, empty, "palkka-desc").map((item) => item.koodi)).toEqual([
    "772101",
    "750701",
    "671101",
  ]);
  expect(filterAndSortDegrees(degreeItems, "", empty, empty, "palkka-asc").map((item) => item.koodi)).toEqual([
    "671101",
    "750701",
    "772101",
  ]);
  expect(filterAndSortDegrees(degreeItems, "", empty, empty, "tyollisyys-1v").map((item) => item.koodi)).toEqual([
    "671101",
    "750701",
    "772101",
  ]);
  expect(filterAndSortDegrees(degreeItems, "", empty, empty, "a-o").map((item) => item.koodi)).toEqual([
    "750701",
    "772101",
    "671101",
  ]);
  expect(filterAndSortDegrees(degreeItems, "", empty, empty, "o-a").map((item) => item.koodi)).toEqual([
    "671101",
    "772101",
    "750701",
  ]);
  expect(
    filterAndSortDegrees(
      degreeItems,
      "",
      new Set(["Terveys- ja hyvinvointialat"]),
      new Set(["amk"]),
      "palkka-desc",
    ).map((item) => item.koodi),
  ).toEqual(["671101"]);
  expect(filterAndSortDegrees(degreeItems, "sairaanhoitaja", empty, empty, "palkka-desc").map((i) => i.koodi)).toEqual([
    "671101",
  ]);
});
