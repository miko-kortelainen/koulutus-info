const TIERS = [
  { maxExclusive: 1, label: "Matala", bg: "tier.lowBg", color: "tier.fg" },
  { maxExclusive: 2, label: "Keskiverto", bg: "tier.mediumBg", color: "tier.fg" },
  { maxExclusive: Infinity, label: "Korkea", bg: "tier.highBg", color: "tier.fg" },
] as const;

export const getTier = (ratio: number) => TIERS.find((t) => ratio < t.maxExclusive) ?? TIERS[TIERS.length - 1];

/** Lower limits of levels 2–8, in first-choice applicants per place. Steps widen upwards so top level stays rare. */
const PAINE_LIMITS = [0.5, 0.75, 1, 1.5, 2, 3, 5];

export const PAINE_LEVELS = PAINE_LIMITS.length + 1;

export const getPaineLevel = (ratio: number) => 1 + PAINE_LIMITS.filter((limit) => ratio >= limit).length;

export const getHakijapaine = (entry: { aloituspaikatLkm: number | null; ensisijaisetHakijatLkm: number | null }) =>
  entry.aloituspaikatLkm && entry.ensisijaisetHakijatLkm != null && entry.ensisijaisetHakijatLkm >= 5
    ? entry.ensisijaisetHakijatLkm / entry.aloituspaikatLkm
    : null;

export const numberFormat = new Intl.NumberFormat("fi-FI");
export const ratioFormat = new Intl.NumberFormat("fi-FI", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const percentFormat = new Intl.NumberFormat("fi-FI", { style: "percent", maximumFractionDigits: 1 });

export const getSisaanpaasyprosentti = (valitutLkm: number | null, kaikkiHakijatLkm: number | null) =>
  valitutLkm != null && kaikkiHakijatLkm != null && valitutLkm >= 5 && kaikkiHakijatLkm >= 5
    ? valitutLkm / kaikkiHakijatLkm
    : null;

export const formatSisaanpaasyprosentti = (valitutLkm: number | null, kaikkiHakijatLkm: number | null) => {
  const percentage = getSisaanpaasyprosentti(valitutLkm, kaikkiHakijatLkm);
  return percentage != null ? percentFormat.format(percentage) : "–";
};

// null is missing data; Vipunen masks published counts under 5
export const formatCount = (n: number | null) => {
  if (n == null) return "–";
  if (n < 5) return "alle 5";
  return numberFormat.format(n);
};
