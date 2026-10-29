import type { MeshAssessment, NormalizedModel, RigidTransform, Vec3 } from "@voxelspy/contracts";
export declare const CLEARANCE_METHOD_ID = "clearance-fit-check";
export declare const CLEARANCE_METHOD_VERSION = "1.0.0";
/** Default number of ranked tight regions returned before truncation. */
export declare const DEFAULT_MAX_TIGHT_REGIONS = 200;
/**
 * Implementation ceiling on `CheckClearanceOptions.maxTightRegions`. Reuses
 * `ANALYSIS_LIMITS.maxReportedRegions` -- the same ceiling `surface-distance`
 * enforces on its own `maxRegions` parameter -- rather than declaring a
 * second, independently-tuned region-count ceiling.
 */
export declare const MAX_TIGHT_REGIONS: number;
/** Default number of intersecting triangle pairs returned before truncation. */
export declare const DEFAULT_MAX_INTERFERING_TRIANGLE_PAIRS = 200;
/**
 * Implementation ceiling on
 * `CheckClearanceOptions.maxInterferingTrianglePairs`. This is a genuinely
 * new bound -- `analyzeModelPair` has no equivalent, since only
 * `checkClearance` reports triangle-pair interference evidence -- chosen at
 * the same order of magnitude as `ANALYSIS_LIMITS.maxReportedRegions` for
 * consistency with this package's other bounded-list ceilings.
 */
export declare const MAX_INTERFERING_TRIANGLE_PAIRS = 2048;
export interface CheckClearanceOptions {
    /** Bounded by `MAX_TIGHT_REGIONS`. Defaults to `DEFAULT_MAX_TIGHT_REGIONS`. */
    readonly maxTightRegions?: number;
    /** Bounded by `MAX_INTERFERING_TRIANGLE_PAIRS`. Defaults to `DEFAULT_MAX_INTERFERING_TRIANGLE_PAIRS`. */
    readonly maxInterferingTrianglePairs?: number;
    readonly executionBudget?: {
        readonly maxWorkUnits?: number;
        readonly maxMemoryBytes?: number;
    };
}
/** One part's model, independently and deliberately placed into the shared comparison frame. Never auto-aligned or recentered. */
export interface ClearancePlacement {
    readonly model: NormalizedModel;
    readonly modelToComparison: RigidTransform;
}
export interface CheckClearanceInput {
    readonly first: ClearancePlacement;
    readonly second: ClearancePlacement;
    /** The desired minimum surface-to-surface clearance, in millimetres. Must be finite and non-negative; zero means "must not touch." */
    readonly desiredClearanceMillimetres: number;
}
/**
 * `clear`: the sampled minimum distance is at least the desired clearance.
 * `tight`: the sampled minimum distance is positive but below the desired
 * clearance. `interfering`: an exact triangle-triangle intersection was
 * detected, or the sampled minimum distance is exactly zero (the surfaces
 * touch or coincide at a sampled point). See `ClearanceCheckComplete`'s doc
 * comment for the full precision this classification is and is not entitled
 * to claim.
 */
