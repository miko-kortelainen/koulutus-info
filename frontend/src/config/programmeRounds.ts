import { CURRENT_PROGRAMME_ROUND, PROGRAMME_ROUNDS } from "@/generated/dataManifest";

export type ProgrammeRound = (typeof PROGRAMME_ROUNDS)[number];
export { CURRENT_PROGRAMME_ROUND, PROGRAMME_ROUNDS };

export function programmeRoundLabel(round: ProgrammeRound) {
  const [year, season, wave] = round.split("_");
  if (season === "syksy") {
    return `Syksyn yhteishaku ${year}`;
  }
  return wave ? `Kevään ${wave}. yhteishaku ${year}` : `Kevään yhteishaku ${year}`;
}

export const PROGRAMME_ROUND_OPTIONS = PROGRAMME_ROUNDS.map((round) => ({
  label: programmeRoundLabel(round),
  value: round,
}));
