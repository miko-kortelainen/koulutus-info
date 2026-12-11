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
  nimikkeet: ({ n: number; ka: number; kysymykset: (number | null)[] } | null)[];
}

interface RawKulkuJson {
  vuosi: string;
  kaikki: { n: number };
  nimikkeet: ({ n: number; arvot: (number | null)[] } | null)[];
}

export interface AmkTutkinto {
  id: string;
  nimi: string;
  avopN: number;
  avopKa: number;
  opetusOpiskeluKa: number | null;
  harjoitteluKa: number | null;
  kulkuN: number | null;
  lahteePct: number | null;
  uraN: number | null;
  tyoVarmuus: number | null;
  kokonaisarvio: number | null;
}

export interface AmkPuntariPageData {
  avopVuosi: number;
  kulkuVuosi: string;
  uraVuosi: number;
  avopKa: number;
  opetusOpiskeluKa: number;
  harjoitteluKa: number;
  lahteeKa: number;
  tyoVarmuusKa: number;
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

function overallScore(tutkinto: Omit<AmkTutkinto, "kokonaisarvio">): number | null {
  const { avopKa, opetusOpiskeluKa, harjoitteluKa, tyoVarmuus, lahteePct } = tutkinto;
  if (opetusOpiskeluKa == null || harjoitteluKa == null || tyoVarmuus == null || lahteePct == null) return null;

  const experience = (avopKa + opetusOpiskeluKa + harjoitteluKa) / 3;
  const experienceScore = ((experience - 1) / 6) * 100;
  const workScore = ((tyoVarmuus - 1) / 5) * 100;
  const retentionScore = 100 - lahteePct;
  return round1((experienceScore + workScore + retentionScore) / 3);
}

export const data = (): AmkPuntariPageData => {
  const base = `${process.cwd()}/public/data/amk-puntari`;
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

  const tutkinnot: AmkTutkinto[] = avop.nimikkeet.map((nimike, index) => {
    const avopRows = avopRowsByNimike.get(index) ?? [];
    const qAvg = (qIdx: number) => {
      const avg = weightedMean(avopRows.map((row) => ({ value: row.kysymykset[qIdx] ?? null, weight: row.n })));
      return avg != null ? round1(avg) : null;
    };

    const opiskelutyytyvaisyys = satisfactionQIdx >= 0 ? qAvg(satisfactionQIdx) : null;
    const opetusAvg = meanOf(opetusOpiskeluQIdxs.map(qAvg));
    const harjoitteluAvg = meanOf(harjoitteluQIdxs.map(qAvg));

    const u = ura.nimikkeet[index] ?? null;
    const k = kulku.nimikkeet[index] ?? null;
    const tyoVarmuus = u ? meanOf([u.kysymykset[0], u.kysymykset[1], u.kysymykset[2]]) : null;

    const stayedCount = k && k.arvot[0] != null && k.arvot[1] != null ? k.arvot[0] + k.arvot[1] : null;
    const lahteePct = k && k.n > 0 && stayedCount != null ? round1(100 - (stayedCount / k.n) * 100) : null;

    const tutkinto = {
      id: String(index),
      nimi: nimike.nimi,
      avopN: nimike.n,
      avopKa: opiskelutyytyvaisyys ?? nimike.ka,
      opetusOpiskeluKa: opetusAvg != null ? round1(opetusAvg) : null,
      harjoitteluKa: harjoitteluAvg != null ? round1(harjoitteluAvg) : null,
      kulkuN: k?.n ?? null,
      lahteePct,
      uraN: u?.n ?? null,
      tyoVarmuus,
    };
    return { ...tutkinto, kokonaisarvio: overallScore(tutkinto) };
  });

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
    tutkinnot,
  };
};
