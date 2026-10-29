import type { NormalizedModel, RigidTransform, Vec3 } from "@voxelspy/contracts";
/** A caller programming error: a non-finite plane point/normal, or a degenerate (zero-length) plane normal. Mirrors `AlignmentInputError`/`MeasurementInputError`'s distinction. */
export declare class SectionInputError extends Error {
    constructor(message: string);
}
/** Thrown when expanded geometry, or a caller-supplied `executionBudget`, cannot accommodate the section -- before any O(vertices + triangles) work runs. Mirrors `MeasurementResourceLimitError`/`AlignmentResourceLimitError`. */
export declare class SectionResourceLimitError extends Error {
    constructor(message: string);
}
/** Default number of section loops returned before truncation. */
export declare const DEFAULT_MAX_SECTION_LOOPS = 200;
/** Implementation ceiling on `SectionOptions.maxLoops`. */
export declare const MAX_SECTION_LOOPS = 2000;
/** Default total point budget shared across every returned loop. */
export declare const DEFAULT_MAX_SECTION_LOOP_POINTS = 20000;
/** Implementation ceiling on `SectionOptions.maxLoopPoints`. */
export declare const MAX_SECTION_LOOP_POINTS = 200000;
/** A cutting plane: any point on the plane, plus a normal vector (need not be unit length; `sectionModel` normalizes it). */
export interface SectionPlane {
    readonly point: Vec3;
    readonly normal: Vec3;
}
export interface SectionOptions {
    /** Defaults to identity. Validated as a proper rigid transform (no scale, shear, or reflection), matching `ClearancePlacement.modelToComparison` -- geometry placed for sectioning must never be silently scaled or sheared, which would distort the reported perimeters/areas. */
    readonly modelToComparison?: RigidTransform;
    /** Bounded by `MAX_SECTION_LOOPS`. Defaults to `DEFAULT_MAX_SECTION_LOOPS`. */
    readonly maxLoops?: number;
    /** Total points shared across every returned loop, not per loop. Bounded by `MAX_SECTION_LOOP_POINTS`. Defaults to `DEFAULT_MAX_SECTION_LOOP_POINTS`. */
    readonly maxLoopPoints?: number;
    readonly executionBudget?: {
        readonly maxWorkUnits?: number;
        readonly maxMemoryBytes?: number;
    };
}
/**
 * `available: true` only for a `closed` loop -- a genuinely open polyline
 * has no well-defined enclosed area. `signedSquareMillimetres` is signed
 * relative to the plane's supplied (post-normalization) `normal` direction,
 * via the standard 3D-polygon vector-area formula
 * (`0.5 * sum(P_i x P_{i+1})`, dotted with the unit normal): positive when
 * the loop's `pointsMillimetres` order winds counterclockwise around that
 * normal (right-hand rule, looking against the normal direction), negative
 * when clockwise. That winding is a byproduct of this package's
 * deterministic canonical point ordering (see `sectionModel`'s
 * "Determinism" section), not a measurement of which side of the loop is
 * "solid" or which loop is an outer boundary versus a hole -- do not infer
 * solid/hole or inside/outside from this sign alone.
 * `absoluteSquareMillimetres` is `|signedSquareMillimetres|`, independent of
 * winding direction.
 */
