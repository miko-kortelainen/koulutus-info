import fs from "node:fs";

interface RawAvopJson {
  vuosi: number;
  kaikki: { n: number; ka: number };
  nimikkeet: { nimi: string; ala: number; n: number; ka: number }[];
  ryhmat: string[];
  kysymykset: { ryhma: number; teksti: string }[];
  tulokset: { koulu: number; nimike: number; n: number; ka: number; kysymykset: (number | null)[] }[];
}

interface RawUraseurantaJson {
  vuosi: number;
  kaikki: { n: number; ka: number };
  kysymykset: string[];
  nimikkeet: ({ n: number; ka: number; kysymykset: (number | null)[] } | null)[];
}

interface RawKulkuJson {
  vuosi: string;
  kaikki: { n: number };
  sarakkeet: string[];
  nimikkeet: ({ n: number; arvot: (number | null)[] } | null)[];
}

export interface AvopKysymysMeta {
  ryhma: string;
  teksti: string;
}

export interface AmkTutkinto {
  id: string;
  nimi: string;
  avopN: number;
  avopKa: number;
  avopSija: number;
  opetusOpiskeluKa: number | null;
  harjoitteluKa: number | null;
  avopKysymysArvot: (number | null)[];
  kulkuN: number | null;
  pysyyPct: number | null;
  lahteePct: number | null;
  keskeyttaaPct: number | null;
  kulkuSija: number | null;
  kulkuArvot: (number | null)[] | null;
  uraN: number | null;
  tyoVarmuus: number | null;
  tyoSija: number | null;
  uraTyytyvaisyys: number | null;
  uraSija: number | null;
  uraKysymysArvot: (number | null)[] | null;
}

export interface AmkKokemuksetPageData {
  avopVuosi: number;
  kulkuVuosi: string;
  uraVuosi: number;
  avopKa: number;
  opetusOpiskeluKa: number;
  harjoitteluKa: number;
  lahteeKa: number;
  tyoVarmuusKa: number;
  uraTyytyvaisyysKa: number;
  avopMaara: number;
  kulkuMaara: number;
  uraMaara: number;
  avopKysymykset: AvopKysymysMeta[];
  kulkuSarakkeet: string[];
  uraKysymykset: string[];
  tutkinnot: AmkTutkinto[];
}

const round1 = (value: number) => Math.round(value * 10) / 10;
const round2 = (value: number) => Math.round(value * 100) / 100;

function meanOf(values: (number | null)[]): number | null {
  const valid = values.filter((v): v is number => v != null);
  if (valid.length === 0) return null;
  return round2(valid.reduce((sum, v) => sum + v, 0) / valid.length);
}

function weightedMean(pairs: { value: number | null; weight: number }[]): number | null {
  let sum = 0;
  let weight = 0;
  for (const pair of pairs) {
    if (pair.value == null || pair.weight <= 0) continue;
    sum += pair.value * pair.weight;
    weight += pair.weight;
  }
  return weight > 0 ? round2(sum / weight) : null;
}

function assignRanks<T>(items: T[], getScore: (item: T) => number | null, getWeight: (item: T) => number) {
  const ranked = items
    .map((item, idx) => ({ idx, score: getScore(item), weight: getWeight(item) }))
    .filter((entry): entry is { idx: number; score: number; weight: number } => entry.score != null)
    .sort((a, b) => b.score - a.score || b.weight - a.weight);

  const map = new Map<number, number>();
  ranked.forEach((entry, position) => {
    map.set(entry.idx, position + 1);
  });
  return map;
}

