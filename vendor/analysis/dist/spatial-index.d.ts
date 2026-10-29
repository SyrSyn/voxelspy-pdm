import type { FlatGeometry, WorkUnitCounter } from "./geometry.js";
export type { WorkUnitCounter } from "./geometry.js";
/**
 * A genuine, code-detected numeric-range failure: a computed distance was
 * not finite (e.g. coordinates so large that squaring them overflows to
 * `Infinity`). Kept distinct from ordinary `Error` so callers can map only
 * this class to the `numeric-range-exceeded` outcome code and let any other,
 * truly unexpected exception surface as `internal-error` instead of being
 * silently relabelled as a range failure it did not detect.
 */
export declare class NumericRangeExceededError extends Error {
    constructor(message: string);
}
/**
 * Accounts conservatively for bounds, one deterministic sort, and hierarchy
 * construction before allocating or sorting the index.
 */
export declare function spatialIndexBuildWorkUnits(triangleCount: number): number;
/**
 * Exact nearest-triangle queries accelerated by a deterministic AABB tree.
 *
 * Holds only a Uint32Array triangle-order permutation and a bounded BVH node
 * tree; triangle vertex coordinates are read on demand from the source
 * `FlatGeometry`'s typed arrays rather than duplicated per entry.
 */
export declare class TriangleSpatialIndex {
    #private;
    constructor(geometry: FlatGeometry, work: WorkUnitCounter);
    distance(px: number, py: number, pz: number, work: WorkUnitCounter): number;
    /**
     * Same accelerated traversal `distance` uses, but also identifies which
     * opposite-surface triangle achieved the minimum. `distance` is
     * implemented in terms of this method (identical traversal, identical
     * charged work), so the two can never diverge on the value returned.
     *
     * Added for `checkClearance` (`src/clearance.ts`), which needs the actual
     * closest point on the opposite surface, not just its distance, to report
     * a measurable closest-point pair. Knowing which single triangle is
     * nearest lets the caller compute that point cheaply
     * (`closestPointOnTriangle` in `src/geometry.ts`) from one known triangle
     * instead of re-scanning the whole surface.
     */
    nearestTriangle(px: number, py: number, pz: number, work: WorkUnitCounter): {
        readonly distance: number;
        readonly triangleIndex: number;
    };
    /**
     * Collects every triangle index whose containing BVH leaf's aggregate AABB
     * overlaps the query box `[minX..maxZ]`. Coarser than an exact
     * per-triangle AABB test -- every triangle sharing a leaf is included once
     * that leaf's own bounds overlap the query, since individual triangle
     * bounds are transient construction-time state, not retained per entry
     * (see the class doc comment). This never produces a wrong final answer,
     * only some extra rejected candidates: `checkClearance`'s interference
     * detection (`src/clearance.ts`), the only caller, applies an exact
     * triangle-triangle intersection test to every candidate afterward.
     */
    overlapping(minX: number, minY: number, minZ: number, maxX: number, maxY: number, maxZ: number, work: WorkUnitCounter): number[];
    /**
     * Exact nearest ray/triangle intersection, accelerated by the same BVH
     * `nearestTriangle` traverses. Uses `rayTriangleIntersectionT`
     * (`src/geometry.js`) -- the identical Moller-Trumbore test and
     * touching-counts convention `src/measure.ts`'s `castRay` (an independent
     * full linear scan) applies -- so the two are expected to agree on every
     * ray; `test/spatial-index-ray-property.test.ts` confirms this against an
     * independent brute-force scan built from the same shared primitive,
     * matching the discipline `distance`/`nearestTriangle` already have there.
     *
     * `excludeTriangleIndex`, when supplied, is skipped entirely, as if it did
     * not exist. This is for a ray whose origin lies exactly on a known
     * source triangle (e.g. `assessPrintability`'s inward wall-thickness
     * probe, cast from a triangle's own centroid): without exclusion, that
     * triangle would register a spurious `t = 0` self-hit.
     *
     * Node traversal is ordered by each child's own ray-entry distance
     * (nearer child visited first, mirroring `nearestTriangle`'s
     * distance-ordered traversal) so a ray that hits something early prunes
     * the farther subtree without visiting it. `direction` need not be unit
     * length -- `t` is in units of `direction`'s own length, exactly as the
     * `origin + t * direction` parametrization implies -- but callers that
     * want `t` to read directly as a distance (as `assessPrintability` does)
     * should pass a unit `direction`.
     */
    castRayNearest(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, work: WorkUnitCounter, excludeTriangleIndex?: number): {
        readonly t: number;
        readonly triangleIndex: number;
    } | undefined;
}
//# sourceMappingURL=spatial-index.d.ts.map