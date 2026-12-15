package main

import (
	"datagen/models"
	"os"
	"path/filepath"
	"testing"
)

func testConfig() models.Config {
	return models.Config{
		Vipunen: models.VipunenConfig{TilastoVuosi: 2026},
		Opintopolku: models.OpintopolkuConfig{
			Haut: []models.OpintopolkuHaku{
				{ID: "2026_kevat_1", OID: "configured-oid"},
				{ID: "2026_kevat_2", OID: "configured-oid-2"},
			},
			Alkamisajankohdat: []string{"2026-kevat", "2026-syksy"},
		},
	}
}

func TestParseRefreshOptions(t *testing.T) {
	tests := []struct {
		name    string
		args    []string
		wantErr bool
		check   func(*testing.T, refreshOptions)
	}{
		{
			name: "statistics for another year",
			args: []string{"--year", "2027", "--statistics"},
			check: func(t *testing.T, options refreshOptions) {
				if !options.statistics || options.programmes || options.vipunen.TilastoVuosi != 2027 {
					t.Fatalf("unexpected options: %+v", options)
				}
			},
		},
		{
			name:    "programmes for another year require manual oid",
			args:    []string{"--year", "2027", "--programmes"},
			wantErr: true,
		},
		{
			name:    "unknown oid is rejected",
			args:    []string{"--programmes", "--yhteishaku-oid", "missing-oid"},
			wantErr: true,
		},
		{
			name: "manual oid selects programmes for another year",
			args: []string{"--year", "2027", "--programmes", "--yhteishaku-oid", "configured-oid"},
			check: func(t *testing.T, options refreshOptions) {
				if !options.programmes || options.statistics || len(options.haut) != 1 || options.haut[0].OID != "configured-oid" {
					t.Fatalf("unexpected options: %+v", options)
				}
			},
		},
		{
			name: "legacy all command remains supported",
			args: []string{"all"},
			check: func(t *testing.T, options refreshOptions) {
				if !options.programmes || !options.statistics || options.catalog || len(options.haut) != 2 {
					t.Fatalf("unexpected options: %+v", options)
				}
			},
		},
		{
			name: "catalog rebuilds offline without network refresh",
			args: []string{"catalog"},
			check: func(t *testing.T, options refreshOptions) {
				if options.programmes || options.statistics || !options.catalog {
					t.Fatalf("unexpected options: %+v", options)
				}
			},
		},
		{
			name: "vipunen refreshes statistics only",
			args: []string{"vipunen"},
			check: func(t *testing.T, options refreshOptions) {
				if !options.statistics || options.programmes || options.catalog {
					t.Fatalf("unexpected options: %+v", options)
				}
			},
		},
		{
			name: "opintopolku refreshes programmes only",
			args: []string{"opintopolku"},
			check: func(t *testing.T, options refreshOptions) {
				if !options.programmes || options.statistics || options.catalog {
					t.Fatalf("unexpected options: %+v", options)
				}
			},
		},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			options, err := parseRefreshOptions(test.args, testConfig())
			if test.wantErr {
				if err == nil {
					t.Fatal("expected an error")
				}
				return
			}
			if err != nil {
				t.Fatalf("parseRefreshOptions() error = %v", err)
			}
			test.check(t, options)
		})
	}
}

func TestAvailableStatisticsRounds(t *testing.T) {
	directory := t.TempDir()
	for _, name := range []string{
		"hakijamaarat-2025-syksy.json",
		"hakijamaarat-2026-kevat.json",
		"2026_kevat.json",
		"statistics-2025.json",
		"current_programs-2027-kevat-1.json",
	} {
		if err := os.WriteFile(filepath.Join(directory, name), []byte("[]"), 0644); err != nil {
			t.Fatal(err)
		}
	}

	rounds, err := availableStatisticsRounds(directory)
	if err != nil {
		t.Fatalf("availableStatisticsRounds() error = %v", err)
	}
	want := []string{"2026_kevat", "2025_syksy"}
	if len(rounds) != len(want) {
		t.Fatalf("rounds = %v, want %v", rounds, want)
	}
	for i := range want {
		if rounds[i] != want[i] {
			t.Fatalf("rounds = %v, want %v", rounds, want)
		}
	}
}