export type SectionLoopArea = {
    readonly available: true;
    readonly signedSquareMillimetres: number;
    readonly absoluteSquareMillimetres: number;
} | {
    readonly available: false;
    readonly reason: "not-closed";
};
export interface SectionLoop {
    /** Ordered vertex positions in the comparison frame; for a closed loop this does not repeat the start point at the end. */
    readonly pointsMillimetres: readonly Vec3[];
    /** The loop's true segment count, independent of point-budget truncation. */
    readonly edgeCount: number;
    /** `true` when this chain returned to its own starting point; `false` when it terminated instead (an open mesh cut by the plane, or a boundary the plane grazes only partway). */
    readonly closed: boolean;
    /** Sum of consecutive point-to-point distances (including the closing segment when `closed`). Exact for the traced polyline -- not a claim about curvature the tessellation doesn't capture -- and exact even when `pointsMillimetres` is truncated. */
    readonly perimeterMillimetres: number;
    /** `true` when `pointsMillimetres` is a canonical-order prefix of this loop's full point list because `maxLoopPoints` ran out -- `edgeCount`/`closed`/`perimeterMillimetres`/`area` remain exact. */
    readonly pointsTruncated: boolean;
    readonly area: SectionLoopArea;
}
export interface SectionLoopSet {
    /** Bounded by both `maxLoops` and the shared `maxLoopPoints` budget; ordered per `sectionModel`'s "Determinism" section. */
    readonly loops: readonly SectionLoop[];
    /** Total loops/chains found, before `maxLoops`/`maxLoopPoints` truncation. */
    readonly loopCount: number;
    /** `true` whenever `loopCount > loops.length`, i.e. one or more entire loops were left out. */
    readonly loopsTruncated: boolean;
}
export interface SectionWarning {
    readonly code: string;
    readonly severity: "warning";
    readonly message: string;
}
export interface SectionResult {
    readonly modelId: NormalizedModel["id"];
    /** The plane actually used: `point` as supplied, `normal` normalized to unit length. */
    readonly plane: {
        readonly pointMillimetres: Vec3;
        readonly unitNormal: Vec3;
    };
    /** Always `"exact"` -- triangle/plane intersection is exact arithmetic, not sampled. See `sectionModel`'s doc comment for the precise claim. */
    readonly semantics: "exact";
    readonly loops: SectionLoopSet;
    /** Triangles whose all three vertices lie exactly in the cutting plane -- see the "Coincident-plane" section of `sectionModel`'s doc comment for how this degenerate case is handled. */
    readonly coincidentTriangleCount: number;
    readonly warnings: readonly SectionWarning[];
}
/**
 * Cross-sections `model` with `plane`, returning the section as ordered,
 * bounded polylines -- for a UI to render a 2D cut view or measure a
 * profile.
 *
 * **Algorithm.** Every triangle in the flattened comparison-frame geometry
 * is classified against the plane by the exact sign of
 * `unitNormal . vertex + d` at each of its three corners (`0` for a vertex
 * exactly on the plane, matching this package's no-tolerance-welding
 * philosophy for values that are direct evaluations of caller-supplied
 * input rather than accumulated error -- see "Topology semantics" in
 * ../README.md). Each triangle contributes at most one segment:
 *
 * - All three corners strictly the same side: no segment.
 * - All three corners exactly on the plane: the triangle is coincident with
 *   the cutting plane -- see "Coincident-plane" below.
 * - Exactly two corners on the plane: that edge lies exactly in the plane
 *   and is itself the segment.
 * - Exactly one corner on the plane, the other two strictly the same side:
 *   the plane only touches this triangle at that one vertex -- no segment
 *   (there is no crossing to trace).
 * - Exactly one corner on the plane, the other two on opposite sides: the
 *   segment runs from the on-plane vertex to the exact crossing point on
 *   the opposite edge.
 * - No corner on the plane, a 2-1 sign split: the segment runs between the
 *   exact crossing points on the two edges connecting the minority-sign
 *   vertex to each majority-sign vertex.
 *
 * A crossing point on a shared edge is computed identically regardless of
 * which of the edge's two triangles (or which vertex-index numbering,
 * facet-local or shared) supplies it: `edgeCrossing` below always orders the
 * edge's two endpoints by their exact-coordinate key (`pointKeyAt`, the same
 * key `assessGeometry` and `groupTrianglesByExactEdgeConnectivity` use) and
 * interpolates from the coordinate-lesser endpoint toward the
 * coordinate-greater one -- so two triangles sharing a bit-identical edge
 * always compute a bit-identical crossing point, which is what lets loop
 * tracing below key segment endpoints by exact string equality.
 *
 * **Loop tracing.** Segments are chained into loops using the same
 * exact-coordinate-keyed chain tracer `diagnoseMeshHealth`'s boundary-loop
 * tracer uses -- literally the same implementation, `traceAllChains` in
 * `src/chain-tracing.ts`, not a forked copy -- so a section of a closed,
 * watertight model produces `closed: true` loops, while a section of an
 * open mesh (a panel, a box missing a face) can produce `closed: false`
 * chains that terminate at the mesh's own boundary instead of looping back
 * on themselves, reported honestly rather than forced closed.
 *
 * **Determinism.** Identical to `diagnoseMeshHealth`'s rule (see its doc
 * comment in `src/diagnose.ts` for the full statement): each closed loop is
 * rotated to start at its lexicographically smallest point and walk toward
 * whichever of its two directions reaches a lexicographically smaller
 * second point; a non-closed chain is oriented so its lexicographically
 * smaller endpoint comes first. Loops are ordered by descending edge count,
 * then ascending canonical start point, then closed-before-terminated, then
 * a full point-by-point comparison as a last resort. `coincidentTriangleCount`
 * and segment classification are themselves deterministic (a fixed walk of
 * `geometry`'s own triangle order). Identical `model`/`plane`/`options`
 * therefore produces a deeply equal `SectionResult` every time.
 *
 * **Coincident-plane (degenerate case).** When the plane exactly coincides
 * with one or more triangles (every vertex on-plane), those triangles
 * contribute no segment of their own -- extracting a meaningful outline from
 * an in-plane triangle soup (which triangles form its boundary, accounting
 * for overlaps and holes) is a 2D-outline-extraction problem out of scope
 * here, the same kind of "no validated domain, so no approximation offered"
 * decision `checkClearance` makes for interference volume. Those triangles
 * are counted in `coincidentTriangleCount` and reported via a
 * `section.plane-coincident-with-faces` warning -- always surface this to
 * the caller rather than trusting the returned loops alone when it is
 * nonzero. In practice this is often harmless: any *adjacent* triangle that
 * has exactly one edge in the plane (two on-plane corners, one off-plane)
 * still contributes that edge as an ordinary segment (see the algorithm
 * list above), so a coincident face's own boundary is frequently still
 * recovered correctly from its neighbors -- but this is not guaranteed for
 * every mesh (an isolated coincident triangle with no such neighbor
 * contributes nothing), so `coincidentTriangleCount > 0` should always be
 * surfaced, not silently trusted.
 *
 * **A plane missing the model entirely** is not an error: `loops.loops` is
 * simply empty (`loopCount: 0`).
 *
 * **Bounds.** `maxLoops` (default `DEFAULT_MAX_SECTION_LOOPS` = 200, ceiling
 * `MAX_SECTION_LOOPS` = 2,000) caps how many loops are returned.
 * `maxLoopPoints` (default `DEFAULT_MAX_SECTION_LOOP_POINTS` = 20,000,
 * ceiling `MAX_SECTION_LOOP_POINTS` = 200,000) is a single point budget
 * shared across every returned loop, spent in the loops' final sorted
 * order -- a loop that only partially fits is still returned with
 * `pointsTruncated: true` and its exact `edgeCount`/`closed`/
 * `perimeterMillimetres`/`area`, and `loopsTruncated` is set whenever any
 * loop is left out entirely because either budget ran out first. Every
 * bound throws `RangeError` when out of range, matching
 * `InspectOptions`/`MeshHealthOptions`.
 *
 * **Resource discipline.** `model` is validated against
 * `normalizedModelSchema` first. Expanded vertex/triangle counts (plus
 * estimated memory, honoring an optional caller-supplied
 * `executionBudget.maxMemoryBytes`) are checked via
 * `checkExpandedGeometryBudget` -- the same pre-flight `checkClearance` and
 * `measureOnModel` use -- throwing `SectionResourceLimitError` before any
 * O(vertices + triangles) work runs if that fails. Flattening and the
 * per-triangle plane-intersection walk are charged to a charge-before-work
 * `WorkBudget` (bounded by `executionBudget.maxWorkUnits`, reusing
 * `ANALYSIS_LIMITS` from `src/analyze.ts` unchanged); an exhausted budget
 * throws `WorkBudgetExceeded` unchanged, matching every other entry point
 * in this package. An invalid `plane` (a non-finite point, a non-finite or
 * zero-length normal) throws `SectionInputError`.
 */
export declare function sectionModel(model: NormalizedModel, plane: SectionPlane, options?: SectionOptions): SectionResult;
//# sourceMappingURL=section.d.ts.map