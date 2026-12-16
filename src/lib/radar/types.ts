export type RadarOperation = "sale" | "rent";
export type RadarListingStatus = "active" | "inactive" | "not_seen" | "unknown";
export type RadarPropertyCondition = "new" | "used" | "unknown";

export interface RadarListingInput {
  id: string;
  operationType: RadarOperation;
  condominiumSlug?: string | null;
  propertyType?: string;
  tower?: string | null;
  unitReference?: string | null;
  propertyCondition?: RadarPropertyCondition;
  bedrooms?: number | null;
  suites?: number | null;
  bathrooms?: number | null;
  parkingSpots?: number | null;
  usableAreaM2?: number | null;
  totalAreaM2?: number | null;
  layoutType?: string | null;
  askingPriceBrl?: number | null;
  askingRentBrl?: number | null;
  condoFeeBrl?: number | null;
  iptuBrl?: number | null;
  status: RadarListingStatus;
  firstSeenAt?: string | null;
  lastSeenAt?: string | null;
  removedAt?: string | null;
  dedupeGroupId?: string | null;
  evidenceGrade?: string | null;
  observedAt: string;
  rawAttributes?: Record<string, unknown>;
  source: {
    sourceName: string;
    sourceListingId?: string | null;
    url: string;
    sourceStatus?: string | null;
  };
}

export interface RadarSnapshotInput {
  id: string;
  operationType: RadarOperation;
  condominiumSlug?: string | null;
  propertyCondition?: RadarPropertyCondition | null;
  typologyKey?: string | null;
  areaMinM2?: number | null;
  areaMaxM2?: number | null;
  sampleSize: number;
  priceMedianBrl?: number | null;
  priceMeanBrl?: number | null;
  priceP25Brl?: number | null;
  priceP75Brl?: number | null;
  pricePerM2MedianBrl?: number | null;
  rentMedianBrl?: number | null;
  rentPerM2MedianBrl?: number | null;
  coverage?: Record<string, unknown>;
}

export interface RadarRunInput {
  id: string;
  startedAt: string;
  methodologyVersion: string;
  sourceSummary?: Record<string, unknown>;
  recordsSeen: number;
  recordsNormalized: number;
  listings: RadarListingInput[];
  snapshots: RadarSnapshotInput[];
}

export interface RadarRunResult {
  runId: string;
  status: "succeeded";
  recordsPersisted: number;
  observationsPersisted: number;
  snapshotsPersisted: number;
}
