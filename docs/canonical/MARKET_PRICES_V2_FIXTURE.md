# Market and Prices V2 fixture acceptance

Only fictional IDs and constructed input values appear here. This is an acceptance oracle for the [proposed contract](./MARKET_PRICES_V2.md), not a dataset, a repository test of a shipped feature, a permission to collect or a price guide. Do not place these examples in a live database or public-facing page. All prices below are generated test values in BRL; rent prices are monthly base rent. Use `min_n=3` only for arithmetic fixtures. The sample boundary and source order are explicitly synthetic.

## Input manifest for one synthetic cut

`2026-01-12`, `America/Sao_Paulo`, method `fixture-v1`, source precedence `demo-alpha` over `demo-beta` on equivalent duplicate observations. `D-A`, `D-B` and `C-T` are artificial sites in an allowlisted test perimeter. Synthetic area bands use `[0,60)` and `[60,90)`; positive area only. Every row is eligible unless the note says otherwise.

| Observation | Property | Segment / operation | Site | Typology | Usable m² | Asking total | Note |
|---|---|---|---|---|---:|---:|---|
| A1 | A | Residential / sale | D-A | two-bed | 50 | 100000 | alpha |
| A2 | A | Residential / sale | D-A | two-bed | 50 | 100000 | beta, verified same unit as A1 |
| A3 | A | Residential / rent | D-A | two-bed | 50 | 1500 | sale and rent each count separately |
| B1 | B | Residential / sale | D-A | two-bed | | 200000 | unknown area, not assigned to a band |
| C1 | C | Residential / sale | D-A | two-bed | 70 | 420000 | |
| D1 | D | Residential / sale | D-B | three-bed | 80 | 400000 | |
| E1 | E | Residential / rent | D-B | two-bed | 60 | 2400 | band lower boundary |
| F1 | F | Residential / rent | D-B | two-bed | 75 | 3000 | |
| X1 | X | Commercial / sale | C-T | office-suite | 30 | 300000 | |
| Y1 | Y | Commercial / sale | C-T | office-suite | 40 | 350000 | |
| Z1 | Z | Commercial / sale | C-T | office-suite | 50 | 410000 | |
| X2 | X | Commercial / rent | C-T | office-suite | 30 | 1200 | low sample |
| U1 | U | Residential / sale | unknown | unknown | 70 | 910000 | review only; may be a duplicate, not counted |
| O1 | O | Commercial / sale | outside | office-floor | 60 | 560000 | outside allowlist and wrong commercial class |

## Expected oracle

| Slice | Unique | n total | n per m² | Median asking total / status | Median asking per m² / status |
|---|---:|---:|---:|---:|---:|
| Residential sale | 4 | 4 | 3 | 300000 / `available` | 5000 / `available` |
| Residential rent | 3 | 3 | 3 | 2400 / `available` | 40 / `available` |
| Commercial sale | 3 | 3 | 3 | 350000 / `available` | 8750 / `available` |
| Commercial rent | 1 | 1 | 1 | null / `insufficient_sample` | null / `insufficient_sample` |
| D-A residential sale, all areas | 3 | 3 | 2 | 200000 / `available` | null / `insufficient_sample` |
| Whole residential sale, `[60,90)` | 2 | 2 | 2 | null / `insufficient_sample` | null / `insufficient_sample` |

For sale A, the winning observation must be A1 / `demo-alpha`, with A2 / `demo-beta` retained in lineage. Repeat with reversed input order; then rename the observation IDs so the beta ID sorts before the alpha ID. The winner must still be the alpha observation, not the first row or the smallest ID. Both inputs keep price 100000; this proves precedence and lineage, not price conflict resolution. The count for sale A must not change if the equivalent duplicate is repeated. A still appears once in rent. B stays in residential nominal totals and out of per-m² and band results. E appears only in `[60,90)`. Do not pool X with residential comparables or use O/U to fill missing sample. If both source coverage and exclusion reasons are verifiable and a supported slice has no match, count may be zero; a failing source cannot create an apparent zero and should not create a new cut.

## Temporal, reconciliation and display cases

| Case | Input | Required result |
|---|---|---|
| Readback equals oracle | Persisted and reread model values and lineage equal the rows above | Cut is eligible for review, not automatically released. |
| Readback diverges | Mutate one amount or source key after candidate aggregation in a model | No current-pointer change; reject or quarantine the candidate. |
| Zero with complete coverage | Residential rent, D-A, `[60,90)` on the fixture cut. Required sources: `demo-alpha`, `demo-beta`. Source status: `demo-alpha=covered`, `demo-beta=covered`. No eligible property matches. Coverage comes from these source statuses, not from the presence of observation rows. | `count_unique=0`; both medians are null; `zero_observed_in_covered_scope`. |
| Same slice, incomplete coverage | Same operation, segment, site, band, cut, required source set and input rows. Change only `demo-beta` from `covered` to `failed`; `demo-alpha=covered`. | `unavailable` with null count and medians if no eligible public fallback exists. Never zero. Commercial with independently valid coverage is unchanged. |
| Compatible public fallback | Same failure. A prior approved public revision is not withdrawn and has the same operation, segment, location/band, method version, perimeter version and source-policy version. | `last_validated` with the original date of the prior revision. |
| Incompatible public fallback | Same failure and prior public approval, but the only prior revision has a different perimeter version with no approved compatibility mapping. | `unavailable`; approval alone is not enough. |
| Source down | Required source fails for a later residential cut | Keep last compatible validated residential cut and date; with no eligible fallback show `unavailable`. Do not replace commercial independently validated values. |
| Exact replay | Same key, revision and digest | No new version or presentation freshness change. |
| Conflicting replay | Same key/revision, different digest | Conflict for review, no overwrite. |
| Back-dated ingest | Older observation arrives later | It cannot advance the current cut. |
| Withdrawal | Withdraw the current cut. Consider a compatible earlier public revision and separately a merely validated candidate, a withdrawn revision and a revision with an incompatible source-policy version. | Invalidate the withdrawn revision. Use only an approved and still eligible public fallback with the original date and the same operation, segment and slice. All other candidates fail closed; without an eligible fallback, show `unavailable`. Verify other segments stay intact. |
| Narrow layout | Provisional view at 320 px, placeholder-only | Top “Residencial” / “Comercial”, both global operation cards, named condos, within-condo and whole-segment area/typology views, all units, and method text readable in a vertical scroll. Verify full behavior and keyboard interactions when the app is built. |

Re-evaluate with an implementation-independent oracle before product TDD. A matching worksheet or static layout closes only the fixture's expected result and design evidence, not production ingestion, rights, security, data quality or publication.
