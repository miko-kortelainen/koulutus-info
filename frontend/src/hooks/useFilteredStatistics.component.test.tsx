import { renderHook } from "@testing-library/react";
import Fuse from "fuse.js";
import { expect, test, vi } from "vitest";
import useFilteredStatistics, { toCompactStatistics } from "@/hooks/useFilteredStatistics";
import type { SortOption } from "@/lib/sortStatistics";
import type { StatisticsEntry, StatisticsResponse } from "@/types.gen";

const statistics: StatisticsResponse = [
  {
    kooditHakukohde: "alpha",
    hakukohde: "Alpha",
    korkeakoulu: "Aalto-yliopisto",
    kuntaHakukohde: "Espoo",
    sektori: "Yliopistokoulutus",
    koulutusasteTaso1: "Alempi korkeakouluaste",
    okmOhjauksenAla: "Kauppa, hallinto ja oikeustieteet",
    koulutuksenKieli: "vain suomi",
    koulutusalaTaso1: "Kauppa",
    aloituspaikatLkm: 30,
    kaikkiHakijatLkm: 100,
    ensisijaisetHakijatLkm: 50,
    valitutLkm: 20,
  },
  {
    kooditHakukohde: "beta",
    hakukohde: "Beta",
    korkeakoulu: "Metropolia",
    kuntaHakukohde: "Helsinki",
    sektori: "Ammattikorkeakoulukoulutus",
    koulutusasteTaso1: "Alempi korkeakouluaste",
    okmOhjauksenAla: "Terveys- ja hyvinvointialat",
    koulutuksenKieli: "vain englanti",
    koulutusalaTaso1: "Terveys",
    aloituspaikatLkm: 10,
    kaikkiHakijatLkm: 300,
    ensisijaisetHakijatLkm: 100,
    valitutLkm: 30,
  },
  {
    kooditHakukohde: "gamma",
    hakukohde: "Gamma",
    korkeakoulu: "TAMK",
    kuntaHakukohde: "Tampere",
    sektori: "Ammattikorkeakoulukoulutus",
    koulutusasteTaso1: "Ylempi korkeakouluaste",
    okmOhjauksenAla: "Tekniikan alat",
    koulutuksenKieli: "vain suomi",
    koulutusalaTaso1: "Tekniikka",
    aloituspaikatLkm: 20,
    kaikkiHakijatLkm: 200,
    ensisijaisetHakijatLkm: 150,
    valitutLkm: 25,
  },
];

const ids = (items: StatisticsEntry[]) => items.map((item) => item.kooditHakukohde);

test("handles missing data and combines filters with trimmed search", () => {
  const { result, rerender } = renderHook(
    ({ data, searchTerm, sortOrder, sectors, degrees, fields, languages, municipalities, schools }) =>
      useFilteredStatistics(data, searchTerm, sortOrder, sectors, degrees, fields, languages, municipalities, schools),
    {
      initialProps: {
        data: undefined as StatisticsResponse | undefined,
        searchTerm: "",
        sortOrder: "asc" as SortOption,
        sectors: new Set<string>(),
        degrees: new Set<string>(),
        fields: new Set<string>(),
        languages: new Set<string>(),
        municipalities: new Set<string>(),
        schools: new Set<string>(),
      },
    },
  );

  expect(result.current).toEqual([]);

  rerender({
    data: statistics,
    searchTerm: "",
    sortOrder: "asc",
    sectors: new Set(["Ammattikorkeakoulukoulutus"]),
    degrees: new Set(["Ylempi korkeakouluaste"]),
    fields: new Set(["Tekniikan alat"]),
    languages: new Set(["vain suomi"]),
    municipalities: new Set(["Helsinki", "Tampere"]),
    schools: new Set(["TAMK"]),
  });
  expect(ids(result.current)).toEqual(["gamma"]);

  rerender({
    data: statistics,
    searchTerm: "  Metropolia  ",
    sortOrder: "asc",
    sectors: new Set(["Ammattikorkeakoulukoulutus"]),
    degrees: new Set(["Alempi korkeakouluaste"]),
    fields: new Set(["Terveys- ja hyvinvointialat"]),
    languages: new Set(["vain suomi", "vain englanti"]),
    municipalities: new Set(["Helsinki", "Tampere"]),
    schools: new Set(["Metropolia", "TAMK"]),
  });
  expect(ids(result.current)).toEqual(["beta"]);
});

test("combines the new filters with OR within groups and AND between groups", () => {
  const { result, rerender } = renderHook(
    ({ degrees, fields, languages }) =>
      useFilteredStatistics(statistics, "", "asc", new Set(), degrees, fields, languages, new Set(), new Set()),
    {
      initialProps: {
        degrees: new Set<string>(),
        fields: new Set<string>(),
        languages: new Set<string>(),
      },
    },
  );

  // empty groups do not restrict results
  expect(ids(result.current)).toEqual(["alpha", "beta", "gamma"]);

  // OR within one group: two languages match different rows
  rerender({
    degrees: new Set<string>(),
    fields: new Set<string>(),
    languages: new Set(["vain suomi", "vain englanti"]),
  });
  expect(ids(result.current)).toEqual(["alpha", "beta", "gamma"]);

  rerender({
    degrees: new Set<string>(),
    fields: new Set<string>(),
    languages: new Set(["vain englanti"]),
  });
  expect(ids(result.current)).toEqual(["beta"]);

  // AND between groups: each group matches more rows than their intersection
  rerender({
    degrees: new Set(["Ylempi korkeakouluaste"]),
    fields: new Set(["Tekniikan alat", "Terveys- ja hyvinvointialat"]),
    languages: new Set(["vain suomi", "vain englanti"]),
  });
  expect(ids(result.current)).toEqual(["gamma"]);
});

