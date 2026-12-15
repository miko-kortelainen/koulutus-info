package services

import (
	"datagen/models"
	"testing"
)

func TestTransformToinenAsteProgrammes(t *testing.T) {
	hits := []models.School{
		{Koulutustyyppi: "tuva"},
		{Koulutustyyppi: "lk", Toteutukset: []models.Toteutus{
			{ToteutusOid: "1", OppilaitosOid: "a", ToteutusNimi: models.LanguageStrings{Fi: "Lukio, 150 opintopistettä\nLukion musiikkilinja, 150 opintopistettä", Sv: "Gymnasium\nMusiklinje"}},
			{ToteutusOid: "2", OppilaitosOid: "b", ToteutusNimi: models.LanguageStrings{Fi: "Lukio, \nLukion IB-linja,"}},
		}},
		{Koulutustyyppi: "amm", Nimi: models.LanguageStrings{Fi: "Perustutkinto", Sv: "Grundexamen"}, Toteutukset: []models.Toteutus{
			{ToteutusOid: "3", OppilaitosOid: "c", ToteutusNimi: models.LanguageStrings{Sv: "Grundexamen"}},
			{ToteutusOid: "3", OppilaitosOid: "d", ToteutusNimi: models.LanguageStrings{Sv: "Grundexamen"}},
		}},
	}
	groups, err := TransformToinenAsteProgrammes(hits)
	if err != nil || len(groups) != 2 {
		t.Fatalf("got %+v, %v", groups, err)
	}
	lk, amm := groups[0].Toteutukset, groups[1].Toteutukset
	if len(lk) != 3 || lk[1].ToteutusNimi.Sv != "Musiklinje" || lk[2].ToteutusNimi.Fi != "Lukion IB-linja" {
		t.Fatalf("unexpected lukio lines: %+v", lk)
	}
	if len(amm) != 2 || amm[0].ToteutusNimi.Sv != "Grundexamen" {
		t.Fatalf("unexpected vocational programmes: %+v", amm)
	}
	for _, entries := range [][]models.ToteutusEntry{lk, amm} {
		if entries[0].ToinenAsteID == entries[1].ToinenAsteID || entries[0].ToteutusOid != entries[1].ToteutusOid {
			t.Fatalf("expected distinct favorites with shared toteutus: %+v", entries)
		}
	}
	if _, err := TransformToinenAsteProgrammes(hits[:2]); err == nil {
		t.Fatal("accepted a response without vocational programmes")
	}
}

func TestLukioLinesWithoutFinnishTranslation(t *testing.T) {
	lines := lukioLines(models.LanguageStrings{Sv: "Gymnasium\nMusiklinje", En: "General upper secondary education"})
	if len(lines) != 2 || lines[1].Sv != "Musiklinje" || lines[1].En != "" {
		t.Fatalf("unexpected translations: %+v", lines)
	}
}

func TestToinenAsteNamesAndLocations(t *testing.T) {
	offering := func(id, school, city, title string) models.Toteutus {
		return models.Toteutus{ToteutusOid: id, OppilaitosOid: school, ToteutusNimi: models.LanguageStrings{Fi: title}, Kunnat: []models.Kunta{{Nimi: models.LanguageStrings{Fi: city}}}}
	}
	const qualification = "Ajoneuvoalan perustutkinto"
	groups, err := TransformToinenAsteProgrammes([]models.School{
		{Koulutustyyppi: "amm", Nimi: models.LanguageStrings{Fi: qualification}, Toteutukset: []models.Toteutus{
			offering("1", "a", "Varkaus", qualification+" | Varkaus | yhteishaku 2027"),
			offering("2", "a", "Kuopio", "Yhteishaku 2027 - "+qualification+", Kuopio"),
			offering("3", "b", "Oulu", qualification+", Oulu"),
			offering("4", "c", "Tampere", qualification+", Sammonkatu Tampere - YHTEISHAKU 2027"),
			offering("5", "c", "Tampere", qualification+", Santalahdentie Tampere - YHTEISHAKU 2027"),
		}},
		{Koulutustyyppi: "lk", Toteutukset: []models.Toteutus{
			offering("6", "d", "Kouvola", "Lukio, 150 opintopistettä\nLukion Studies in English -linja, 150 opintopistettä\nLukion urheilulinja (erityinen koulutustehtävä), 150 opintopistettä"),
			offering("7", "d", "Kouvola", "Lukio"),
		}},
	})
	if err != nil {
		t.Fatal(err)
	}
	for i, location := range []string{"Varkaus", "Kuopio", "", "Sammonkatu Tampere", "Santalahdentie Tampere"} {
		entry := groups[0].Toteutukset[i]
		if entry.ToteutusNimi.Fi != qualification || entry.Toimipaikka != location {
			t.Errorf("unexpected vocational entry %d: %+v", i, entry)
		}
	}
	for i, title := range []string{"Lukion yleislinja", "Lukion Studies in English -linja", "Lukion urheilulinja", "Lukion yleislinja"} {
		entry := groups[1].Toteutukset[i]
		if entry.ToteutusNimi.Fi != title || entry.Toimipaikka != "" {
			t.Errorf("unexpected lukio entry %d: %+v", i, entry)
		}
	}
}