export const data = (): AmkKokemuksetPageData => {
  const base = `${process.cwd()}/public/data/amk-kokemukset`;
  const avop = JSON.parse(fs.readFileSync(`${base}/opiskelijapalaute.json`, "utf-8")) as RawAvopJson;
  const ura = JSON.parse(fs.readFileSync(`${base}/uraseuranta.json`, "utf-8")) as RawUraseurantaJson;
  const kulku = JSON.parse(fs.readFileSync(`${base}/opintojen-kulku.json`, "utf-8")) as RawKulkuJson;

  const avopRowsByNimike = new Map<number, RawAvopJson["tulokset"]>();
  for (const row of avop.tulokset) {
    const list = avopRowsByNimike.get(row.nimike);
    if (list) list.push(row);
    else avopRowsByNimike.set(row.nimike, [row]);
  }

  const satisfactionQIdx = avop.kysymykset.findIndex((q) => avop.ryhmat[q.ryhma] === "Opiskelutyytyväisyys");
  const opetusOpiskeluQIdxs = avop.kysymykset
    .map((q, idx) => (avop.ryhmat[q.ryhma] === "Opetus" || avop.ryhmat[q.ryhma] === "Opiskelu" ? idx : -1))
    .filter((idx) => idx >= 0);
  const harjoitteluQIdxs = avop.kysymykset
    .map((q, idx) => (avop.ryhmat[q.ryhma] === "Harjoittelu" ? idx : -1))
    .filter((idx) => idx >= 0);

  const raw = avop.nimikkeet.map((nimike, index) => {
    const avopRows = avopRowsByNimike.get(index) ?? [];
    const avopKysymysArvot = avop.kysymykset.map((_, qIdx) => {
      const avg = weightedMean(avopRows.map((row) => ({ value: row.kysymykset[qIdx] ?? null, weight: row.n })));
      return avg != null ? round1(avg) : null;
    });
    const opiskelutyytyvaisyys = satisfactionQIdx >= 0 ? avopKysymysArvot[satisfactionQIdx] : null;
    const opetusOpiskeluAvg = meanOf(opetusOpiskeluQIdxs.map((idx) => avopKysymysArvot[idx] ?? null));
    const harjoitteluAvg = meanOf(harjoitteluQIdxs.map((idx) => avopKysymysArvot[idx] ?? null));

    const u = ura.nimikkeet[index] ?? null;
    const k = kulku.nimikkeet[index] ?? null;
    const tyoVarmuus = u ? meanOf([u.kysymykset[0], u.kysymykset[1], u.kysymykset[2]]) : null;
    const uraTyytyvaisyys = u?.kysymykset[9] ?? null;

    const stayedCount = k && k.arvot[0] != null && k.arvot[1] != null ? k.arvot[0] + k.arvot[1] : null;
    const pysyyPct = k && k.n > 0 && stayedCount != null ? round1((stayedCount / k.n) * 100) : null;
    const lahteePct = pysyyPct != null ? round1(100 - pysyyPct) : null;
    const dropCounts = k ? k.arvot.slice(4, 7) : [];
    const keskeyttaaPct =
      k && k.n > 0 && dropCounts.length === 3 && dropCounts.every((v): v is number => v != null)
        ? round1((dropCounts.reduce((sum, v) => sum + v, 0) / k.n) * 100)
        : null;

    const opiskelutyytyvaisyysVal = opiskelutyytyvaisyys ?? nimike.ka;
    const opetusVal = opetusOpiskeluAvg != null ? round1(opetusOpiskeluAvg) : null;
    const harjoitteluVal = harjoitteluAvg != null ? round1(harjoitteluAvg) : null;

    return {
      id: String(index),
      nimi: nimike.nimi,
      avopN: nimike.n,
      avopKa: opiskelutyytyvaisyysVal,
      opetusOpiskeluKa: opetusVal,
      harjoitteluKa: harjoitteluVal,
      avopKysymysArvot,
      kulkuN: k?.n ?? null,
      pysyyPct,
      lahteePct,
      keskeyttaaPct,
      kulkuArvot: k?.arvot ?? null,
      uraN: u?.n ?? null,
      tyoVarmuus,
      uraTyytyvaisyys,
      uraKysymysArvot: u?.kysymykset ?? null,
    };
  });

  const avopRanks = assignRanks(
    raw,
    (t) => t.avopKa,
    (t) => t.avopN,
  );
  const kulkuRanks = assignRanks(
    raw,
    (t) => t.pysyyPct,
    (t) => t.kulkuN ?? 0,
  );
  const tyoRanks = assignRanks(
    raw,
    (t) => t.tyoVarmuus,
    (t) => t.uraN ?? 0,
  );
  const uraRanks = assignRanks(
    raw,
    (t) => t.uraTyytyvaisyys,
    (t) => t.uraN ?? 0,
  );

  const tutkinnot: AmkTutkinto[] = raw.map((item, idx) => ({
    ...item,
    avopSija: avopRanks.get(idx) ?? raw.length,
    kulkuSija: kulkuRanks.get(idx) ?? null,
    tyoSija: tyoRanks.get(idx) ?? null,
    uraSija: uraRanks.get(idx) ?? null,
  }));

  return {
    avopVuosi: avop.vuosi,
    kulkuVuosi: kulku.vuosi,
    uraVuosi: ura.vuosi,
    avopKa: weightedMean(tutkinnot.map((t) => ({ value: t.avopKa, weight: t.avopN }))) ?? avop.kaikki.ka,
    opetusOpiskeluKa:
      weightedMean(tutkinnot.map((t) => ({ value: t.opetusOpiskeluKa, weight: t.avopN }))) ?? avop.kaikki.ka,
    harjoitteluKa: weightedMean(tutkinnot.map((t) => ({ value: t.harjoitteluKa, weight: t.avopN }))) ?? avop.kaikki.ka,
    lahteeKa: round1(weightedMean(tutkinnot.map((t) => ({ value: t.lahteePct, weight: t.kulkuN ?? 0 }))) ?? 0),
    tyoVarmuusKa: weightedMean(tutkinnot.map((t) => ({ value: t.tyoVarmuus, weight: t.uraN ?? 0 }))) ?? 0,
    uraTyytyvaisyysKa: weightedMean(tutkinnot.map((t) => ({ value: t.uraTyytyvaisyys, weight: t.uraN ?? 0 }))) ?? 0,
    avopMaara: tutkinnot.length,
    kulkuMaara: kulkuRanks.size,
    uraMaara: tyoRanks.size,
    avopKysymykset: avop.kysymykset.map((q) => ({ ryhma: avop.ryhmat[q.ryhma] ?? "", teksti: q.teksti })),
    kulkuSarakkeet: kulku.sarakkeet,
    uraKysymykset: ura.kysymykset,
    tutkinnot,
  };
};
