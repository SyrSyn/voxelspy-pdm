import type { NormalizedModel, RigidTransform, Vec3 } from "@voxelspy/contracts";
import type { ModelBoundsSummary } from "./summary.js";
/**
 * A caller programming error, not a data-driven runtime outcome: a query's
 * point/ray coordinates were not finite, a ray's direction was degenerate
 * (zero length), or `snap-point`/`point-to-surface` was issued against a
 * model with no triangles after flattening. Mirrors `AlignmentInputError`'s
 * distinction in `src/alignment.ts`.
 */
export declare class MeasurementInputError extends Error {
    constructor(message: string);
}
/**
 * Thrown when expanded geometry, or a caller-supplied `executionBudget`,
 * cannot accommodate the query -- before any O(vertices + triangles) work
 * runs. Mirrors `AlignmentResourceLimitError` in `src/alignment.ts`.
 */
export declare class MeasurementResourceLimitError extends Error {
    constructor(message: string);
}
export declare const DEFAULT_SNAP_TOLERANCE_MILLIMETRES = 0.5;
/** Implementation ceiling on `MeasureOptions.snapToleranceMillimetres`. */
export declare const MAX_SNAP_TOLERANCE_MILLIMETRES = 1000;
export interface MeasureOptions {
    /** Defaults to identity. Validated as a proper rigid transform (no scale, shear, or reflection), matching `ClearancePlacement.modelToComparison` -- geometry placed for measurement must never be silently scaled or sheared, which would distort the very distances this function reports. */
    readonly modelToComparison?: RigidTransform;
    /** `snap-point` only. Bounded by `MAX_SNAP_TOLERANCE_MILLIMETRES`. Defaults to `DEFAULT_SNAP_TOLERANCE_MILLIMETRES`. Ignored by every other query kind. */
    readonly snapToleranceMillimetres?: number;
    readonly executionBudget?: {
        readonly maxWorkUnits?: number;
        readonly maxMemoryBytes?: number;
    };
}
/** A click-to-measure input: either a world-space point, or a ray (e.g. cast from a camera through a clicked pixel) to intersect against the surface. */
export type SnapPointInput = {
    readonly kind: "point";
    readonly point: Vec3;
} | {
    readonly kind: "ray";
    readonly origin: Vec3;
    readonly direction: Vec3;
};
export interface SnapPointQuery {
    readonly kind: "snap-point";
    readonly at: SnapPointInput;
}
/** Two arbitrary points -- typically both obtained from prior `snap-point` results, but not verified against the surface here (see `measureOnModel`'s doc comment). */
export interface PointToPointQuery {
    readonly kind: "point-to-point";
    readonly first: Vec3;
    readonly second: Vec3;
}
export interface PointToSurfaceQuery {
    readonly kind: "point-to-surface";
    readonly point: Vec3;
}
export interface BoundingExtentQuery {
    readonly kind: "bounding-extent";
}
export type MeasurementQuery = SnapPointQuery | PointToPointQuery | PointToSurfaceQuery | BoundingExtentQuery;
export type SnapClassification = {
    readonly kind: "vertex";
    readonly positionMillimetres: Vec3;
} | {
    readonly kind: "edge";
    readonly endpointsMillimetres: readonly [Vec3, Vec3];
} | {
    readonly kind: "face";
};
export type SnapPointOutcome = {
    readonly hit: true;
    /** The exact closest point on the tessellated surface (for `at.kind === "point"`) or the exact ray/surface intersection point (for `at.kind === "ray"`). */
    readonly pointMillimetres: Vec3;
    /** Which triangle `pointMillimetres` lies on. Arbitrary but deterministic when the point is equidistant from, or lies exactly on a shared edge/vertex of, more than one triangle. */
    readonly triangleIndex: number;
    readonly snap: SnapClassification;
} | {
    readonly hit: false;
    /** Only reachable for `at.kind === "ray"`: the ray never crosses the model's surface. Not an error -- a ray missing the model is an expected outcome, not a failure. */
    readonly reason: "ray-missed-surface";
};
export interface SnapPointResult {
    readonly kind: "snap-point";
    /** Always `"exact"` -- see `measureOnModel`'s doc comment for exactly what that claims and does not claim. */
    readonly semantics: "exact";
    readonly snapToleranceMillimetres: number;
    readonly outcome: SnapPointOutcome;
}
export interface PointToPointResult {
    readonly kind: "point-to-point";
    readonly semantics: "exact";
    readonly firstMillimetres: Vec3;
    readonly secondMillimetres: Vec3;
    readonly distanceMillimetres: number;
    /** `second - first`, componentwise. */
    readonly deltaMillimetres: Vec3;
}
export interface PointToSurfaceResult {
    readonly kind: "point-to-surface";
    readonly semantics: "exact";
    readonly queryPointMillimetres: Vec3;
    readonly closestPointMillimetres: Vec3;
    readonly distanceMillimetres: number;
    readonly triangleIndex: number;
}
export interface BoundingExtentResult {
    readonly kind: "bounding-extent";
    readonly semantics: "exact";
    /** Reused, not recomputed, from `summarizeModelGeometry`'s own bounds computation -- see `measureOnModel`'s doc comment. */
    readonly bounds: ModelBoundsSummary;
}
export type MeasurementResult = SnapPointResult | PointToPointResult | PointToSurfaceResult | BoundingExtentResult;
/**
 * Answers a single measurement query -- `snap-point`, `point-to-point`,
 * `point-to-surface`, or `bounding-extent` -- against one placed model, for
 * a UI to build click-to-measure tooling as a thin layer over this package.
 *
 * **Exactness.** Every result here is `semantics: "exact"`, in contrast to
 * `analyzeModelPair`'s and `checkClearance`'s `"approximate"`: those methods
 * sample a bounded set of points (each triangle's vertices and centroid)
 * against the opposite surface, so a smaller true distance can exist between
 * samples. `snap-point` and `point-to-surface` instead query
 * `TriangleSpatialIndex.nearestTriangle` directly against the query point --
 * an exhaustive, exact nearest-triangle search over every triangle via the
 * same accelerated BVH the rest of this package uses, not a sampled subset
 * -- so the returned point and distance are exact for the tessellated
 * surface as given. `point-to-point` is exact ordinary vector arithmetic on
 * the two supplied coordinates, with no claim that either point actually
 * lies on any surface. `bounding-extent` is an exact min/max over the placed
 * vertex positions. **"Exact" is a claim about the tessellated triangle
 * mesh, not about any original curved or CAD geometry that mesh
 * approximates** -- the same distinction this package's other exact results
 * (`axis-aligned-box-solid`, `checkClearance`'s `interference.trianglePairs`)
 * already draw.
 *
 * **`snap-point`.** Given `at: { kind: "point", point }`, returns the exact
 * closest point on the surface to `point` (reusing
 * `TriangleSpatialIndex.nearestTriangle` and `closestPointOnTriangle`, the
 * same primitives every other exact-nearest-point query in this package
 * uses). Given `at: { kind: "ray", origin, direction }` -- the shape a
 * click-to-measure UI casts from a camera through a clicked pixel -- returns
 * the exact nearest ray/triangle intersection point (a genuine ray cast,
 * Moller-Trumbore, over every triangle; see `castRay` below), or
 * `{ hit: false, reason: "ray-missed-surface" }` when the ray crosses no
 * triangle, which is an honest outcome, not a thrown error. Either way, the
 * resulting point is then classified against its containing triangle's
 * three vertices and three edges: `snap: { kind: "vertex", ... }` when the
 * point is within `snapToleranceMillimetres` of a vertex (checked first,
 * since a point within tolerance of a vertex is always within tolerance of
 * every edge touching that vertex too -- vertex is the more specific,
 * preferred classification); else `snap: { kind: "edge", ... }` when within
 * tolerance of an edge; else `snap: { kind: "face" }` (interior, unsnapped).
 * This is what makes click-to-measure precise: the UI does not need its own
 * approximate raycast/snap logic.
 *
 * **`point-to-point`.** The straight-line distance between two supplied
 * points plus their axis-aligned componentwise delta (`second - first`).
 * Pure arithmetic -- this query kind does not read the model's geometry at
 * all (the two points are typically obtained from prior `snap-point`
 * calls), included here only so a full measurement workflow lives behind
 * one function.
 *
 * **`point-to-surface`.** The exact shortest distance from a supplied point
 * to the model's surface, with the closest surface point and the triangle
 * it lies on. Works identically whether the query point is outside, on, or
 * "inside" the surface (this package makes no inside/outside claim -- see
 * `checkClearance`'s doc comment for why general triangle meshes have no
 * validated solid-volume domain here).
 *
 * **`bounding-extent`.** Overall dimensions and axis-aligned bounds, reused
 * unmodified from `summarizeModelGeometry`'s own bounds computation (the
 * same one `analyzeModelPair`'s comparison summary and `inspectModel` use)
 * rather than a second, differently-computed bounds pass.
 *
 * **Resource discipline.** Every query kind -- including `point-to-point`
 * and `bounding-extent`, which do not need a spatial index -- first
 * validates `model` against `normalizedModelSchema` and checks its expanded
 * vertex/triangle counts (plus estimated memory, honoring an optional
 * caller-supplied `executionBudget.maxMemoryBytes` no larger than this
 * package's own ceiling) via `checkExpandedGeometryBudget`, the same
 * pre-flight `checkClearance` and `estimateAlignment` use, throwing
 * `MeasurementResourceLimitError` before any O(vertices + triangles) work
 * runs if that fails -- a uniform, predictable resource contract across
 * query kinds, even where a specific kind's own work is trivial.
 * `snap-point` and `point-to-surface` additionally flatten the model and
 * build a `TriangleSpatialIndex` under a charge-before-work `WorkBudget`
 * (bounded by `executionBudget.maxWorkUnits`, reusing `ANALYSIS_LIMITS` and
 * `WorkBudget` from `src/analyze.ts` unchanged); an exhausted budget throws
 * `WorkBudgetExceeded` unchanged, matching every other entry point in this
 * package. `snapToleranceMillimetres` and other invalid query input (a
 * non-finite point, a degenerate ray direction) throw
 * `RangeError`/`MeasurementInputError` respectively, matching
 * `InspectOptions`'s and `EstimateAlignmentOptions`'s conventions.
 *
 * **Determinism.** Identical input produces a deeply equal
 * `MeasurementResult` every time: `TriangleSpatialIndex` traversal is
 * deterministic (see `src/spatial-index.ts`), `castRay` resolves ties at
 * identical intersection distance by ascending triangle index, and no step
 * here introduces randomness.
 */
export declare function measureOnModel(model: NormalizedModel, query: MeasurementQuery, options?: MeasureOptions): MeasurementResult;
//# sourceMappingURL=measure.d.ts.map