import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import Header from "./Header";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import { NAV_MAIN, NAV_SECONDARY } from "@/lib/routes";

// ActiveLink (client) reads usePathname — mock with a mutable current path so
// tests can drive the aria-current active state.
const currentPath = vi.hoisted(() => ({ value: "/" }));
vi.mock("next/navigation", () => ({
  usePathname: () => currentPath.value,
}));

// Next's Link normalizes trailing slashes in the rendered href, so compare
// paths against their canonical (trailing-slash-stripped, root "/") form.
function canonical(path: string): string {
  if (path === "/") return "/";
  return path.replace(/\/+$/, "");
}

function renderHeader() {
  return render(
    <ThemeProvider>
      <Header />
    </ThemeProvider>
  );
}

describe("Header", () => {
  beforeEach(() => {
    currentPath.value = "/";
  });

  it("renders all main nav items as links with correct hrefs", () => {
    renderHeader();
    for (const item of NAV_MAIN) {
      const links = screen.getAllByRole("link", { name: item.label });
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) {
        expect(link).toHaveAttribute("href", canonical(item.path));
      }
    }
  });

  it("renders all secondary nav items as links with correct hrefs", () => {
    renderHeader();
    for (const item of NAV_SECONDARY) {
      const links = screen.getAllByRole("link", { name: item.label });
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) {
        expect(link).toHaveAttribute("href", canonical(item.path));
      }
    }
  });

  it("marks the active section with aria-current=page", () => {
    currentPath.value = "/para-morar/";
    renderHeader();
    for (const link of screen.getAllByRole("link", { name: "Para Morar" })) {
      expect(link).toHaveAttribute("aria-current", "page");
    }
    for (const link of screen.getAllByRole("link", { name: "Home" })) {
      expect(link).not.toHaveAttribute("aria-current");
    }
  });

  it("keeps navigation without exposing commercial contact", () => {
    renderHeader();
    expect(screen.getAllByRole("link", { name: "Para Morar" }).length).toBeGreaterThan(0);
    expect(screen.queryByRole("link", { name: /enviar solicitação|falar agora/i })).not.toBeInTheDocument();
    expect(document.querySelector('a[href*="wa.me"], a[href^="mailto:"], a[href^="tel:"]')).toBeNull();
  });

  it("closes the mobile disclosure after choosing an editorial link", () => {
    const { container } = renderHeader();
    const details = container.querySelector("details")!;
    expect(within(details).getByText("Menu do site")).toBeInTheDocument();
    details.open = true;
    fireEvent.click(within(details).getByRole("link", { name: "Mercado" }));
    expect(details.open).toBe(false);
  });

  it("renders the theme toggle in the header", () => {
    renderHeader();
    expect(screen.getAllByRole("button", { name: /tema/i }).length).toBeGreaterThan(0);
  });
});
