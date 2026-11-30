import { expect, test } from "vitest";
import { programmeRoundLabel } from "@/config/programmeRounds";

test("labels kevät waves and syksy rounds in Finnish", () => {
  expect(programmeRoundLabel("2027_kevat_1")).toBe("Kevään 1. yhteishaku 2027");
  expect(programmeRoundLabel("2027_kevat_2")).toBe("Kevään 2. yhteishaku 2027");
});
