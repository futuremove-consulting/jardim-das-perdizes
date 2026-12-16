import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { persistRadarRun, verifyRadarRun } from "./persistence";

const mockFetch = vi.fn();
const listing = {
  id: "11111111-1111-4111-8111-111111111111",
  operationType: "sale" as const,
  condominiumSlug: "sequoia",
  askingPriceBrl: 2500000,
  status: "active" as const,
  observedAt: "2026-12-16T12:00:00.000Z",
  source: { sourceName: "test-source", sourceListingId: "test-1", url: "https://example.test/listing/1" },
};
const input = {
  id: "22222222-2222-4222-8222-222222222222",
  startedAt: "2026-12-16T12:00:00.000Z",
  methodologyVersion: "test-1",
  recordsSeen: 1,
  recordsNormalized: 1,
  listings: [listing],
  snapshots: [{
    id: "33333333-3333-4333-8333-333333333333",
    operationType: "sale" as const,
    sampleSize: 1,
    priceMedianBrl: 2500000,
  }],
};

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "https://supabase.test");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-test");
  vi.stubGlobal("fetch", mockFetch);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  mockFetch.mockReset();
});

describe("Radar Supabase persistence", () => {
  it("writes run, listing, source, immutable observation and snapshot, then closes the run", async () => {
    mockFetch
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(JSON.stringify([{ id: "44444444-4444-4444-8444-444444444444" }]), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));

    const result = await persistRadarRun(input);
    expect(result).toMatchObject({ runId: input.id, status: "succeeded", recordsPersisted: 1, observationsPersisted: 1, snapshotsPersisted: 1 });
    expect(mockFetch).toHaveBeenCalledTimes(7);
    expect(String(mockFetch.mock.calls[3][0])).toContain("listing_sources");
    expect(String(mockFetch.mock.calls[4][0])).toContain("listing_observations");
    expect(String(mockFetch.mock.calls[5][0])).toContain("market_snapshots");
    expect(String(mockFetch.mock.calls[6][0])).toContain("radar_runs?id=eq.");
  });

  it("refuses to mix sale and rent prices before making network requests", async () => {
    const invalid = { ...input, listings: [{ ...listing, askingRentBrl: 5000 }] };
    await expect(persistRadarRun(invalid)).rejects.toThrow("segregated");
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("marks a run partial when a persistence step fails", async () => {
    mockFetch
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response("not found", { status: 404 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    await expect(persistRadarRun(input)).rejects.toThrow("Supabase request failed");
    expect(String(mockFetch.mock.calls[2][0])).toContain("radar_runs?id=eq.");
    expect(JSON.parse(mockFetch.mock.calls[2][1].body)).toMatchObject({ status: "partial" });
  });

  it("reads back persisted run status and observation/snapshot counts", async () => {
    mockFetch
      .mockResolvedValueOnce(new Response(JSON.stringify([{ status: "succeeded" }]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify([{ id: "a" }, { id: "b" }]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify([{ id: "c" }]), { status: 200 }));
    await expect(verifyRadarRun(input.id)).resolves.toEqual({
      runFound: true, status: "succeeded", observations: 2, snapshots: 1,
    });
  });
});
