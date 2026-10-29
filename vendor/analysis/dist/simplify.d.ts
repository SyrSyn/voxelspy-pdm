import type { NormalizedModel, Vec3 } from "@voxelspy/contracts";
/**
 * A caller programming error, not a data-driven runtime outcome: an
 * out-of-range or malformed `target`, or a model with no non-degenerate
 * triangle left after flattening. Mirrors `PrintabilityInputError`
 * (`src/printability.ts`).
 */
export declare class SimplifyInputError extends Error {
    constructor(message: string);
}
/**
 * Thrown when expanded geometry, this module's own tighter
 * `MAX_SIMPLIFY_INPUT_TRIANGLES` ceiling, or a caller-supplied
 * `executionBudget`, cannot accommodate the request -- before any
 * O(vertices + triangles) work runs. Mirrors `PrintabilityResourceLimitError`.
 */
export declare class SimplifyResourceLimitError extends Error {
    constructor(message: string);
}
export declare const SIMPLIFY_METHOD_ID = "quadric-edge-collapse";
export declare const SIMPLIFY_METHOD_VERSION = "1.0.0";
export declare const CERTIFICATION_METHOD_ID = "surface-distance-both-directions";
export declare const CERTIFICATION_METHOD_VERSION = "1.0.0";
/**
 * Implementation ceiling on `simplifyModel`'s input triangle count (measured
 * after flattening, before decimation), tighter than the shared
 * `ANALYSIS_LIMITS.maxExpandedTriangles` ceiling every other entry point in
 * this package enforces. Edge-collapse decimation's working set -- a
 * per-vertex quadric (10 Float64 numbers), vertex/triangle adjacency sets,
 * and a priority heap of candidate collapses -- costs materially more per
 * triangle than the flatten-and-sample passes `ANALYSIS_LIMITS` was
 * calibrated against (see `src/analyze.ts`'s `BYTES_PER_VERTEX`/
 * `BYTES_PER_TRIANGLE` comment), so this narrower, separately documented
 * ceiling applies in addition to (not instead of) the shared
 * `checkExpandedGeometryBudget` check below. Unlike
 * `ANALYSIS_LIMITS.maxWorkUnits`, this has not been bench-calibrated against
 * a measured scaling run; it is a conservative, documented safety margin,
 * not a release-size or performance claim.
 */