test("reuses search results when only sorting or surrounding whitespace changes", () => {
  const search = vi.spyOn(Fuse.prototype, "search");
  const empty = new Set<string>();
  try {
    const { result, rerender } = renderHook(
      ({ term, order }) => useFilteredStatistics(statistics, term, order, empty, empty, empty, empty, empty, empty),
      { initialProps: { term: "'Alpha | 'Beta | 'Gamma", order: "asc" as SortOption } },
    );
    expect(ids(result.current)).toEqual(["alpha", "beta", "gamma"]);
    expect(search).toHaveBeenCalledTimes(1);

    rerender({ term: "  'Alpha | 'Beta | 'Gamma  ", order: "desc" });
    expect(ids(result.current)).toEqual(["gamma", "beta", "alpha"]);
    expect(search).toHaveBeenCalledTimes(1);

    rerender({ term: "Metropolia", order: "desc" });
    expect(ids(result.current)).toEqual(["beta"]);
    expect(search).toHaveBeenCalledTimes(2);
  } finally {
    search.mockRestore();
  }
});

test("updates filtered search on filter and data changes and retains relevance for sort ties", () => {
  const empty = new Set<string>();
  const alphabet = { ...statistics[0], kooditHakukohde: "alphabet", hakukohde: "Alphabet" };
  const data = [alphabet, statistics[0], statistics[1]];
  const { result, rerender } = renderHook(
    ({ rows, term, schools }) =>
      useFilteredStatistics(rows, term, "least_first_choice", empty, empty, empty, empty, empty, schools),
    { initialProps: { rows: data, term: "Alpha", schools: empty } },
  );
  expect(ids(result.current)).toEqual(["alpha", "alphabet"]);

  rerender({ rows: data, term: "'Alpha", schools: new Set(["Metropolia"]) });
  expect(ids(result.current)).toEqual([]);

  rerender({ rows: [statistics[1]], term: "'Metropolia", schools: empty });
  expect(ids(result.current)).toEqual(["beta"]);

  rerender({ rows: data, term: "   ", schools: empty });
  expect(ids(result.current)).toEqual(["alphabet", "alpha", "beta"]);
});

test.each<[SortOption, string[]]>([
  ["asc", ["alpha", "beta", "gamma"]],
  ["desc", ["gamma", "beta", "alpha"]],
  ["most_popular", ["beta", "gamma", "alpha"]],
  ["least_popular", ["alpha", "gamma", "beta"]],
  ["most_first_choice", ["gamma", "beta", "alpha"]],
  ["least_first_choice", ["alpha", "beta", "gamma"]],
  ["highest_acceptance_rate", ["alpha", "gamma", "beta"]],
  ["lowest_acceptance_rate", ["beta", "gamma", "alpha"]],
])("sorts statistics with %s without mutating the source", (sortOrder, expected) => {
  const originalOrder = ids(statistics);
  const { result } = renderHook(() =>
    useFilteredStatistics(statistics, "", sortOrder, new Set(), new Set(), new Set(), new Set(), new Set(), new Set()),
  );

  expect(ids(result.current)).toEqual(expected);
  expect(ids(statistics)).toEqual(originalOrder);
});

test.each<[SortOption, string[]]>([
  ["highest_pressure", ["beta", "gamma", "alpha", "no-places", "masked"]],
  ["lowest_pressure", ["alpha", "gamma", "beta", "no-places", "masked"]],
])("sorts by exact pressure with %s and keeps unknown values last", (sortOrder, expected) => {
  const rows = [
    { ...statistics[0], kooditHakukohde: "no-places", aloituspaikatLkm: 0 },
    ...statistics,
    { ...statistics[0], kooditHakukohde: "masked", ensisijaisetHakijatLkm: 4 },
  ];
  const originalOrder = ids(rows);
  const empty = new Set<string>();
  const { result } = renderHook(() =>
    useFilteredStatistics(rows, "", sortOrder, empty, empty, empty, empty, empty, empty),
  );

  expect(ids(result.current)).toEqual(expected);
  expect(ids(rows)).toEqual(originalOrder);
});

test.each<SortOption>([
  "highest_acceptance_rate",
  "lowest_acceptance_rate",
])("keeps masked acceptance rates last with %s", (sortOrder) => {
  const masked = { ...statistics[0], kooditHakukohde: "masked", valitutLkm: 4 };
  const { result } = renderHook(() =>
    useFilteredStatistics(
      [masked, ...statistics],
      "",
      sortOrder,
      new Set(),
      new Set(),
      new Set(),
      new Set(),
      new Set(),
      new Set(),
    ),
  );

  expect(ids(result.current).at(-1)).toBe("masked");
});

test("masks compact counts under five and omits derived ratios", () => {
  const compact = toCompactStatistics({
    ...statistics[0],
    kooditHakukohde: "masked",
    hakukohde: "Åbo Akademi",
    valitutLkm: 4,
    ensisijaisetHakijatLkm: 4,
    kaikkiHakijatLkm: 4,
    aloituspaikatLkm: 4,
  });

  expect(compact.nimi).toBe("Åbo Akademi");
  expect(compact.kaikkiHakijat).toBe("alle 5");
  expect(compact.ensisijaiset).toBe("alle 5");
  expect(compact.aloituspaikat).toBe("alle 5");
  expect(compact.sisaanpaasyprosentti).toBeNull();
  expect(compact.hakijapaine).toBeNull();
});
