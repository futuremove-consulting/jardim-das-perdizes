import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import CommercialPage from "@/app/para-trabalhar/[modality]/[slug]/page";
import MarketPage, { metadata } from "@/app/mercado-e-dados/page";

const commercial = [
  ["comprar", "time-office-salas"],
  ["alugar", "time-office-salas"],
  ["comprar", "time-corporate-lajes"],
  ["alugar", "time-corporate-lajes"],
] as const;

describe("editorial validation follow-up", () => {
  it("makes the mobile theme control at least 44 CSS pixels in both directions", () => {
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    expect(screen.getByRole("button", { name: /ativar tema/i })).toHaveClass("min-h-11", "min-w-11", "shrink-0");
  });

  it.each(commercial)("keeps each spec in a valid definition-list group for %s/%s", async (modality, slug) => {
    const page = await CommercialPage({ params: Promise.resolve({ modality, slug }) });
    const { container } = render(page);
    const specs = Array.from(container.querySelectorAll("dl")).find(dl => dl.textContent?.includes("Área"));
    expect(specs).toBeDefined();
    expect(specs!.children.length).toBeGreaterThanOrEqual(3);
    for (const item of specs!.children) {
      expect(item.tagName).toBe("DIV");
      expect(Array.from(item.children).map(e => e.tagName)).toEqual(["DT", "DD"]);
    }
  });

  it("says price and rent series are in preparation in the page introduction and metadata", () => {
    render(<MarketPage />);
    expect(screen.getByText(/As séries de preços e aluguéis ainda estão em preparação/i)).toBeVisible();
    expect(metadata.description).toMatch(/séries de preços e aluguéis em preparação/i);
  });
});

describe("commercial delivery label", () => {
  it("never uses the residential 'Pronto para morar' badge on commercial sheets", async () => {
    for (const [modality, slug] of commercial) {
      const page = await CommercialPage({ params: Promise.resolve({ modality, slug }) });
      const { container } = render(page);
      expect(container.textContent).not.toContain("Pronto para morar");
    }
  });
  it("shows source-sustained 'Pronto para uso' for TIME Office and 'Entregue' for TIME Corporate", async () => {
    const office = await CommercialPage({ params: Promise.resolve({ modality: "comprar", slug: "time-office-salas" }) });
    const { container: c1 } = render(office);
    expect(c1.textContent).toContain("Pronto para uso");
    const corporate = await CommercialPage({ params: Promise.resolve({ modality: "comprar", slug: "time-corporate-lajes" }) });
    const { container: c2 } = render(corporate);
    expect(c2.textContent).toContain("Entregue");
  });
});
