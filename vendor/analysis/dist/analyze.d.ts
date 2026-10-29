import type { AnalysisRequest, AnalysisResult, MeshAssessment, NormalizedModel, Vec3 } from "@voxelspy/contracts";
import type { FlatGeometry, WorkUnitCounter } from "./geometry.js";
export interface AnalysisResourceLimits {
    readonly maxExpandedVertices: number;
    readonly maxExpandedTriangles: number;
    readonly maxWorkUnits: number;
    readonly maxMemoryBytes: number;
    readonly maxReportedRegions: number;
}
/**
 * Safety ceilings for this implementation, not release-size claims.
 *
 * `maxWorkUnits` is calibrated so the documented `maxExpandedTriangles`
 * ceiling is actually reachable, not just declared: measured against the
 * scaling benchmark tiers (`bench/scaling.mjs`, including its `--large`
 * documented-ceiling tier), a pair totalling the documented 1,000,000
 * combined triangles charges roughly 1.91 billion work units to complete
 * `surface-distance` end to end, in well under a minute of wall-clock time
 * and comfortably inside `maxMemoryBytes`. 2,200,000,000 keeps roughly 15%
 * margin above that measured figure for geometry that prunes the spatial
 * index somewhat less effectively than the benchmark's terrain shape,
 * without weakening the fail-closed behavior charged work still enforces:
 * a caller-supplied budget smaller than what a request needs continues to
 * fail closed as `resource-budget-exceeded` before the corresponding pass
 * runs, exactly as before.
 */
export declare const ANALYSIS_LIMITS: AnalysisResourceLimits;
export declare const SURFACE_DISTANCE_METHOD: Readonly<{
    id: "surface-distance";
    version: "1.0.0";
    parameters: Readonly<{}>;
}>;
export declare const AXIS_ALIGNED_BOX_METHOD: Readonly<{
    id: "axis-aligned-box-solid";
    version: "1.0.0";
    parameters: Readonly<{}>;
}>;
export interface AnalysisMethodCapability {
    readonly id: string;
    readonly version: string;
    readonly resultSemantics: "approximate" | "exact-within-validated-preconditions";
    readonly requiredPreconditions: readonly string[];
    readonly parameterShape: Readonly<Record<string, string>>;
}
export declare function supportedAnalysisMethods(): readonly AnalysisMethodCapability[];
export interface AnalysisInput {
    readonly request: AnalysisRequest;
    readonly baseline: NormalizedModel;
    readonly candidate: NormalizedModel;
}
export declare function analyzeModelPair(input: AnalysisInput): AnalysisResult;
/**
 * Checks combined expanded vertex/triangle counts and estimated working
 * memory (`BYTES_PER_VERTEX`/`BYTES_PER_TRIANGLE` above) against
 * `ANALYSIS_LIMITS`, honoring an optional caller-supplied memory budget no
 * larger than `ANALYSIS_LIMITS.maxMemoryBytes`. Returns a human-readable
 * problem description, or `undefined` when the combination fits.
 *
 * Shared by `analyzeModelPair`'s `checkResourceBudget` above and
 * `checkClearance`'s own pre-flight check (`src/clearance.ts`), so every
 * two-model entry point in this package enforces identical ceilings from one
 * implementation rather than two copies of the same arithmetic.
 */
export declare function checkExpandedGeometryBudget(vertices: number, triangles: number, executionBudget?: {
    readonly maxMemoryBytes?: number;
}): string | undefined;
/**
 * Assesses closedness, orientation consistency, and degeneracy from
 * `geometry`'s own triangle data.
 *
 * The edge census below keys each triangle edge by its two endpoints' exact
 * vertex COORDINATES (`pointKeyAt`/`canonicalEdgeKey`), not by raw vertex
 * index -- the same exact-coordinate approach used by region connectivity
 * (`exactEdgeKeyAt` below) and by `summarizeModelGeometry` in summary.ts.
 * Two triangle corners connect if and only if their coordinates are
 * bit-for-bit identical; no tolerance welding is performed. This means a
 * facet-local mesh (one private vertex copy per triangle corner, as binary
 * STL import commonly produces) is recognized as closed when its duplicated
 * corners coincide exactly, matching what `summarizeModelGeometry` already
 * reports for the same input. It also means index-level topology (whether
 * two triangles happen to share a vertex INDEX) is not what this reports.
 */
export declare function assessGeometry(modelId: NormalizedModel["id"], geometry: FlatGeometry, work: WorkUnitCounter): MeshAssessment;
/**
 * Bounds the worst-case distance from any point on a triangle to the
 * nearest of its four samples (three vertices plus the centroid), as a
 * fraction of that triangle's longest edge `L`.
 *
 * Derivation: the centroid `G` is always inside the (closed, convex)
 * triangle. Distance from the fixed point `G` to a point constrained to a
 * convex region is a convex function of that point, so its maximum over the
 * triangle is attained at one of the three vertices -- i.e. the farthest any
 * point on the triangle can be from the centroid is
 * `max(|GA|, |GB|, |GC|)`. Each of those is two-thirds of the corresponding
 * median (the centroid divides every median 2:1 from the vertex), and every
 * median of a triangle is at most its longest edge: for the median from
 * vertex A, `m_a = sqrt(2b^2 + 2c^2 - a^2) / 2 <= sqrt(2b^2 + 2c^2) / 2 <=
 * sqrt(4L^2) / 2 = L` since the two sides `b`, `c` adjacent to A are each at
 * most `L`, and symmetrically for the medians from B and C. So
 * `max(|GA|, |GB|, |GC|) <= (2/3) * L`, and therefore every point on the
 * triangle is within `(2/3) * L` of the centroid sample alone. Sampling the
 * three vertices in addition can only tighten this, never loosen it, so
 * `(2/3) * L` remains a true (if conservative -- the tight bound is smaller
 * for typical triangle shapes) upper bound on the distance from any point on
 * the triangle to its nearest sample.
 */
export declare const SAMPLE_SPACING_EDGE_FACTOR: number;
/** Legitimate, expected fail-closed outcome: the active budget ran out. */
export declare class WorkBudgetExceeded extends Error {
    constructor(limit: number, used: number, requested: number);
}
/**
 * A programming error, not an expected outcome: some call site tried to
 * charge a negative or non-integer number of work units. This is kept
 * distinct from `WorkBudgetExceeded` so it is never reported to a caller as
 * an ordinary "resource-budget-exceeded" result -- callers that catch only
 * `WorkBudgetExceeded` let this propagate, which still fails closed (no
 * result is returned) but surfaces the bug instead of masking it as a
 * routine budget exhaustion.
 */
export declare class WorkBudgetInternalError extends Error {
    constructor(units: number);
}
export declare class WorkBudget implements WorkUnitCounter {
    #private;
    constructor(limit: number);
    charge(units: number): void;
}
export interface Bounds {
    readonly min: Vec3;
    readonly max: Vec3;
}
/**
 * Bounds over the vertices touched by `triangleIndices`, reading geometry
 * positions directly instead of materializing a Vec3 array of the region's
 * (possibly duplicated) triangle corners.
 */
export declare function boundsOfTriangles(geometry: FlatGeometry, triangleIndices: readonly number[]): Bounds;
//# sourceMappingURL=analyze.d.ts.map