export type ClearanceState = "clear" | "tight" | "interfering";
export type ClearancePart = "first" | "second";
export interface ClosestPointPair {
    /** Point on the `first` part's surface, in the comparison frame. */
    readonly first: Vec3;
    /** Point on the `second` part's surface, in the comparison frame. */
    readonly second: Vec3;
}
export interface ClearanceTightRegion {
    readonly id: string;
    /** Which part's surface this region's triangles belong to. */
    readonly part: ClearancePart;
    readonly bounds: {
        readonly min: Vec3;
        readonly max: Vec3;
    };
    /** The centroid of this region's closest-approach triangle. */
    readonly anchor: Vec3;
    readonly minimumDistanceMillimetres: number;
    readonly areaSquareMillimetres: number;
    readonly triangleCount: number;
    /** Indices into `part`'s own flattened comparison-frame triangle list. */
    readonly triangleIndices: readonly number[];
}
export interface ClearanceTightRegionSet {
    /** Ranked ascending by `minimumDistanceMillimetres` (tightest first), bounded by the active `maxTightRegions`. */
    readonly regions: readonly ClearanceTightRegion[];
    /** The true number of tight regions found, independent of truncation. */
    readonly detectedRegionCount: number;
    readonly truncated: boolean;
}
export interface ClearanceTrianglePair {
    /** Index into the `first` part's own flattened comparison-frame triangle list. */
    readonly firstTriangleIndex: number;
    /** Index into the `second` part's own flattened comparison-frame triangle list. */
    readonly secondTriangleIndex: number;
}
export interface ClearanceInterferenceVolume {
    readonly available: false;
    readonly reason: string;
}
export interface ClearanceInterference {
    /** Bounded by the active `maxInterferingTrianglePairs`; each pair confirmed by an exact triangle-triangle intersection test. */
    readonly trianglePairs: readonly ClearanceTrianglePair[];
    /** The true number of intersecting triangle pairs found, independent of truncation. */
    readonly detectedPairCount: number;
    readonly truncated: boolean;
    /** Always `{ available: false, ... }` here -- see `ClearanceCheckComplete`'s doc comment for why. */
    readonly volume: ClearanceInterferenceVolume;
}
export interface ClearanceWarning {
    readonly code: string;
    readonly severity: "warning";
    readonly message: string;
    readonly details?: Readonly<Record<string, number>>;
}
/**
 * A completed clearance/fit check between two deliberately placed parts.
 *
 * **Classification rule** (`state`): `minimumDistanceMillimetres` is
 * compared against `desiredClearanceMillimetres`. `interfering` whenever
 * `interference.detectedPairCount > 0` (an exact triangle-triangle
 * intersection was found) OR `minimumDistanceMillimetres === 0` (a sampled
 * point on one surface landed exactly on the other, e.g. flush,
 * face-to-face contact); otherwise `tight` when
 * `0 < minimumDistanceMillimetres < desiredClearanceMillimetres`; otherwise
 * `clear`.
 *
 * **Two different kinds of precision live in this one result, and they must
 * not be confused.** `interference.trianglePairs` is exact: each reported
 * pair is confirmed by an exact triangle-triangle intersection test against
 * the actual tessellated surfaces (see `src/triangle-triangle.ts`),
 * independent of sampling, so a `state: "interfering"` driven by a detected
 * pair is reliable evidence of real overlap. `minimumDistanceMillimetres`,
 * `closestPoints`, and `tightRegions`, in contrast, are sampled: each
 * sampled distance is itself an exact point-to-triangle nearest-surface
 * distance (the same exact query `surface-distance` uses), but only a
 * bounded set of points on each part's own surface -- its triangle vertices
 * and centroids -- are sampled, exactly as `surface-distance` samples. A
 * true minimum distance smaller than any reported here can exist between
 * samples, and a small protrusion confined to one coarse triangle's interior
 * can violate the desired clearance without being reported as tight. This is
 * bounded, not just disclosed in prose: `uncertainty.parameters` reports the
 * same per-triangle sample-spacing bound `surface-distance` reports (at most
 * two-thirds of a triangle's longest edge -- see `SAMPLE_SPACING_EDGE_FACTOR`
 * in `src/analyze.ts`), and `uncertainty.parameters.undersampled` plus the
 * `clearance.undersampled` warning are set explicitly whenever that bound
 * exceeds the desired clearance, so a `clear` result is never a silent
 * geometric guarantee.
 *
 * **No interference volume.** `interference.volume` is always
 * `{ available: false, reason }`: computing an exact Boolean-intersection
 * volume requires a validated domain the way `axis-aligned-box-solid`
 * validates two boxes; general triangle-mesh solids satisfy no such domain
 * here, and approximating a volume without one would silently misrepresent
 * precision this package does not have. Only concrete intersecting triangle
 * pairs are ever reported as interference evidence.
 */
