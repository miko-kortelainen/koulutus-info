import { readdirSync, statSync, writeFileSync } from "node:fs";
import {
  cutoffAlaNames,
  cutoffSchoolNames,
  feedbackSchoolNames,
  lukioKuntaNames,
  lukioSchoolNames,
  programmeDataFile,
  schoolNames,
} from "@/api/serverData";
import { PROGRAMME_ROUNDS } from "@/config/programmeRounds";
import { CURRENT_YEAR } from "@/config/yearOptions";
import { slugify } from "@/lib/slug";
import { guides } from "@/pages/oppaat/guides";

const latestModifiedDate = (files: string[]): string | undefined => {
  if (files.length === 0) return undefined;
  return new Date(Math.max(...files.map((file) => statSync(`public/data/${file}`).mtimeMs))).toISOString().slice(0, 10);
};

const cutoffFiles = readdirSync("public/data/pisterajat")
  .filter((file) => file.endsWith(".json"))
  .map((file) => `pisterajat/${file}`);
const lukioKeskiarvotFiles = readdirSync("public/data/pisterajat/lukio")
  .filter((file) => file.endsWith(".json"))
  .map((file) => `pisterajat/lukio/${file}`);
const yoPisterajatFiles = readdirSync("public/data/pisterajat/yo-kirjotukset")
  .filter((file) => file.endsWith(".json"))
  .map((file) => `pisterajat/yo-kirjotukset/${file}`);
const currentStatisticsFile = `hakijamäärät/hakijamaarat-${CURRENT_YEAR.replace("_", "-")}.json`;
const feedbackFiles = ["opiskelijapalaute/amk-palaute.json", "opiskelijapalaute/yliopisto-palaute.json"];
const cutoffsLastmod = latestModifiedDate(cutoffFiles);
const lukioKeskiarvotLastmod = latestModifiedDate(lukioKeskiarvotFiles);
const yoPisterajatLastmod = latestModifiedDate(yoPisterajatFiles);
const feedbackLastmod = latestModifiedDate(feedbackFiles);
const statisticsLastmod = latestModifiedDate([currentStatisticsFile]);
const profiliLastmod = latestModifiedDate(
  readdirSync("public/data/hakijaprofiili")
    .filter((file) => file.endsWith(".json"))
    .map((file) => `hakijaprofiili/${file}`),
);
const programmeFiles = PROGRAMME_ROUNDS.map(programmeDataFile);
const programmesLastmod = latestModifiedDate([...programmeFiles, ...cutoffFiles]);
const schoolsLastmod = latestModifiedDate([
  "schools.json",
  ...programmeFiles,
  currentStatisticsFile,
  ...cutoffFiles,
  ...feedbackFiles,
]);

const hubPaths = new Set([
  "/todistusvalintalaskuri/",
  "/pisterajat/",
  "/lukiot/",
  "/yo-pisterajat/",
  "/hakijamaarat/korkeakoulut/",
  "/hakijamaarat/toinen-aste/",
  "/koulutukset/",
  "/oppaat/",
]);
const utilityPaths = new Set(["/asenna/", "/tietosuojaseloste/"]);
const guideLastmods = new Map(guides.map((guide) => [`/oppaat/${guide.slug}/`, guide.updated]));

const priorityFor = (path: string) => {
  if (path === "/") return "1.0";
  if (hubPaths.has(path)) return "0.9";
  if (utilityPaths.has(path)) return "0.4";
  if (path === "/ukk/" || path === "/ennakointi/" || path === "/tyollistyminen/") return "0.6";
  if (
    (path.startsWith("/koulut/") && path !== "/koulut/") ||
    path.startsWith("/pisterajat/") ||
    (path.startsWith("/lukiot/") && path !== "/lukiot/")
  ) {
    return "0.7";
  }
  return "0.8";
};

const lastmodFor = (path: string) => {
  if (path === "/hakijamaarat/korkeakoulut/" || path === "/trendit/") return statisticsLastmod;
  if (path === "/hakijamaarat/toinen-aste/") {
    return latestModifiedDate(
      readdirSync("public/data/toinen-aste")
        .filter((file) => file.endsWith(".json"))
        .map((file) => `toinen-aste/${file}`),
    );
  }
  if (path === "/hakijaprofiili/") return profiliLastmod ?? statisticsLastmod;
  if (path === "/koulutukset/") return programmesLastmod;
  if (path.endsWith("/opiskelijapalautteet/")) return feedbackLastmod;
  if (path === "/todistusvalintalaskuri/" || path.startsWith("/pisterajat/") || path.endsWith("/pisterajat/")) {
    return cutoffsLastmod;
  }
  if (path === "/lukiot/" || path.startsWith("/lukiot/")) return lukioKeskiarvotLastmod;
  if (path === "/yo-pisterajat/") return yoPisterajatLastmod;
  if (path === "/koulut/" || path.startsWith("/koulut/")) return schoolsLastmod;
  if (path === "/ennakointi/") {
    return latestModifiedDate(["ennakointi/koulutustarpeet.json"]);
  }
  if (path === "/tyollistyminen/") {
    return latestModifiedDate([
      "tyollistyminen/tyollistyminen-2024.json",
      "tyollistyminen/koulutusalojen-palkat-2024.json",
      "tyollistyminen/ammattien-palkat-2024.json",
    ]);
  }
  return guideLastmods.get(path);
};

const paths = [
  "/",
  "/asenna/",
  "/hakijalle/",
  "/opolle/",
  "/hakijamaarat/korkeakoulut/",
  "/hakijamaarat/toinen-aste/",
  "/hakijaprofiili/",
  "/koulutukset/",
  "/polkuopinnot/",
  "/todistusvalintalaskuri/",
  "/pisterajat/",
  ...cutoffAlaNames().map((name) => `/pisterajat/${slugify(name)}/`),
  "/lukiot/",
  "/lukiot/kaupungit/",
  ...lukioKuntaNames().map((name) => `/lukiot/kaupungit/${slugify(name)}/`),
  ...lukioSchoolNames().map((name) => `/lukiot/${slugify(name)}/`),
  "/yo-pisterajat/",
  "/oppaat/",
  ...guides.map((guide) => `/oppaat/${guide.slug}/`),
  "/koulut/",
  "/trendit/",
  "/ukk/",
  "/yhteishaku-2027/",
  "/ennakointi/",
  "/tyollistyminen/",
  "/tietosuojaseloste/",
  ...schoolNames().map((name) => `/koulut/${slugify(name)}/`),
  ...cutoffSchoolNames().map((name) => `/koulut/${slugify(name)}/pisterajat/`),
  ...feedbackSchoolNames().map((name) => `/koulut/${slugify(name)}/opiskelijapalautteet/`),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths
  .map((path) => {
    const lastmod = lastmodFor(path);
    return `  <url>
    <loc>https://yhteishaku.app${path}</loc>
${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ""}    <changefreq>weekly</changefreq>
    <priority>${priorityFor(path)}</priority>
  </url>`;
  })
  .join("\n")}
</urlset>
`;

writeFileSync("public/sitemap.xml", xml);
