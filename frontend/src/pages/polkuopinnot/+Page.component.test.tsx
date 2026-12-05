import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import PolkuopinnotPage from "@/pages/polkuopinnot/+Page";
import { renderWithChakra } from "@/test/render";

test("renders intro, steps, and section headings", () => {
  renderWithChakra(<PolkuopinnotPage />);

  expect(screen.getByRole("heading", { level: 1, name: "Polkuopinnot" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: "Mitä polkuopinnot ovat?" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: "Polkuopinnoista tutkinto-opiskelijaksi" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: "Mitkä koulut tarjoavat polkuopintoja?" })).toBeInTheDocument();

  expect(screen.getByRole("heading", { level: 3, name: "Ilmoittaudu polkuopintoihin" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 3, name: "Opiskele" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 3, name: "Hae tutkinto-opiskelijaksi" })).toBeInTheDocument();
});

test("expands FAQ accordion items when clicked", async () => {
  const user = userEvent.setup();
  renderWithChakra(<PolkuopinnotPage />);

  const whoTrigger = screen.getByRole("button", { name: "Kuka voi hakea polkuopintoihin?" });
  expect(whoTrigger).toHaveAttribute("aria-expanded", "false");
  await user.click(whoTrigger);
  expect(whoTrigger).toHaveAttribute("aria-expanded", "true");
  expect(
    screen.getByText("Moniin AMK-polkuopintoihin voit hakea aiemmasta koulutuksestasi riippumatta."),
  ).toBeVisible();

  const whomTrigger = screen.getByRole("button", { name: "Kenelle polkuopinnot sopivat?" });
  await user.click(whomTrigger);
  expect(whomTrigger).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("haluat kokeilla alaa ennen tutkintoon sitoutumista.")).toBeVisible();
});

test("renders all 22 AMK cards with valid links and existing local AVIF logos", () => {
  renderWithChakra(<PolkuopinnotPage />);

  const articles = screen.getAllByRole("article");
  expect(articles).toHaveLength(22);

  for (const article of articles) {
    const heading = within(article).getByRole("heading", { level: 3 });
    expect(heading.textContent?.trim()).not.toBe("");

    const links = within(article).getAllByRole("link");
    expect(links).toHaveLength(2);
    for (const link of links) {
      expect(link.getAttribute("href")).toMatch(/^https:\/\//);
    }

    const img = article.querySelector("img");
    expect(img).not.toBeNull();
    const src = img?.getAttribute("src") ?? "";
    expect(src).toMatch(/^\/images\/schools\/[a-z-]+\.avif$/);
    expect(existsSync(resolve(process.cwd(), "public", src.slice(1)))).toBe(true);
  }
});
