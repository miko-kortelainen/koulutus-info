import { expect, type Page, test } from "@playwright/test";

test.describe.configure({ mode: "parallel" });

test.afterEach(async ({ page }) => {
  expect((await page.pageErrors()).map((error) => error.message)).toEqual([]);
});

async function selectSortOption(page: Page, option: string) {
  const combobox = page.getByRole("combobox", { name: "Järjestys" });
  const optionToSelect = page.getByRole("option", { name: option, exact: true });
  // click can land before hydration, so retry until the listbox opens
  await expect(async () => {
    if (!(await optionToSelect.isVisible())) {
      await combobox.click();
    }
    await expect(optionToSelect).toBeVisible({ timeout: 1000 });
  }).toPass();
  await optionToSelect.click();
  await expect(optionToSelect).toHaveCount(0);
}

async function openSourcesAccordion(page: Page) {
  const trigger = page.getByRole("button", { name: "Mihin luvut perustuu?" });
  await expect(async () => {
    if ((await trigger.getAttribute("aria-expanded")) !== "true") {
      // @zag-js/accordion handles click in focused state; blur if focused pre-hydration
      await trigger.blur();
      await trigger.click();
    }
    await expect(trigger).toHaveAttribute("aria-expanded", "true", { timeout: 1000 });
  }).toPass();
  return trigger;
}

test("/amk-puntari: renders default degree metrics, fits mobile width, and opens sources accordion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/amk-puntari/");

  await expect(page.getByRole("heading", { exact: true, level: 1, name: "AMK-puntari" })).toBeVisible();
  expect(await page.evaluate<number>("document.documentElement.scrollWidth")).toBeLessThanOrEqual(390);

  const picker = page.getByRole("combobox", { name: "Valitse tutkinto" });
  await expect(picker).toHaveValue("Agrologi (AMK)");
  await expect(page.getByText("255 vastaajaa (AVOP 2025)", { exact: true })).toBeVisible();

  const metrics = page.locator("dl");
  await expect(metrics.locator("dt")).toHaveText([
    "Opiskelijatyytyväisyys",
    "Opetuksen laatu",
    "Harjoittelun laatu",
    "Opintojen hyöty työelämässä",
    "Opintojen keskeyttäjät tai alanvaihtajat",
  ]);
  await expect(metrics).toContainText("5,70 / 7");
  await expect(metrics).toContainText("5,60 / 7");
  await expect(metrics).toContainText("6,00 / 7");
  await expect(metrics).toContainText("4,30 / 6");
  await expect(metrics).toContainText("12 / 100");

  const sourcesTrigger = await openSourcesAccordion(page);
  await expect(page.getByText("AMK-opiskelijapalaute (AVOP 2025)")).toBeVisible();
  await expect(page.getByText("AMK-opintojen kulku (2023/2024)")).toBeVisible();
  await expect(page.getByText("AMK-uraseuranta (2026)")).toBeVisible();

  await sourcesTrigger.click();
  await expect(sourcesTrigger).toHaveAttribute("aria-expanded", "false");
});

test("/amk-puntari: searches and selects degrees in the picker, including missing metrics", async ({ page }) => {
  await page.goto("/amk-puntari/");

  const picker = page.getByRole("combobox", { name: "Valitse tutkinto" });
  await expect(picker).toHaveValue("Agrologi (AMK)");

  // input can miss keystrokes before hydration, so retry until filtered empty state appears
  await expect(async () => {
    await picker.click();
    await picker.fill("xxxnotexist");
    await expect(page.getByText("Tutkintoja ei löytynyt.", { exact: true })).toBeVisible({ timeout: 1000 });
  }).toPass();

  const teatteriOption = page.getByRole("option", { name: "Teatteripedagogi (AMK)", exact: true });
  await picker.fill("teatteripedagogi");
  await expect(teatteriOption).toBeVisible();
  await teatteriOption.click();

  await expect(picker).toHaveValue("Teatteripedagogi (AMK)");
  const metrics = page.locator("dl");
  await expect(metrics.getByText("Ei tietoa", { exact: true })).toHaveCount(2);

  await picker.click();
  const ensihoitajaOption = page.getByRole("option", { name: "Ensihoitaja (AMK)", exact: true });
  await picker.fill("ensihoitaja");
  await expect(ensihoitajaOption).toBeVisible();
  await ensihoitajaOption.click();

  await expect(picker).toHaveValue("Ensihoitaja (AMK)");
  await expect(metrics).toContainText("5,90 / 7");
  await expect(metrics).toContainText("5,03 / 6");
  await expect(metrics).toContainText("5 / 100");
});

test("/amk-puntari: sorts, flips direction, paginates, and selects a degree from a card", async ({ page }) => {
  await page.goto("/amk-puntari/");

  const cards = page.locator("ol > li button");
  await expect(cards).toHaveCount(6);
  await expect(cards.first()).toContainText("#1");
  await expect(cards.first()).toContainText("Ensihoitaja (AMK)");
  await expect(cards.first()).toContainText("Kokonaisarvio (86,8 / 100)");

  // clicking a card updates the top detail panel
  await expect(async () => {
    await cards.nth(1).click();
    await expect(page.getByRole("combobox", { name: "Valitse tutkinto" })).toHaveValue("Geronomi (AMK)", {
      timeout: 1000,
    });
  }).toPass();
  await expect(page.locator("dl")).toContainText("5,13 / 6");

  // pagination advances and returns
  await page.getByRole("button", { name: "Seuraava sivu" }).click();
  await expect(cards.first()).toContainText("#7");
  await expect(cards.first()).toContainText("Kuntoutuksen ohjaaja (AMK)");

  // changing sort resets back to page 1 and defaults dropout to ascending (lowest first)
  await selectSortOption(page, "Opintojen keskeyttäjät tai alanvaihtajat");
  await expect(page.getByRole("button", { name: "Pienin ensin, käännä laskevaksi" })).toBeVisible();
  await expect(cards.first()).toContainText("#1");
  await expect(cards.first()).toContainText("Teatteri-ilmaisun ohjaaja (AMK)");
  await expect(cards.first()).toContainText("3 / 100");

  // switching to work usefulness resets direction back to descending
  await selectSortOption(page, "Opintojen hyöty työelämässä");
  await expect(page.getByRole("button", { name: "Suurin ensin, käännä nousevaksi" })).toBeVisible();
  await expect(cards.first()).toContainText("#1");
  await expect(cards.first()).toContainText("Geronomi (AMK)");

  // flipping direction on overall score puts the lowest scored degree first
  await selectSortOption(page, "Kokonaisarvio");
  await page.getByRole("button", { name: "Suurin ensin, käännä nousevaksi" }).click();
  await expect(page.getByRole("button", { name: "Pienin ensin, käännä laskevaksi" })).toBeVisible();
  await expect(cards.first()).toContainText("#1");
  await expect(cards.first()).toContainText("Hammasteknikko (AMK)");
  await expect(cards.first()).toContainText("Kokonaisarvio (68,7 / 100)");

  // degrees without overall score sit at the end without a #rank
  await page.getByRole("button", { name: "Sivu 13/13" }).click();
  await expect(cards.first()).toContainText("Kokonaisarvio (Ei tietoa)");
  await expect(cards.first()).not.toContainText("#");
});
