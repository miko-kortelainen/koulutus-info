import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import QuickLinkTabs from "@/components/quickLinks/QuickLinkTabs";
import { renderWithChakra } from "@/test/render";

function ControlledQuickLinkTabs() {
  const [value, setValue] = useState("toinen-aste");
  return <QuickLinkTabs onValueChange={setValue} value={value} />;
}

function stubResizeObserver() {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
}

test("shows toinen aste quick links by default", () => {
  stubResizeObserver();
  renderWithChakra(<ControlledQuickLinkTabs />);

  expect(screen.getByRole("tablist", { name: "Pikalinkit koulutusasteittain" })).toBeInTheDocument();
  const toinenAste = screen.getByRole("tab", { name: "Toinen aste" });
  expect(toinenAste).toHaveAttribute("aria-selected", "true");
  expect(toinenAste.id).toMatch(/^\S+$/);
  expect(toinenAste.getAttribute("aria-controls")).toMatch(/^\S+$/);

  const panel = screen.getByRole("tabpanel", { name: "Toinen aste" });
  expect(
    within(panel)
      .getAllByRole("link")
      .slice(0, 2)
      .map((link) => link.getAttribute("href")),
  ).toEqual(["/lukiot/", "/yo-pisterajat/"]);
  expect(within(panel).getByRole("link", { name: /^keskiarvorajat(\s|$)/ })).toHaveAttribute("href", "/lukiot/");
  expect(within(panel).getByRole("link", { name: /^yo-kokeiden pisterajat(\s|$)/ })).toHaveAttribute(
    "href",
    "/yo-pisterajat/",
  );
  expect(within(panel).getByRole("link", { name: /^koulutukset/ })).toHaveAttribute(
    "href",
    "/koulutukset/toinen-aste/",
  );
  expect(within(panel).queryByRole("link", { name: /^todistusvalintalaskuri(\s|$)/ })).not.toBeInTheDocument();
});

test("switches to korkeakoulutus quick links", async () => {
  stubResizeObserver();
  const user = userEvent.setup();
  renderWithChakra(<ControlledQuickLinkTabs />);

  expect(
    within(screen.getByRole("tabpanel", { name: "Toinen aste" })).getByRole("link", { name: /^hakijamäärät/ }),
  ).toHaveAttribute("href", "/hakijamaarat/toinen-aste/");
  await user.click(screen.getByRole("tab", { name: "Korkeakoulutus" }));

  expect(screen.getByRole("tab", { name: "Korkeakoulutus" })).toHaveAttribute("aria-selected", "true");

  const panel = screen.getByRole("tabpanel", { name: "Korkeakoulutus" });
  expect(within(panel).getByRole("link", { name: /^todistusvalintalaskuri(\s|$)/ })).toHaveAttribute(
    "href",
    "/todistusvalintalaskuri/",
  );
  expect(within(panel).queryByRole("link", { name: /^keskiarvorajat(\s|$)/ })).not.toBeInTheDocument();
  expect(within(panel).queryByRole("link", { name: /^yo-kokeiden pisterajat(\s|$)/ })).not.toBeInTheDocument();
});