func TestValidateRecordCount(t *testing.T) {
	path := filepath.Join(t.TempDir(), "data.json")
	if err := os.WriteFile(path, []byte("[{}, {}, {}, {}]"), 0644); err != nil {
		t.Fatal(err)
	}
	if err := validateRecordCount(path, 2, "test data"); err != nil {
		t.Fatalf("expected half the previous records to be accepted: %v", err)
	}
	if err := validateRecordCount(path, 1, "test data"); err == nil {
		t.Fatal("expected a large record-count drop to be rejected")
	}
}

func TestJSONChanged(t *testing.T) {
	path := filepath.Join(t.TempDir(), "data.json")
	value := []string{"same"}
	if err := writeJSON(path, value); err != nil {
		t.Fatal(err)
	}

	changed, err := jsonChanged(path, value)
	if err != nil {
		t.Fatal(err)
	}
	if changed {
		t.Fatal("expected identical JSON to be unchanged")
	}

	changed, err = jsonChanged(path, []string{"different"})
	if err != nil {
		t.Fatal(err)
	}
	if !changed {
		t.Fatal("expected different JSON to be changed")
	}
}

func TestValidateHaut(t *testing.T) {
	if err := validateHaut(nil); err == nil {
		t.Fatal("expected empty haut to fail")
	}
	if err := validateHaut([]models.OpintopolkuHaku{{ID: "bad", OID: "oid"}}); err == nil {
		t.Fatal("expected invalid id to fail")
	}
	haut := []models.OpintopolkuHaku{
		{ID: "2027_kevat_1", OID: "oid-1"},
		{ID: "2027_kevat_2", OID: "oid-2"},
	}
	if err := validateHaut(haut); err != nil {
		t.Fatal(err)
	}
}

func TestHautWithProgrammeFilesKeepsConfigOrderForExistingFiles(t *testing.T) {
	directory := t.TempDir()
	haut := []models.OpintopolkuHaku{
		{ID: "2027_kevat_1", OID: "oid-1"},
		{ID: "2027_kevat_2", OID: "oid-2"},
		{ID: "2027_syksy", OID: "oid-3"},
	}
	if err := os.WriteFile(filepath.Join(directory, "current_programs-2027-kevat-2.json"), []byte("[]"), 0644); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(directory, "current_programs-2027-syksy.json"), []byte("[]"), 0644); err != nil {
		t.Fatal(err)
	}

	existing := hautWithProgrammeFiles(directory, haut)
	if len(existing) != 2 || existing[0].ID != "2027_kevat_2" || existing[1].ID != "2027_syksy" {
		t.Fatalf("existing = %+v", existing)
	}

	if got := hautWithProgrammeFiles(directory, haut[:1]); len(got) != 0 {
		t.Fatalf("missing file should be omitted, got %+v", got)
	}
}

func TestFilterHautByOID(t *testing.T) {
	haut := []models.OpintopolkuHaku{
		{ID: "2027_kevat_1", OID: "oid-1"},
		{ID: "2027_kevat_2", OID: "oid-2"},
	}
	filtered, err := filterHautByOID(haut, "oid-2")
	if err != nil {
		t.Fatal(err)
	}
	if len(filtered) != 1 || filtered[0].ID != "2027_kevat_2" {
		t.Fatalf("filtered = %+v", filtered)
	}
	if _, err := filterHautByOID(haut, "missing"); err == nil {
		t.Fatal("expected missing oid to fail")
	}
}

func TestToinenAsteProgrammeSelection(t *testing.T) {
	cfg := testConfig()
	cfg.Opintopolku.ToinenAsteHaku = models.OpintopolkuHaku{ID: "2027_kevat", OID: "secondary"}
	for _, args := range [][]string{{"--programmes"}, {"opintopolku"}, {"all"}} {
		options, err := parseRefreshOptions(args, cfg)
		if err != nil || !options.toinenAste || !options.programmes || len(options.haut) != 2 {
			t.Fatalf("args %v: got %+v, %v", args, options, err)
		}
	}
	options, err := parseRefreshOptions([]string{"--programmes", "--yhteishaku-oid", "secondary"}, cfg)
	if err != nil || !options.toinenAste || options.programmes || options.statistics || len(options.haut) != 0 {
		t.Fatalf("secondary refresh: got %+v, %v", options, err)
	}
	options, err = parseRefreshOptions([]string{"--programmes", "--yhteishaku-oid", "configured-oid"}, cfg)
	if err != nil || options.toinenAste || !options.programmes || len(options.haut) != 1 {
		t.Fatalf("higher education refresh: got %+v, %v", options, err)
	}
}
