package services

import (
	"cmp"
	"crypto/sha256"
	"datagen/models"
	"fmt"
	"regexp"
	"slices"
	"strings"
)

// TransformToinenAsteProgrammes keeps the Opintopolku toteutus OID for links,
// but gives each school and lukio line its own stable key for the saved list.
func TransformToinenAsteProgrammes(hits []models.School) (models.CurrentProgramsResponse, error) {
	var result models.CurrentProgramsResponse
	seen := map[string]bool{}
	counts := map[string]int{}
	for _, hit := range hits {
		sector := hit.Koulutustyyppi
		if sector != "lk" && sector != "amm" {
			continue
		}
		group := models.KoulutusEntry{Nimi: hit.Nimi, Sektori: sector, Tutkintotaso: "toinen aste"}
		locations := make(map[schoolProgramme][]int)
		for _, t := range hit.Toteutukset {
			if t.ToteutusOid == "" || t.OppilaitosOid == "" {
				return nil, fmt.Errorf("missing school or toteutus OID for %s", hit.Nimi.Fi)
			}
			kunnat := make([]string, 0, len(t.Kunnat))
			for _, k := range t.Kunnat {
				kunnat = append(kunnat, k.Nimi.Fi)
			}
			names := []models.LanguageStrings{qualificationName(hit.Nimi, t.ToteutusNimi)}
			if sector == "lk" {
				names = lukioLines(t.ToteutusNimi)
			}
			for _, name := range names {
				key := t.ToteutusOid + "-" + t.OppilaitosOid
				if sector == "lk" {
					// Keep existing favorites keyed by the original Opintopolku line.
					hash := sha256.Sum256([]byte(cmp.Or(name.Fi, name.Sv, name.En)))
					key += fmt.Sprintf("-%x", hash[:8])
					name = cleanLukioName(name)
				}
				if seen[key] {
					continue
				}
				seen[key] = true
				school := schoolProgramme{t.OppilaitosOid, cmp.Or(name.Fi, name.Sv, name.En)}
				locations[school] = append(locations[school], len(group.Toteutukset))
				group.Toteutukset = append(group.Toteutukset, models.ToteutusEntry{
					ToinenAsteID:   key,
					Toimipaikka:    campusName(t.ToteutusNimi.Fi, kunnat),
					ToteutusOid:    t.ToteutusOid,
					ToteutusNimi:   name,
					OppilaitosNimi: t.OppilaitosNimi,
					Kunnat:         kunnat,
				})
			}
		}
		for _, indices := range locations {
			distinguishLocations(group.Toteutukset, indices)
		}
		if len(group.Toteutukset) > 0 {
			result = append(result, group)
			counts[sector] += len(group.Toteutukset)
		}
	}
	if counts["lk"] == 0 || counts["amm"] == 0 {
		return nil, fmt.Errorf("expected both lukio and vocational programmes, got %v", counts)
	}
	return result, nil
}

// Konfo places parallel translations of the lukio lines in newline-separated
// fields. A bare "Lukio," before the IB line is a heading.
func lukioLines(nimi models.LanguageStrings) []models.LanguageStrings {
	primary := strings.Split(cmp.Or(nimi.Fi, nimi.Sv, nimi.En), "\n")
	fi, sv, en := strings.Split(nimi.Fi, "\n"), strings.Split(nimi.Sv, "\n"), strings.Split(nimi.En, "\n")
	translation := func(parts []string, index int) string {
		if len(parts) != len(primary) {
			return ""
		}
		return strings.TrimSuffix(strings.TrimSpace(parts[index]), ",")
	}
	var lines []models.LanguageStrings
	for i, line := range primary {
		line = strings.TrimSpace(line)
		if line == "" || (line == "Lukio," && len(primary) > 1) {
			continue
		}
		lines = append(lines, models.LanguageStrings{Fi: translation(fi, i), Sv: translation(sv, i), En: translation(en, i)})
	}
	return lines
}

// Use the qualification's official name in the languages of the offering.
// The offering title may contain a year, campus, occupation or application round.
func qualificationName(qualification, offering models.LanguageStrings) models.LanguageStrings {
	var name models.LanguageStrings
	if offering.Fi != "" {
		name.Fi = qualification.Fi
	}
	if offering.Sv != "" {
		name.Sv = qualification.Sv
	}
	if offering.En != "" {
		name.En = qualification.En
	}
	if name == (models.LanguageStrings{}) {
		return qualification
	}
	return name
}

var lukioSuffix = regexp.MustCompile(`(\s*\((erityinen koulutustehtävä|särskild utbildningsuppgift|special educational mission)\))?(\s*,\s*\d+ (opintopistettä|studiepoäng|credits))?$`)

func cleanLukioName(name models.LanguageStrings) models.LanguageStrings {
	clean := func(s string) string { return strings.TrimSpace(lukioSuffix.ReplaceAllString(s, "")) }
	name.Fi, name.Sv, name.En = clean(name.Fi), clean(name.Sv), clean(name.En)
	if name.Fi == "Lukio" {
		name.Fi = "Lukion yleislinja"
	}
	return name
}

type schoolProgramme struct{ schoolOID, title string }

// Only use a campus when it distinguishes offerings in the same municipality.
var campusPattern = regexp.MustCompile(`(?:^|[, (])([\p{Lu}][\p{L}-]+ (?:toimipiste|toimipaikka))\b`)
var campusBeforeRound = regexp.MustCompile(`,\s*([\p{Lu}][\p{L}-]+(?: [\p{Lu}][\p{L}-]+)?)\s*[-,]\s*(?i:yhteishaku)\b`)

func campusName(title string, kunnat []string) string {
	if match := campusPattern.FindStringSubmatch(title); match != nil {
		return match[1]
	}
	if match := campusBeforeRound.FindStringSubmatch(title); match != nil && !slices.Contains(kunnat, match[1]) {
		return match[1]
	}
	return ""
}

func distinguishLocations(entries []models.ToteutusEntry, indices []int) {
	municipalities := make(map[string]map[string]bool)
	for _, i := range indices {
		t := entries[i]
		municipality := strings.Join(t.Kunnat, ", ")
		if municipalities[municipality] == nil {
			municipalities[municipality] = map[string]bool{}
		}
		if t.Toimipaikka != "" {
			municipalities[municipality][t.Toimipaikka] = true
		}
	}
	for _, i := range indices {
		t := &entries[i]
		municipality := strings.Join(t.Kunnat, ", ")
		if len(municipalities[municipality]) > 1 && t.Toimipaikka != "" {
			continue
		}
		t.Toimipaikka = ""
		if len(municipalities) > 1 {
			t.Toimipaikka = municipality
		}
	}
}
