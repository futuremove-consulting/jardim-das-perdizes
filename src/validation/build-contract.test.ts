import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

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

  it("uses sufficiently dark secondary text on the branded light surfaces", () => {
    const text = source("src/app/globals.css").match(/--muted: (#\w{6});/)?.[1];
    expect(text).toBeDefined();
    const lumi = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
      .reduce((sum, x, i) => sum + x * [0.2126, 0.7152, 0.0722][i], 0);
    expect((lumi("#eef3e3") + 0.05) / (lumi(text!) + 0.05)).toBeGreaterThanOrEqual(4.5);
  });

  it("packages through a static-only media allowlist with self-only network and no form actions", () => {
    const packer = source("scripts/package-validation.py");
    expect(packer).toContain("form-action 'none'");
    expect(packer).toContain("connect-src 'self'");
    expect(packer).toContain("X-Robots-Tag");
    expect(packer).toContain('"functions": 0');
  });

  it("defines a release-ref-only independent check with no deployment or write permissions", () => {
    const workflow = source(".github/workflows/validation-release.yml");
    expect(workflow).toContain("release/jdp-validation-20261216");
    expect(workflow).toContain("contents: read");
    expect(workflow).toContain("pnpm install --frozen-lockfile");
    expect(workflow).toContain("pnpm test");
    expect(workflow).toContain("pnpm lint");
    expect(workflow).toContain("VALIDATION_ONLY: '1'");
    expect(workflow).toContain("scripts/package-validation.py");
    expect(workflow).not.toMatch(/pull_request_target|contents: write|vercel deploy|secrets\./);
  });
});
