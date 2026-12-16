import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import NotFound from "@/app/not-found";
import CondominiumPage from "@/app/condominios/[slug]/page";
import Header from "@/components/layout/Header";
import PageLayout from "@/components/layout/PageLayout";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import { buildPageMetadata } from "@/lib/seo/metadata";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { submitLeadAction } from "@/lib/leads/submitLead";

vi.mock("next/navigation", () => ({ usePathname: () => "/", notFound: vi.fn() }));

const contact = 'a[href^="mailto:"], a[href^="tel:"], a[href*="wa.me"], a[href*="#conversao"]';
const media = "img, picture, video, audio, iframe";

function withTheme(node: React.ReactNode) {
  return render(<ThemeProvider>{node}</ThemeProvider>);
}

describe("static-only editorial validation edition", () => {
  it("tells visitors there is no service or data collection without hiding editorial content", () => {
    const { container } = withTheme(<PageLayout><p>Guia editorial</p></PageLayout>);
    expect(screen.getByText("Versão de validação interna. Sem atendimento ou coleta de dados.")).toBeVisible();
    expect(screen.getByText("Guia editorial")).toBeVisible();
    expect(container.querySelector(contact)).toBeNull();
  });

  it("shows home editorial navigation without showing a lead form, contact link or third-party photo", () => {
    const { container } = render(<Home />);
    expect(container.querySelector("form")).toBeNull();
    expect(container.querySelector(contact)).toBeNull();
    expect(container.querySelector(media)).toBeNull();
    expect(screen.getByRole("link", { name: "Explorar condomínios" })).toBeVisible();
  });

  it("offers all 11 editorial routes in a legible native disclosure, without commercial shortcuts", () => {
    const { container } = withTheme(<Header />);
    const details = container.querySelector("details");
    expect(details).toBeInTheDocument();
    expect(within(details!).getByText("Menu do site")).toBeVisible();
    expect(details!.querySelectorAll("a")).toHaveLength(11);
    expect(container.querySelector(contact)).toBeNull();
  });

  it("keeps a usable 404 without external contact links or media", () => {
    const { container } = render(<NotFound />);
    expect(screen.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Página inicial" })).toBeVisible();
    expect(container.querySelector(contact)).toBeNull();
    expect(container.querySelector(media)).toBeNull();
  });

  it("keeps the verified Sequoia units wording, with no truncated claim, photo, form or CTA overlay", async () => {
    const page = await CondominiumPage({ params: Promise.resolve({ slug: "sequoia" }) });
    const { container } = render(page);
    expect(screen.getAllByText(/^Não divulgado$/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/incorporação em fase/i)).not.toBeInTheDocument();
    expect(container.querySelector(`${contact}, ${media}, form`)).toBeNull();
  });

  it("uses noindex without publishing a sitemap inventory or a third-party social image", () => {
    const metadata = buildPageMetadata({ title: "Validação", description: "Validação", path: "/" });
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(metadata.openGraph).not.toHaveProperty("images");
    expect(metadata.twitter).not.toHaveProperty("images");
    expect(robots()).not.toHaveProperty("sitemap");
    expect(sitemap()).toEqual([]);
  });

  it("fails closed on direct calls even if build or launch env points to a CRM", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    vi.stubEnv("APP_MODE", "prod");
    vi.stubEnv("SUPABASE_URL", "https://crm.invalid");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-only-sentinel");
    try {
      const invalidButObservable = new Proxy({}, { get: () => { throw new Error("read payload"); } });
      await expect(submitLeadAction(invalidButObservable)).resolves.toMatchObject({ ok: false, storage: "rejected", errors: { form: expect.any(String) } });
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals(); vi.unstubAllEnvs();
    }
  });
});
