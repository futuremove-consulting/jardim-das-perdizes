import type {
  RadarListingInput,
  RadarRunInput,
  RadarRunResult,
  RadarSnapshotInput,
} from "./types";

const requiredEnv = () => {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Radar persistence is not configured");
  return { url, key };
};

async function supabaseRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const { url, key } = requiredEnv();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Supabase request failed (${response.status}): ${detail.slice(0, 300)}`);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

async function condominiumId(slug?: string | null): Promise<string | null> {
  if (!slug) return null;
  const rows = await supabaseRequest<{ id: string }[]>(
    `condominiums?slug=eq.${encodeURIComponent(slug)}&select=id&limit=1`,
  );
  if (!rows[0]) throw new Error(`Unknown canonical condominium slug: ${slug}`);
  return rows[0].id;
}

function listingRow(item: RadarListingInput, condoId: string | null) {
  return {
    id: item.id,
    operation_type: item.operationType,
    property_type: "apartment",
    condominium_id: condoId,
    tower: item.tower ?? null,
    unit_reference: item.unitReference ?? null,
    property_condition: item.propertyCondition ?? "unknown",
    bedrooms: item.bedrooms ?? null,
    suites: item.suites ?? null,
    bathrooms: item.bathrooms ?? null,
    parking_spots: item.parkingSpots ?? null,
    usable_area_m2: item.usableAreaM2 ?? null,
    total_area_m2: item.totalAreaM2 ?? null,
    layout_type: item.layoutType ?? null,
    asking_price_brl: item.operationType === "sale" ? item.askingPriceBrl ?? null : null,
    asking_rent_brl: item.operationType === "rent" ? item.askingRentBrl ?? null : null,
    condo_fee_brl: item.condoFeeBrl ?? null,
    iptu_brl: item.iptuBrl ?? null,
    status: item.status,
    first_seen_at: item.firstSeenAt ?? item.observedAt,
    last_seen_at: item.lastSeenAt ?? item.observedAt,
    removed_at: item.removedAt ?? null,
    dedupe_group_id: item.dedupeGroupId ?? null,
    evidence_grade: item.evidenceGrade ?? null,
    updated_at: new Date().toISOString(),
  };
}

async function persistListing(item: RadarListingInput, runId: string): Promise<void> {
  const condoId = await condominiumId(item.condominiumSlug);
  await supabaseRequest("listings?on_conflict=id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(listingRow(item, condoId)),
  });
  await supabaseRequest("listing_sources?on_conflict=source_name,source_listing_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      listing_id: item.id,
      source_name: item.source.sourceName,
      source_listing_id: item.source.sourceListingId ?? `url:${item.source.url}`,
      canonical_url: item.source.url,
      first_seen_at: item.firstSeenAt ?? item.observedAt,
      last_seen_at: item.lastSeenAt ?? item.observedAt,
      source_status: item.source.sourceStatus ?? item.status,
      updated_at: new Date().toISOString(),
    }),
  });
  await supabaseRequest("listing_observations?on_conflict=listing_id,run_id", {
    method: "POST",
    headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
    body: JSON.stringify({
      listing_id: item.id,
      run_id: runId,
      observed_at: item.observedAt,
      asking_price_brl: item.operationType === "sale" ? item.askingPriceBrl ?? null : null,
      asking_rent_brl: item.operationType === "rent" ? item.askingRentBrl ?? null : null,
      condo_fee_brl: item.condoFeeBrl ?? null,
      iptu_brl: item.iptuBrl ?? null,
      usable_area_m2: item.usableAreaM2 ?? null,
      status: item.status,
      raw_attributes: item.rawAttributes ?? {},
      evidence_url: item.source.url,
    }),
  });
}

async function persistSnapshot(item: RadarSnapshotInput, runId: string): Promise<void> {
  const condoId = await condominiumId(item.condominiumSlug);
  await supabaseRequest("market_snapshots?on_conflict=id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      id: item.id,
      run_id: runId,
      operation_type: item.operationType,
      condominium_id: condoId,
      property_condition: item.propertyCondition ?? null,
      typology_key: item.typologyKey ?? null,
      area_min_m2: item.areaMinM2 ?? null,
      area_max_m2: item.areaMaxM2 ?? null,
      sample_size: item.sampleSize,
      price_median_brl: item.operationType === "sale" ? item.priceMedianBrl ?? null : null,
      price_mean_brl: item.operationType === "sale" ? item.priceMeanBrl ?? null : null,
      price_p25_brl: item.operationType === "sale" ? item.priceP25Brl ?? null : null,
      price_p75_brl: item.operationType === "sale" ? item.priceP75Brl ?? null : null,
      price_per_m2_median_brl: item.operationType === "sale" ? item.pricePerM2MedianBrl ?? null : null,
      rent_median_brl: item.operationType === "rent" ? item.rentMedianBrl ?? null : null,
      rent_per_m2_median_brl: item.operationType === "rent" ? item.rentPerM2MedianBrl ?? null : null,
      coverage: item.coverage ?? {},
    }),
  });
}

export async function persistRadarRun(input: RadarRunInput): Promise<RadarRunResult> {
  if (!input.id || !input.methodologyVersion) throw new Error("run id and methodology version are required");
  if (input.recordsSeen < input.recordsNormalized || input.recordsNormalized < input.listings.length) {
    throw new Error("Radar run counters are inconsistent");
  }
  if (input.listings.some((item) =>
    (item.operationType === "sale" && item.askingRentBrl != null) ||
    (item.operationType === "rent" && item.askingPriceBrl != null)
  )) throw new Error("Sale and rent asking prices must remain segregated");

  await supabaseRequest("radar_runs?on_conflict=id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      id: input.id,
      started_at: input.startedAt,
      status: "running",
      methodology_version: input.methodologyVersion,
      source_summary: input.sourceSummary ?? {},
      records_seen: input.recordsSeen,
      records_normalized: input.recordsNormalized,
      records_persisted: 0,
      finished_at: null,
      error_summary: null,
    }),
  });

  try {
    for (const item of input.listings) await persistListing(item, input.id);
    for (const item of input.snapshots) await persistSnapshot(item, input.id);

    await supabaseRequest(`radar_runs?id=eq.${encodeURIComponent(input.id)}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        status: "succeeded",
        finished_at: new Date().toISOString(),
        records_persisted: input.listings.length,
        error_summary: null,
      }),
    });

    return {
      runId: input.id,
      status: "succeeded",
      recordsPersisted: input.listings.length,
      observationsPersisted: input.listings.length,
      snapshotsPersisted: input.snapshots.length,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown persistence error";
    await supabaseRequest(`radar_runs?id=eq.${encodeURIComponent(input.id)}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        status: "partial",
        finished_at: new Date().toISOString(),
        error_summary: message.slice(0, 1000),
      }),
    }).catch(() => undefined);
    throw error;
  }
}

export async function verifyRadarRun(runId: string): Promise<{
  runFound: boolean;
  status: string | null;
  observations: number;
  snapshots: number;
}> {
  const [runs, observations, snapshots] = await Promise.all([
    supabaseRequest<{ status: string }[]>(`radar_runs?id=eq.${encodeURIComponent(runId)}&select=status&limit=1`),
    supabaseRequest<{ id: string }[]>(`listing_observations?run_id=eq.${encodeURIComponent(runId)}&select=id`),
    supabaseRequest<{ id: string }[]>(`market_snapshots?run_id=eq.${encodeURIComponent(runId)}&select=id`),
  ]);
  return {
    runFound: Boolean(runs[0]),
    status: runs[0]?.status ?? null,
    observations: observations.length,
    snapshots: snapshots.length,
  };
}
