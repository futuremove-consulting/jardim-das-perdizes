import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Home from "./page";
import { localBusinessSchema } from "@/lib/seo/schemas";

const INTENT_LINKS = [
  { label: /morar/i, href: "/para-morar" },
  { label: /investir/i, href: "/para-investir" },
  { label: /vender ou alugar/i, href: "/venda-ou-alugue" },
  { label: /trabalhar/i, href: "/para-trabalhar" },
];

describe("Home identity page", () => {
  it("renders the site brand as a heading", () => {
    render(<Home />);
    expect(
      screen.getByRole("heading", { level: 1, name: /jardim das perdizes/i })
    ).toBeInTheDocument();
  });

  it("renders the four intent cards linking to real phase-1 routes", () => {
    const { container } = render(<Home />);
    for (const intent of INTENT_LINKS) {
      const link = screen.getByRole("link", { name: intent.label });
      expect(link).toBeInTheDocument();
      expect(link.getAttribute("href")).toBe(intent.href);
    }
    expect(container).toBeTruthy();
  });

  it("embeds the WebSite JSON-LD script from the schema builder", () => {
    const { container } = render(<Home />);
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).not.toBeNull();
    const parsed = JSON.parse(script!.textContent as string);
    expect(parsed["@type"]).toBe(localBusinessSchema()["@type"]);
    expect(parsed["@type"]).toBe("WebSite");
    expect(parsed.name).toBe(localBusinessSchema().name);
  });

  it("has an editorial action and no commercial CTA or misleading demo message", () => {
    render(<Home />);
    expect(screen.getByRole("link", { name: "Explorar condomínios" })).toBeVisible();
    expect(screen.queryByText(/modo demonstração|fale com um especialista/i)).not.toBeInTheDocument();
  });
});
