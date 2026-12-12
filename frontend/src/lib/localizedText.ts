import type { LanguageStrings, ToteutusEntry } from "@/types.gen";

export function localizedText(value: LanguageStrings, fallback = "virheellinen nimi"): string {
  return value.fi || value.en || value.sv || fallback;
}

export function programmeTitle(entry: ToteutusEntry): string {
  const title = localizedText(entry.toteutusNimi);
  return entry.toimipaikka ? `${title} (${entry.toimipaikka})` : title;
}
