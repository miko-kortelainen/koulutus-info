export interface Haku {
  title: string;
  description: string;
  descriptionItems?: string[];
  cta?: "pistelaskuri" | "lukiot" | "koulutukset";
  rows: [label: string, value: string][];
}

export const HAUT: Haku[] = [
  {
    title: "Toisen asteen yhteishaku",
    description: "Toisen asteen yhteishaussa haetaan:",
    descriptionItems: [
      "lukiokoulutukseen",
      "ammatillisiin perustutkintoihin",
      "vaativan erityisen tuen perusteella järjestettävään ammatilliseen koulutukseen",
      "tutkintokoulutukseen valmentavaan koulutukseen (TUVA)",
      "työhön ja itsenäiseen elämään valmentavaan koulutukseen (TELMA)",
      "kansanopistojen Opistovuosi oppivelvollisille -linjoille.",
    ],
    cta: "lukiot",
    rows: [
      ["Haku alkaa", "16.2.2027 klo 8.00"],
      ["Haku loppuu", "16.3.2027 klo 15.00"],
      ["Tulokset aikaisintaan", "17.6.2027"],
      ["Paikan vastaanotto viimeistään", "1.7.2027"],
      ["Varasijoilta viimeistään", "13.8.2027"],
    ],
  },
  {
    title: "Korkeakoulujen kevään 1. yhteishaku",
    description: "Korkeakoulujen kevään 1. yhteishaussa haetaan:",
    descriptionItems: [
      "syksyllä alkavaan vieraskieliseen koulutukseen",
      "Taideyliopiston koulutuksiin",
      "Tampereen yliopiston teatteritaiteen koulutukseen.",
    ],
    cta: "koulutukset",
    rows: [
      ["Haku alkaa", "7.1.2027 klo 8.00"],
      ["Haku loppuu", "21.1.2027 klo 15.00"],
      ["Tulokset viimeistään", "6.7.2027"],
      ["Paikan vastaanotto viimeistään", "13.7.2027 klo 15.00"],
      ["Varasijoilta viimeistään", "3.8.2027 klo 15.00"],
    ],
  },
  {
    title: "Korkeakoulujen kevään 2. yhteishaku",
    description:
      "Korkeakoulujen kevään 2. yhteishaussa haetaan syksyllä alkaviin ammattikorkeakoulujen ja yliopistojen suomen- ja ruotsinkielisiin koulutuksiin.",
    cta: "pistelaskuri",
    rows: [
      ["Haku alkaa", "9.3.2027 klo 8.00"],
      ["Haku loppuu", "23.3.2027 klo 15.00"],
      ["Tulokset viimeistään", "6.7.2027"],
      ["Paikan vastaanotto viimeistään", "13.7.2027 klo 15.00"],
      ["Varasijoilta viimeistään", "3.8.2027 klo 15.00"],
    ],
  },
  {
    title: "Korkeakoulujen syksyn yhteishaku",
    description:
      "Korkeakoulujen syksyn yhteishaussa haetaan tammikuussa alkaviin ammattikorkeakoulujen ja yliopistojen koulutuksiin.",
    cta: "pistelaskuri",
    rows: [
      ["Haku alkaa", "30.8.2027 klo 8.00"],
      ["Haku loppuu", "9.9.2027 klo 15.00"],
      ["Tulokset viimeistään", "18.11.2027"],
      ["Paikan vastaanotto viimeistään", "25.11.2027 klo 15.00"],
      ["Varasijoilta viimeistään", "9.12.2027 klo 15.00"],
    ],
  },
];
