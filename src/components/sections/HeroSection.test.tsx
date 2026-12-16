import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import HeroSection from "./HeroSection";

it("renders the home hero with a dark background and no implicit image request", () => {
  render(<HeroSection />);
  const heading = screen.getByRole("heading", { name: /Jardim das Perdizes/ });
  expect(heading.closest("section")).toHaveClass("bg-[var(--hero-surface,#0f172a)]");
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Explorar condomínios" })).toHaveAttribute("href", "/condominios");
});