export interface ClearanceCheckComplete {
    readonly state: ClearanceState;
    readonly minimumDistanceMillimetres: number;
    readonly closestPoints: ClosestPointPair;
    readonly desiredClearanceMillimetres: number;
    readonly tightRegions: ClearanceTightRegionSet;
    readonly interference: ClearanceInterference;
    readonly method: {
        readonly id: string;
        readonly version: string;
        readonly parameters: Readonly<Record<string, number>>;
    };
    /** Always `"approximate"` -- see the doc comment above for exactly which fields that does and does not cover. */
    readonly semantics: "approximate";
    readonly uncertainty: {
        readonly description: string;
        readonly parameters: Readonly<Record<string, unknown>>;
    };
    readonly validation: readonly [MeshAssessment, MeshAssessment];
    readonly warnings: readonly ClearanceWarning[];
}
export interface ClearanceCheckIndeterminate {
    readonly state: "indeterminate";
    readonly code: string;
    readonly reasons: readonly string[];
    readonly validation: readonly MeshAssessment[];
}
export type ClearanceCheckResult = ClearanceCheckComplete | ClearanceCheckIndeterminate;
/**
 * Checks clearance/fit between two independently, deliberately placed parts:
 * collision regions, the minimum surface-to-surface distance (with a
 * measurable closest-point pair), regions below a desired clearance, and
 * exact intersecting-triangle-pair interference evidence.
 *
 * This is adjacent to, not a fork of, `analyzeModelPair`'s `surface-distance`
 * method: both flatten each model into a comparison-frame `FlatGeometry`
 * (`flattenModel`), build a `TriangleSpatialIndex` per part, and sample
 * triangle vertices plus centroids against the opposite part's index. The
 * key difference is placement: `analyzeModelPair` compares one model against
 * a revision of itself, while `checkClearance` takes each part's own,
 * independently supplied `modelToComparison` transform and NEVER
 * auto-aligns, recenters, or otherwise adjusts either part's placement --
 * the caller positions both parts deliberately, and this function only
 * measures the result.
 *
 * Tight-region grouping reuses the exact same exact-coordinate edge
 * connectivity `surface-distance`'s region grouping uses
 * (`groupTrianglesByExactEdgeConnectivity` in `src/region-connectivity.ts`,
 * shared by both, not forked). Interference detection is new: candidate
 * triangle pairs are found by querying one part's `TriangleSpatialIndex` for
 * AABB overlap (`TriangleSpatialIndex.overlapping`), then each candidate is
 * confirmed with an exact triangle-triangle intersection test
 * (`src/triangle-triangle.ts`) -- this is genuinely new geometry math this
 * package did not previously have, not a reuse of the point-to-triangle
 * distance query.
 *
 * **Resource discipline.** Reuses `ANALYSIS_LIMITS` (expanded vertex/triangle
 * ceilings and the estimated-memory ceiling, via
 * `checkExpandedGeometryBudget`, shared with `analyzeModelPair`) and the same
 * charge-before-work `WorkBudget` used throughout this package: flattening,
 * the mesh precondition census, spatial-index construction, sampled-distance
 * queries, tight-region connectivity, and interference candidate
 * gathering/exact testing are all charged to one budget constructed before
 * any O(vertices + triangles) work runs, so a caller-supplied budget too
 * small to complete fails closed as `indeterminate`/`resource-budget-exceeded`
 * before the corresponding pass runs, exactly like `analyzeModelPair`.
 * `maxTightRegions` and `maxInterferingTrianglePairs` are new, independent
 * bounds this module adds beyond `ANALYSIS_LIMITS` -- see their doc comments
 * for ceilings and defaults; an out-of-range value throws `RangeError`
 * (matching `InspectOptions`/`MeshHealthOptions`), since that is a caller
 * programming error, not a data-driven failure.
 *
 * **Determinism.** Identical `model`/`modelToComparison`/
 * `desiredClearanceMillimetres`/`options` input produces a deeply-equal
 * result every time: sampling walks each part's own triangle order, region
 * grouping and ranking use full deterministic tie-breaking (ascending
 * minimum distance, then descending area, then part, then bounds, then id),
 * and interference candidate gathering/testing walks triangles and
 * AABB-overlap candidates in a fixed order.
 */
export declare function checkClearance(input: CheckClearanceInput, options?: CheckClearanceOptions): ClearanceCheckResult;
//# sourceMappingURL=clearance.d.ts.map