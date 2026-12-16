import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import CondominiumPage, { generateMetadata } from "./page";

describe("condominium [slug] page", () => {
  it("renders Reserva Manacá confirmed towers, blocks and delivery status", async () => {
    const element = await CondominiumPage({
      params: Promise.resolve({ slug: "reserva-manaca" }),
    });
    render(element);

    expect(
      screen.getByRole("heading", { level: 1, name: /reserva manacá/i })
    ).toBeInTheDocument();
    for (const block of [
      "Andorinha",
      "Sabiá",
      "Arara",
      "Cacatua",
      "Falcão",
      "Jacutinga",
    ]) {
      expect(screen.getByText(block)).toBeInTheDocument();
    }
    expect(screen.getAllByText(/entregue/i).length).toBeGreaterThan(0);
  });

  it("renders Recanto Jacarandá unconfirmed-towers disclosure", async () => {
    const element = await CondominiumPage({
      params: Promise.resolve({ slug: "recanto-jacaranda" }),
    });
    render(element);

    expect(
      screen.getByText(/torres não identificadas publicamente/i)
    ).toBeInTheDocument();
  });

  it("derives per-page metadata (title + canonical) from the shared factory", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: "reserva-manaca" }),
    });

    expect(metadata.title).toContain("Reserva Manacá");
    expect(metadata.alternates?.canonical).toContain(
      "/condominios/reserva-manaca/"
    );
  });

  it("renders Sequoia as breve lançamento with undisclosed-units note and dated source", async () => {
    const element = await CondominiumPage({
      params: Promise.resolve({ slug: "sequoia" }),
    });
    render(element);

    expect(screen.getAllByText(/breve lançamento/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/^não divulgado$/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/incorporação em fase/i)).not.toBeInTheDocument();
    expect(screen.getByText(/tecnisa\.com\.br\/imoveis\/sequoia/i)).toBeInTheDocument();
    expect(screen.getByText("4 dormitórios — 148 m²")).toBeInTheDocument();
  });

  it("renders Reserva Figueiras 'Pronto para morar' with the reconciliation note", async () => {
    const element = await CondominiumPage({
      params: Promise.resolve({ slug: "reserva-figueiras" }),
    });
    render(element);

    expect(screen.getAllByText(/pronto para morar/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/outubro de 2026/i)).toBeInTheDocument();
    expect(screen.getByText(/captura 31\/08\/2026/i)).toBeInTheDocument();
  });

  it("emits ApartmentComplex + BreadcrumbList JSON-LD on product pages", async () => {
    const element = await CondominiumPage({
      params: Promise.resolve({ slug: "reserva-manaca" }),
    });
    const { container } = render(element);

    const scripts = container.querySelectorAll(
      'script[type="application/ld+json"]'
    );
    expect(scripts).toHaveLength(2);
    const types = Array.from(scripts).map(
      (s) => (JSON.parse(s.textContent!) as { "@type": string })["@type"]
    );
    expect(types).toEqual(["ApartmentComplex", "BreadcrumbList"]);

    const complex = JSON.parse(scripts[0].textContent!) as Record<
      string,
      unknown
    >;
    expect(complex.name).toBe("Reserva Manacá");
    // Manacá has a disclosed unit count; undisclosed products omit the field.
    expect(complex.numberOfAccommodationUnits).toBeDefined();

    const breadcrumbs = JSON.parse(scripts[1].textContent!) as {
      itemListElement: Array<{ item: string }>;
    };
    expect(breadcrumbs.itemListElement[2].item).toContain(
      "/condominios/reserva-manaca/"
    );
  });
});