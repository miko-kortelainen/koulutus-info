import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import type { AmkPuntariPageData } from "@/pages/amk-puntari/+data";
import AmkPuntariPage from "@/pages/amk-puntari/+Page";
import { renderWithChakra } from "@/test/render";

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  if (!HTMLElement.prototype.scrollTo) {
    HTMLElement.prototype.scrollTo = () => {};
  }
});

let mockData: AmkPuntariPageData;

vi.mock("vike-react/useData", () => ({
  useData: () => mockData,
}));

function makePageData(): AmkPuntariPageData {
  return {
    avopVuosi: 2025,
    kulkuVuosi: "2023/2024",
    uraVuosi: 2026,
    avopKa: 5.7,
    opetusOpiskeluKa: 5.7,
    harjoitteluKa: 5.8,
    lahteeKa: 10,
    tyoVarmuusKa: 4.4,
    tutkinnot: [
      {
        id: "0",
        nimi: "Huippututkinto (AMK)",
        avopN: 100,
        avopKa: 5.9, // >= 5.7 + 0.2 -> Erinomainen (4)
        opetusOpiskeluKa: 5.7, // >= 5.7 -> Hyvä (3)
        harjoitteluKa: 5.55, // >= 5.8 - 0.25 -> Keskitasoa (2)
        kulkuN: 200,
        lahteePct: 7.5, // <= 10 - 2.5 -> Vähän (4)
        uraN: 50,
        tyoVarmuus: 4.0, // < 4.4 - 0.3 -> Alle keskitason (1)
        kokonaisarvio: 80.0,
      },
      {
        id: "1",
        nimi: "Tasapeli iso (AMK)",
        avopN: 300,
        avopKa: 5.8,
        opetusOpiskeluKa: 5.8,
        harjoitteluKa: 5.8,
        kulkuN: 400,
        lahteePct: 13.0, // > 10 + 2.5 -> Paljon (1)
        uraN: 80,
        tyoVarmuus: 4.5,
        kokonaisarvio: 80.0,
      },
      {
        id: "2",
        nimi: "Matalampi (AMK)",
        avopN: 150,
        avopKa: 5.4,
        opetusOpiskeluKa: 5.4,
        harjoitteluKa: 5.4,
        kulkuN: 200,
        lahteePct: 10.0, // <= 10 -> Melko vähän (3)
        uraN: 60,
        tyoVarmuus: 4.1,
        kokonaisarvio: 70.0,
      },
      {
        id: "3",
        nimi: "Puutteellinen (AMK)",
        avopN: 50,
        avopKa: 5.6,
        opetusOpiskeluKa: null,
        harjoitteluKa: null,
        kulkuN: null,
        lahteePct: null,
        uraN: null,
        tyoVarmuus: null,
        kokonaisarvio: null,
      },
    ],
  };
}

test("falls back to first degree and maps all rating tiers including missing values", async () => {
  const user = userEvent.setup();
  mockData = makePageData();
  renderWithChakra(<AmkPuntariPage />);

  expect(screen.getByRole("combobox", { name: "Valitse tutkinto" })).toHaveValue("Huippututkinto (AMK)");

  const dl = document.querySelector("dl");
  if (!dl) throw new Error("Expected metrics definition list");

  expect(within(dl).getByText("Erinomainen")).toHaveTextContent("Erinomainen, taso 4 / 4");
  expect(within(dl).getByText("Hyvä")).toHaveTextContent("Hyvä, taso 3 / 4");
  expect(within(dl).getByText("Keskitasoa")).toHaveTextContent("Keskitasoa, taso 2 / 4");
  expect(within(dl).getByText("Alle keskitason")).toHaveTextContent("Alle keskitason, taso 1 / 4");
  expect(within(dl).getByText("Vähän")).toHaveTextContent("Vähän, taso 4 / 4");

  await user.click(screen.getByRole("button", { name: /Puutteellinen \(AMK\)/ }));
  expect(screen.getByRole("combobox", { name: "Valitse tutkinto" })).toHaveValue("Puutteellinen (AMK)");
  expect(within(dl).getAllByText("Ei tietoa")).toHaveLength(4);
});

test("breaks score ties by avopN and keeps missing scores last in both sort directions", async () => {
  const user = userEvent.setup();
  mockData = makePageData();
  renderWithChakra(<AmkPuntariPage />);

  const list = screen.getByRole("list");
  const cardTexts = () =>
    within(list)
      .getAllByRole("button")
      .map((b) => b.textContent ?? "");

  // desc: tie at 80.0 broken by higher avopN (300 > 100); null overall last without #rank
  expect(cardTexts()[0]).toContain("#1");
  expect(cardTexts()[0]).toContain("Tasapeli iso (AMK)");
  expect(cardTexts()[1]).toContain("#2");
  expect(cardTexts()[1]).toContain("Huippututkinto (AMK)");
  expect(cardTexts()[2]).toContain("#3");
  expect(cardTexts()[2]).toContain("Matalampi (AMK)");
  expect(cardTexts()[3]).toContain("Puutteellinen (AMK)");
  expect(cardTexts()[3]).not.toContain("#");

  // flip to asc: lowest numeric score first, tie still broken by higher avopN, null stays last
  await user.click(screen.getByRole("button", { name: "Suurin ensin, käännä nousevaksi" }));
  expect(cardTexts()[0]).toContain("Matalampi (AMK)");
  expect(cardTexts()[1]).toContain("Tasapeli iso (AMK)");
  expect(cardTexts()[2]).toContain("Huippututkinto (AMK)");
  expect(cardTexts()[3]).toContain("Puutteellinen (AMK)");
  expect(cardTexts()[3]).not.toContain("#");
});
