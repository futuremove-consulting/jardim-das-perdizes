import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

describe("offline validation build contract", () => {
  it("requires private build configuration, uses static export and exposes no additional public toggle", () => {
    const config = source("next.config.ts");
    expect(config).toContain("process.env.VALIDATION_ONLY");
    expect(config).not.toContain("NEXT_PUBLIC_VALIDATION_ONLY");
    expect(config).toMatch(/output:\s*"export"/);
  });

  it("loads the canonical brand token stylesheet and does not fetch remote fonts", () => {
    const css = source("src/app/globals.css");
    expect(css).toContain('@import "./jdp-brand.css"');
    expect(source("src/app/layout.tsx")).not.toContain("next/font/google");
  });

  it("packages through a static-only media allowlist with self-only network and no form actions", () => {
    const packer = source("scripts/package-validation.py");
    expect(packer).toContain("form-action 'none'");
    expect(packer).toContain("connect-src 'self'");
    expect(packer).toContain("X-Robots-Tag");
    expect(packer).toContain('"functions": 0');
  });
});
