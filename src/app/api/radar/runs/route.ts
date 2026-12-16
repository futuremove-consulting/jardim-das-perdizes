import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { persistRadarRun, verifyRadarRun } from "@/lib/radar/persistence";
import type { RadarRunInput } from "@/lib/radar/types";

export const runtime = "nodejs";

function authorized(request: Request): boolean {
  const expected = process.env.RADAR_INGEST_TOKEN;
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!expected || !supplied) return false;
  const left = Buffer.from(expected);
  const right = Buffer.from(supplied);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: RadarRunInput;
  try {
    payload = (await request.json()) as RadarRunInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  try {
    const persisted = await persistRadarRun(payload);
    const verification = await verifyRadarRun(payload.id);
    const valid = verification.runFound
      && verification.status === "succeeded"
      && verification.observations === persisted.observationsPersisted
      && verification.snapshots === persisted.snapshotsPersisted;

    if (!valid) {
      return NextResponse.json({ error: "Read-after-write verification failed", verification }, { status: 502 });
    }
    return NextResponse.json({ ...persisted, verification }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Radar persistence failed; execution was not marked successful" }, { status: 502 });
  }
}
