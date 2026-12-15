import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import type { TyollistyminenPageData } from "@/pages/tyollistyminen/+data";
import TyollistyminenPage from "@/pages/tyollistyminen/+Page";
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

const mockData: TyollistyminenPageData = {
  tutkintojenPalkat: {
    vuosi: 2024,
    items: [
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
    ],
  },
};

vi.mock("vike-react/useData", () => ({
  useData: () => mockData,
}));

test("shows degree cards and filters by sidebar filters, sort, and search", async () => {
  const user = userEvent.setup();
  renderWithChakra(<TyollistyminenPage />);

  expect(screen.getByRole("heading", { level: 1, name: "Työllistyminen ja palkat" })).toBeInTheDocument();
  expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
  expect(screen.getByText("3 hakutulosta")).toBeInTheDocument();
  expect(screen.getByText("Lääketieteen lisensiaatti")).toBeInTheDocument();
  expect(screen.getByText("4 418 €/kk")).toBeInTheDocument();
  expect(screen.getByText("92,9 %")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Koulutusala" }));
  await user.click(screen.getByRole("option", { name: "Tekniikan alat" }));
  expect(screen.queryByText("Lääketieteen lisensiaatti")).not.toBeInTheDocument();
  expect(screen.getByText("Insinööri, tuotantotalous")).toBeInTheDocument();
  expect(screen.getByText("1 hakutulos")).toBeInTheDocument();

  await user.click(screen.getByRole("option", { name: "Tekniikan alat" }));
  await user.click(screen.getByRole("button", { name: "Tutkintotaso" }));
  expect(
    Array.from(
      screen.getByRole("listbox", { name: "Tutkintotaso" }).querySelectorAll('[role="option"]'),
      (el) => el.textContent,
    ),
  ).toEqual(["Yliopisto (alempi)", "Yliopisto (ylempi)", "AMK", "YAMK"]);
  await user.click(screen.getByRole("option", { name: "AMK" }));
  expect(screen.getByText("Sairaanhoitaja")).toBeInTheDocument();
  expect(screen.queryByText("Lääketieteen lisensiaatti")).not.toBeInTheDocument();

  await user.type(screen.getByRole("textbox", { name: "Hae tutkintoa" }), "olematon");
  await waitFor(() => {
    expect(screen.getByText("Ei tuloksia valituilla hakuehdoilla.")).toBeInTheDocument();
  });
});
