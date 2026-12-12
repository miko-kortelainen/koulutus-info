package models

type OpintopolkuData struct {
	Total int      `json:"total"`
	Hits  []School `json:"hits"`
}

type School struct {
	Oid                    string          `json:"oid"`
	Nimi                   LanguageStrings `json:"nimi"`
	Koulutukset            []Koulutus      `json:"koulutukset"`
	Toteutukset            []Toteutus      `json:"toteutukset"`
	Koulutustyyppi         string          `json:"koulutustyyppi"`
	OpintojenLaajuusNumero float64         `json:"opintojenLaajuusNumero"`
}

type Toteutus struct {
	OppilaitosOid  string          `json:"oppilaitosOid"`
	ToteutusOid    string          `json:"toteutusOid"`
	ToteutusNimi   LanguageStrings `json:"toteutusNimi"`
	OppilaitosNimi LanguageStrings `json:"oppilaitosNimi"`
	Kunnat         []Kunta         `json:"kunnat"`
}

type Kunta struct {
	Nimi LanguageStrings `json:"nimi"`
}

type Koulutus struct {
	Nimi LanguageStrings `json:"nimi"`
}

type LanguageStrings struct {
	Fi string `json:"fi,omitempty"`
	Sv string `json:"sv,omitempty"`
	En string `json:"en,omitempty"`
}

// --- Optimized output format for current_programs-<round>.json ---

// CurrentProgramsResponse is one joint-application programme file:
// a flat array of koulutus entries, each with its name (fi + en) and toteutukset.
type CurrentProgramsResponse []KoulutusEntry

type KoulutusEntry struct {
	Nimi         LanguageStrings `json:"nimi"`
	Sektori      string          `json:"sektori"`
	Tutkintotaso string          `json:"tutkintotaso"`
	Toteutukset  []ToteutusEntry `json:"toteutukset"`
}

type ToteutusEntry struct {
	// A toteutus can include several lukio lines or vocational schools.
	ToinenAsteID   string          `json:"toinenAsteId,omitempty"`
	Toimipaikka    string          `json:"toimipaikka,omitempty"`
	ToteutusOid    string          `json:"toteutusOid"`
	ToteutusNimi   LanguageStrings `json:"toteutusNimi"`
	OppilaitosNimi LanguageStrings `json:"oppilaitosNimi"`
	Kunnat         []string        `json:"kunnat"`
	// omitempty keeps the generated TS type optional: favorites saved to
	// localStorage before this field existed have no koulutusalat.
	Koulutusalat   []string `json:"koulutusalat,omitempty"`
	Muuntokoulutus bool     `json:"muuntokoulutus,omitempty"`
}
