import { expect, type Page, test } from "@playwright/test";

async function selectGrade(page: Page, subjectLabel: string, grade: string) {
  const trigger = page.getByRole("combobox", { name: `${subjectLabel} arvosana` });
  await trigger.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const option = page.locator('[role="listbox"][data-state="open"]').getByRole("option", { name: grade, exact: true });
  // Clicks right after navigation can land before hydration, so retry until the listbox opens.
  await expect(async () => {
    if ((await trigger.getAttribute("aria-expanded")) !== "true") {
      await trigger.click();
    }
    await expect(option).toBeVisible({ timeout: 1000 });
  }).toPass();
  await option.click();
  await expect(trigger).toContainText(grade);
}

test("/yhteishakulaskuri: calculates averages, amm points, weights, persists and clears on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/yhteishakulaskuri/");

  await expect(page.getByRole("heading", { level: 1, name: "Yhteishakulaskuri 2027" })).toBeVisible();
  expect(await page.evaluate<number>("document.documentElement.scrollWidth")).toBeLessThanOrEqual(390);

  await selectGrade(page, "Äidinkieli ja kirjallisuus", "8");
  await selectGrade(page, "Matematiikka", "9");
  await selectGrade(page, "Liikunta", "10");
  await selectGrade(page, "Musiikki", "9");
  await selectGrade(page, "Kuvataide", "8");

  // Lukio: (8 + 9) / 2 = 8,50; all 5 subjects: 44 / 5 = 8,80 -> 14 pts; top 3 arts: 27 / 3 = 9,00 -> 7 pts
  // Amm total: 2 (1. hakutoive) + 14 + 7 + 6 (perusopetus) = 29 / 32 p
  await expect(page.getByText("8,50", { exact: true })).toBeVisible();
  await expect(page.getByText("Kaikkien aineiden keskiarvo 8,80")).toBeVisible();
  await expect(page.getByText("29 / 32 p")).toBeVisible();
  await expect(page.getByRole("link", { name: /Katso lukioiden keskiarvorajat/ })).toHaveAttribute("href", "/lukiot/");

  await page.getByText("Koulutus on 1. hakutoiveeni (+2 p)").click();
  await expect(page.getByText("27 / 32 p")).toBeVisible();

  await page.getByRole("button", { name: "Valinnaiset kielet" }).click();
  await selectGrade(page, "Valinnainen A2-kieli", "10");
  // Lukio: (8 + 9 + 10) / 3 = 9,00
  await expect(page.getByText("9,00", { exact: true })).toBeVisible();

  const weightsToggle = page.getByRole("button", { name: "Näytä painokertoimet" });
  await weightsToggle.click();
  await expect(weightsToggle).toHaveAttribute("aria-pressed", "true");

  const mathWeight = page.getByRole("textbox", { name: "Matematiikka painokerroin" });
  await mathWeight.fill("0");
  await expect(mathWeight).toHaveValue("1");
  await mathWeight.fill("5");
  await expect(mathWeight).toHaveValue("1");
  await mathWeight.fill("2");
  await expect(mathWeight).toHaveValue("2");

  const musicWeight = page.getByRole("textbox", { name: "Musiikki painokerroin" });
  await musicWeight.fill("1,5");
  await expect(musicWeight).toHaveValue("1,5");

  // Weighted lukio: (8*1 + 9*2 + 10*1 + 9*1.5) / (1 + 2 + 1 + 1.5) = 49.5 / 5.5 = 9,00
  const weightsTable = page.getByRole("table", { name: "Lukion painokertoimet" });
  await expect(weightsTable).toContainText("Matematiikka");
  await expect(weightsTable).toContainText("2×");
  await expect(weightsTable).toContainText("Musiikki");
  await expect(weightsTable).toContainText("1,5×");

  // Persists across reload (all 6 subjects avg 9,00 -> 15 pts + 7 arts + 6 completion = 28 / 32 p)
  await page.reload();
  await expect(page.getByRole("button", { name: "Näytä painokertoimet" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("table", { name: "Lukion painokertoimet" })).toContainText("Matematiikka");
  await expect(page.getByText("28 / 32 p")).toBeVisible();

  // Clear resets grades and weights
  await page.getByRole("button", { name: "Tyhjennä arvosanat" }).click();
  await expect(page.getByRole("table", { name: "Lukion painokertoimet" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Tyhjennä arvosanat" })).toHaveCount(0);
});

test("/yhteishakulaskuri: warns on grade 4 and is linked from Toinen aste navigation", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("tabpanel", { name: "Toinen aste" }).getByRole("link", { name: "Yhteishakulaskuri" }),
  ).toHaveAttribute("href", "/yhteishakulaskuri/");

  await page.goto("/hakijalle/");
  await expect(
    page.getByRole("tabpanel", { name: "Toinen aste" }).getByRole("link", { name: /^yhteishakulaskuri/ }),
  ).toHaveAttribute("href", "/yhteishakulaskuri/");

  await page.goto("/yhteishakulaskuri/");
  await selectGrade(page, "Matematiikka", "4");
  await expect(page.getByText(/Hylätty arvosana \(4\)/)).toBeVisible();
});
