import { describe, expect, it } from "vitest";
import sitemap from "./sitemap";

describe("validation sitemap", () => {
  it("does not publish a sitemap inventory even when a site URL is configured", () => {
    expect(sitemap()).toEqual([]);
  });
});
