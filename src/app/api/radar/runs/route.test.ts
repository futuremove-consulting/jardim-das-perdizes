import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/radar/persistence", () => ({
  persistRadarRun: vi.fn(),
  verifyRadarRun: vi.fn(),
}));
import { persistRadarRun, verifyRadarRun } from "@/lib/radar/persistence";
import { POST } from "./route";

const payload = {
  id: "22222222-2222-4222-8222-222222222222",
  startedAt: "2026-12-16T12:00:00.000Z",
  methodologyVersion: "test-1",
  recordsSeen: 1,
  recordsNormalized: 1,
  listings: [],
  snapshots: [],
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("POST /api/radar/runs", () => {
  it("rejects requests without the ingest token", async () => {
    const response = await POST(new NextRequest("http://localhost/api/radar/runs", {
      method: "POST", body: JSON.stringify(payload),
    }));
    expect(response.status).toBe(401);
    expect(persistRadarRun).not.toHaveBeenCalled();
  });

  it("persists and verifies an authorized run", async () => {
    vi.stubEnv("RADAR_INGEST_TOKEN", "radar-secret");
    vi.mocked(persistRadarRun).mockResolvedValue({
      runId: payload.id, status: "succeeded", recordsPersisted: 0,
      observationsPersisted: 0, snapshotsPersisted: 0,
    });
    vi.mocked(verifyRadarRun).mockResolvedValue({
      runFound: true, status: "succeeded", observations: 0, snapshots: 0,
    });
    const response = await POST(new NextRequest("http://localhost/api/radar/runs", {
      method: "POST",
      headers: { authorization: "Bearer radar-secret", "content-type": "application/json" },
      body: JSON.stringify(payload),
    }));
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ runId: payload.id, verification: { status: "succeeded" } });
  });

  it("does not return success when read-after-write verification fails", async () => {
    vi.stubEnv("RADAR_INGEST_TOKEN", "radar-secret");
    vi.mocked(persistRadarRun).mockResolvedValue({
      runId: payload.id, status: "succeeded", recordsPersisted: 0,
      observationsPersisted: 0, snapshotsPersisted: 0,
    });
    vi.mocked(verifyRadarRun).mockResolvedValue({
      runFound: true, status: "succeeded", observations: 1, snapshots: 0,
    });
    const response = await POST(new NextRequest("http://localhost/api/radar/runs", {
      method: "POST",
      headers: { authorization: "Bearer radar-secret", "content-type": "application/json" },
      body: JSON.stringify(payload),
    }));
    expect(response.status).toBe(502);
  });
});