export declare const MAX_SIMPLIFY_INPUT_TRIANGLES = 200000;
/** Always `CERTIFICATION_DISCLAIMER`, verbatim, on every `SimplificationCertification`. */
export declare const CERTIFICATION_DISCLAIMER = "This certification is a sampled, approximate measurement, not an exact Hausdorff distance. Each analyzed triangle contributes its three vertices plus its centroid as samples against the opposite tessellated surface, measured in both directions (original-to-simplified and simplified-to-original, since either direction alone can understate the true difference). For each analyzed triangle, the farthest point on that triangle from its nearest sample is at most two-thirds of that triangle's longest edge -- reported as sampleSpacingUpperBoundMillimetres; a true deviation smaller than that bound, confined to a single triangle's interior, could be missed entirely and go unreported. The reported maximum is the true maximum among the samples actually taken, not a mathematical guarantee that no larger deviation exists anywhere on the continuous surface.";
export type SimplifyTarget = {
    readonly kind: "triangle-count";
    readonly triangleCount: number;
} | {
    readonly kind: "reduction-ratio";
    readonly reductionRatio: number;
};
export interface SimplifyOptions {
    /**
     * Either a triangle-count budget (`{ kind: "triangle-count",
     * triangleCount }`, a positive safe integer strictly below the input's
     * post-flatten triangle count) or a reduction ratio (`{ kind:
     * "reduction-ratio", reductionRatio }`, a finite number strictly between 0
     * and 1 -- the fraction of triangles to remove). Required: there is no
     * universally sensible default amount of decimation to apply.
     */
    readonly target: SimplifyTarget;
    /**
     * Defaults to `false`. When `false` (the default), no vertex that touches
     * a boundary edge (an edge shared by exactly one triangle) is ever moved
     * or merged away by decimation -- not just boundary edges themselves --
     * so an open surface's boundary loops are preserved exactly: same count,
     * same edges, same positions. When `true`, boundary vertices become
     * ordinary collapse candidates like any other, and a
     * `simplify.boundary-edges-collapsible` warning is added whenever the
     * input actually has boundary edges.
     */
    readonly collapseBoundaryEdges?: boolean;
    readonly executionBudget?: {
        readonly maxWorkUnits?: number;
        readonly maxMemoryBytes?: number;
    };
}
export interface SimplifyGeometryCounts {
    readonly triangleCount: number;
    readonly vertexCount: number;
}
export interface SimplifyReduction {
    readonly triangleCountRemoved: number;
    /** `triangleCountRemoved / original.triangleCount`; `0` when `original.triangleCount` is `0` (unreachable through this entry point -- empty geometry is rejected before decimation -- kept total for safety). */
    readonly triangleReductionRatio: number;
    /**
     * `true` when the requested target triangle count was reached (including
     * trivially, when the input already met it). `false` when the target
     * could not be reached because every remaining candidate collapse would
     * have violated a preserved constraint (a boundary vertex by default,
     * manifoldness, or triangle-orientation safety) -- the achieved count is
     * still reported honestly, and a `simplify.target-not-reached` warning is
     * added, rather than failing or forcing an unsafe collapse through.
     */
    readonly targetReached: boolean;
}
export interface DirectionalDeviation {
    /** Always `"approximate-sampled"` -- see `SimplificationCertification`'s doc comment. */
    readonly semantics: "approximate-sampled";
    readonly maximumDistanceMillimetres: number;
    readonly meanDistanceMillimetres: number;
    /**
     * Upper bound, in millimetres, on the distance from any point on a
     * sampled source triangle to that triangle's own nearest sample (a vertex
     * or the centroid) -- at most two-thirds of that triangle's longest edge
     * (`SAMPLE_SPACING_EDGE_FACTOR`, `src/analyze.ts`). Qualifies this
     * direction's measurement: a genuine deviation smaller than this bound,
     * confined to one triangle's interior, could be missed.
     */
    readonly sampleSpacingUpperBoundMillimetres: number;
    /** The sampled location (vertex or centroid) that produced `maximumDistanceMillimetres`. */
    readonly worstSampleMillimetres: Vec3;
    /** Which source-side triangle that worst sample was taken from. */
    readonly worstSampleSourceTriangleIndex: number;
    readonly sampledTriangleCount: number;
}
export interface SimplificationCertification {
    readonly method: {
        readonly id: string;
        readonly version: string;
    };
    /** Always `"approximate-sampled-bound"`. Never a guaranteed Hausdorff distance -- see `disclaimer`. */
    readonly semantics: "approximate-sampled-bound";
    readonly originalToSimplified: DirectionalDeviation;
    readonly simplifiedToOriginal: DirectionalDeviation;
    /** `max` of both directions' own maxima -- the certified bound a UI should lead with (e.g. "maximum measured deviation 0.03 mm"). */
    readonly maximumDistanceMillimetres: number;
    /** Average of both directions' own means. */
    readonly meanDistanceMillimetres: number;
    /** `max` of both directions' own sample-spacing bounds -- qualifies `maximumDistanceMillimetres` above. */
    readonly sampleSpacingUpperBoundMillimetres: number;
    /** Always `CERTIFICATION_DISCLAIMER`, verbatim. */
    readonly disclaimer: string;
}
export interface SimplifyWarning {
    readonly code: string;
    readonly severity: "info" | "warning";
    readonly message: string;
    readonly details?: Readonly<Record<string, number>>;
}
export interface SimplificationParameters {
    readonly requestedTarget: SimplifyTarget;
    /** `target` resolved to an absolute triangle count -- the actual number decimation attempted to reach. */
    readonly effectiveTargetTriangleCount: number;
    readonly collapseBoundaryEdges: boolean;
}
export interface SimplificationResult {
    readonly modelId: NormalizedModel["id"];
    readonly method: {
        readonly id: string;
        readonly version: string;
    };
    readonly original: SimplifyGeometryCounts;
    readonly simplified: SimplifyGeometryCounts;
    readonly reduction: SimplifyReduction;
    readonly parameters: SimplificationParameters;
    readonly certification: SimplificationCertification;
    /** The union of decimation's own disclosures (flattened placement, excluded degenerate input triangles, boundary-collapse opt-in, target-not-reached) -- never a second, silent channel for the same facts. */
    readonly warnings: readonly SimplifyWarning[];
    /** The simplified geometry as a schema-valid `NormalizedModel`, already validated against `normalizedModelSchema` -- ready to feed back into `inspectModel`, `assessPrintability`, `analyzeModelPair`, or any other entry point in this package. */
    readonly model: NormalizedModel;
}
/**
 * Decimates `model` with a deterministic, self-contained implementation of
 * Garland-Heckbert quadric-error-metric edge collapse, then certifies the
 * result by measuring the actual sampled surface deviation between the
 * original and simplified geometry -- in both directions -- using this
 * package's own `TriangleSpatialIndex`-accelerated distance machinery
 * (`src/spatial-index.ts`, the same primitive `analyzeModelPair`'s
 * `surface-distance` method and `assessPrintability`'s wall-thickness probe
 * use). The certification, not the decimation, is the point of this
 * function: mesh simplification alone is a commodity; reporting a measured,
 * honestly-qualified bound on how far the result actually deviates from the
 * input is not.
 *
 * **Decimation.** `model` is flattened into one comparison-frame geometry in
 * its own frame (`flattenModel` with an identity transform -- see the
 * `simplify.flattened-placement` warning below for what this means for a
 * multi-mesh or multi-instance input), then vertices are welded by exact
 * coordinate identity (the same no-tolerance convention every other
 * connectivity computation in this package uses -- see "Topology semantics"
 * in ../README.md) to recover shared-edge adjacency even from a facet-local
 * mesh. Each welded vertex accumulates a quadric error matrix from its
 * incident triangles' planes; each interior edge (shared by exactly two
 * triangles) is a collapse candidate, scored by the quadric error of its
 * numerically optimal merge point (solved via a 3x3 linear system, falling
 * back to the least-bad of its two endpoints or their midpoint when that
 * system is singular); candidates are processed in a fixed, fully
 * tie-broken order (ascending error, then ascending canonical vertex-id
 * pair, then insertion sequence -- a strict total order, so identical input
 * always processes candidates in the same order) from a binary min-heap
 * with lazy staleness detection, until the requested triangle count is
 * reached or no valid collapse remains.
 *
 * Every candidate collapse is validated before it is applied:
 * - **Boundary preservation.** By default (`collapseBoundaryEdges: false`),
 *   no vertex that touches any boundary edge is ever a collapse candidate,
 *   in either role -- boundary loops are therefore untouched exactly, not
 *   merely "not directly collapsed."
 * - **Manifoldness.** An edge shared by more than two triangles is never a
 *   candidate. Every remaining candidate is checked against the standard
 *   link condition before it is applied (the intersection of the two
 *   endpoints' neighbor-vertex sets must equal exactly the opposite
 *   vertices of the triangles being removed); a collapse that would pinch
 *   the surface into a non-manifold configuration is skipped, never forced
 *   through. The link condition alone is not sufficient for a very small
 *   closed component -- collapsing any edge of a tetrahedron (exactly 4
 *   triangles) satisfies it while merging the two remaining triangles into
 *   an identical, "doubled" face -- so every candidate is additionally
 *   checked against a general duplicate-triangle guard: a collapse is
 *   skipped if it would leave any two surviving triangles sharing the exact
 *   same three vertices. Together these keep a closed component from ever
 *   being decimated below its true manifold floor (4 triangles for a closed
 *   surface) by silent self-destruction.
 * - **Orientation safety.** A collapse that would flip a surviving
 *   triangle's normal by 90 degrees or more (or collapse it to zero area) is
 *   skipped.
 *
 * A skipped collapse is simply not retried with the same neighbors (it is
 * dropped, not re-queued) -- if this empties the heap before the requested
 * target is reached, decimation stops there: `reduction.targetReached` is
 * `false`, the actually-achieved triangle count is reported honestly, and a
 * `simplify.target-not-reached` warning is added. This never fails and
 * never fabricates unreachable geometry.
 *
 * **Certification.** After decimation, both the ORIGINAL flattened geometry
 * (including any degenerate triangles decimation itself excluded -- see the
 * `simplify.degenerate-triangles-excluded` warning) and the simplified
 * output are each sampled at their own vertices and triangle centroids
 * against a `TriangleSpatialIndex` of the other, exactly mirroring
 * `analyzeModelPair`'s `surface-distance` sampling. This is always
 * `semantics: "approximate-sampled-bound"` -- see `CERTIFICATION_DISCLAIMER`,
 * echoed verbatim on `certification.disclaimer`: it is never presented as an
 * exact or guaranteed Hausdorff distance.
 *
 * **Resource discipline.** `model` is validated against
 * `normalizedModelSchema`, then expanded vertex/triangle counts (plus
 * estimated memory, honoring an optional caller-supplied
 * `executionBudget.maxMemoryBytes`) are checked via
 * `checkExpandedGeometryBudget` -- the same pre-flight every other
 * multi-triangle entry point in this package uses -- and separately against
 * this module's own tighter `MAX_SIMPLIFY_INPUT_TRIANGLES`, both before any
 * O(vertices + triangles) work runs. Flattening, welding, quadric
 * initialization, candidate scoring, heap operations, collapse validation
 * and application, and both certification passes are all charged to one
 * charge-before-work `WorkBudget` (bounded by `executionBudget.maxWorkUnits`,
 * reusing `ANALYSIS_LIMITS`/`WorkBudget` from `src/analyze.ts` unchanged); an
 * exhausted budget throws `WorkBudgetExceeded` unchanged. The simplified
 * geometry is validated against `normalizedModelSchema` before it is
 * returned -- a simplifier that emitted invalid geometry would be worse than
 * none.
 *
 * **Determinism.** Identical input produces a deeply equal
 * `SimplificationResult` every time, including the emitted `model`'s
 * geometry: welding, quadric accumulation, candidate ordering, the binary
 * heap's pop sequence (a strict total order has no ambiguous ties), and
 * final vertex/triangle renumbering are all fixed functions of the input
 * with no randomness and no reliance on iteration order beyond the
 * language's own guaranteed insertion-order iteration for `Map`/`Set`.
 */
export declare function simplifyModel(model: NormalizedModel, options: SimplifyOptions): SimplificationResult;
//# sourceMappingURL=simplify.d.ts.map