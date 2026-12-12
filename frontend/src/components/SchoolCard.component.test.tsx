import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import SchoolCard from "@/components/SchoolCard";
import { renderWithChakra } from "@/test/render";
import type { ToteutusEntry } from "@/types.gen";

const toteutus: ToteutusEntry = {
  toteutusOid: "1.2.3",
  toteutusNimi: { fi: "Testikoulutus" },
  oppilaitosNimi: { fi: "Testikorkeakoulu" },
  kunnat: ["Helsinki"],
};

test("tracks saving but not removing a degree", async () => {
  const event = vi.fn();
  const onSaved = vi.fn();
  const user = userEvent.setup();
  vi.stubGlobal("sa_event", event);

  renderWithChakra(<SchoolCard onSaved={onSaved} toteutus={toteutus} />);

  await user.click(screen.getByRole("button", { name: "Tallenna" }));
  expect(event).toHaveBeenCalledWith("save_degree");
  expect(onSaved).toHaveBeenCalledTimes(1);

  await user.click(screen.getByRole("button", { name: "Poista tallennetuista" }));
  expect(event).toHaveBeenCalledTimes(1);
  expect(onSaved).toHaveBeenCalledTimes(1);
});

test("links Katso alan pisterajat to the ala pisterajat page", () => {
  renderWithChakra(
    <SchoolCard
      toteutus={{
        ...toteutus,
        koulutusalat: ["Kauppa, hallinto ja oikeustieteet"],
      }}
    />,
  );

  expect(screen.getByRole("link", { name: "Katso alan pisterajat" })).toHaveAttribute(
    "href",
    "/pisterajat/kauppa-hallinto-ja-oikeustieteet/",
  );
});

test("links only lukio cards to the keskiarvorajat page", () => {
  const { unmount } = renderWithChakra(<SchoolCard toteutus={{ ...toteutus, sektori: "lk" }} />);
  expect(screen.getByRole("link", { name: "Katso lukioiden keskiarvorajat" })).toHaveAttribute("href", "/lukiot/");
  unmount();
  renderWithChakra(<SchoolCard toteutus={{ ...toteutus, sektori: "amm" }} />);
  expect(screen.queryByRole("link", { name: "Katso lukioiden keskiarvorajat" })).not.toBeInTheDocument();
});

test("saves two lukio lines independently while linking to the same Opintopolku toteutus", async () => {
  const user = userEvent.setup();
  renderWithChakra(
    <>
      <SchoolCard toteutus={{ ...toteutus, toinenAsteId: "general", toteutusNimi: { fi: "Lukio" } }} />
      <SchoolCard toteutus={{ ...toteutus, toinenAsteId: "music", toteutusNimi: { fi: "Musiikkilinja" } }} />
    </>,
  );
  expect(screen.queryByRole("link", { name: "Testikorkeakoulu" })).not.toBeInTheDocument();
  for (const link of screen.getAllByRole("link", { name: "Hae opintopolussa" })) {
    expect(link).toHaveAttribute("href", "https://opintopolku.fi/konfo/fi/toteutus/1.2.3");
  }
  await user.click(screen.getAllByRole("button", { name: "Tallenna" })[0]);
  await user.click(screen.getByRole("button", { name: "Tallenna" }));
  expect(screen.getAllByRole("button", { name: "Poista tallennetuista" })).toHaveLength(2);
  await user.click(screen.getAllByRole("button", { name: "Poista tallennetuista" })[0]);
  await user.click(screen.getByRole("button", { name: "Poista tallennetuista" }));
});

test("only shows a distinguishing location in the programme title", () => {
  renderWithChakra(
    <SchoolCard toteutus={{ ...toteutus, toinenAsteId: "campus", toimipaikka: "Kullervonkadun toimipaikka" }} />,
  );
  expect(screen.getByText("Testikoulutus (Kullervonkadun toimipaikka)")).toBeInTheDocument();
  expect(screen.queryByText("Helsinki")).not.toBeInTheDocument();
});
