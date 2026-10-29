/**
 * Exact triangle-triangle intersection testing, used only by `checkClearance`
 * (`src/clearance.ts`) to report interference evidence -- concrete triangle
 * pairs whose surfaces actually overlap, independent of sampling. Nothing
 * else in this package needs this: `surface-distance` and `checkClearance`'s
 * own tight-region/minimum-distance reporting both work by sampling points
 * against `TriangleSpatialIndex`, never by testing triangle pairs directly.
 *
 * `trianglesIntersect` assumes both input triangles are non-degenerate
 * (finite, nonzero area) -- callers must reject degenerate triangles first
 * (as `checkClearance` does via the same `degenerate-triangles` precondition
 * `surface-distance` requires) since a zero-area triangle has no well-defined
 * plane normal for this test to use.
 *
 * The algorithm is Moller's separating-plane triangle-triangle test ("A Fast
 * Triangle-Triangle Intersection Test", Journal of Graphics Tools, 1997):
 * each triangle's plane is first used to try to separate the other
 * triangle's three vertices (cheap early rejection); if neither plane
 * separates, the general (non-coplanar) case is decided by testing each of
 * the six triangle edges against the opposite triangle as a
 * segment-vs-triangle test, and the genuinely-coplanar case (the two planes
 * parallel) falls back to a 2D projected triangle-overlap test.
 *
 * Every comparison here is an exact floating-point sign comparison (`> 0`,
 * `< 0`, `=== 0`, matching this package's no-tolerance-welding philosophy --
 * see "Topology semantics" in ../README.md) with exactly one disclosed
 * exception: deciding whether the two triangles' planes are parallel enough
 * to require the coplanar 2D fallback cannot be an exact `=== 0` test on
 * floating-point cross products computed from independently transformed
 * geometry (two geometrically coincident planes computed via different
 * vertex triples will not generally produce a bit-identical zero cross
 * product), so that one decision uses a small relative-magnitude threshold
 * (`COPLANAR_EPSILON`). Touching -- a shared point, edge, or coincident face
 * -- counts as intersecting throughout (all comparisons are inclusive of the
 * boundary), consistent with `checkClearance` treating coincident surfaces
 * as interference.
 */
/**
 * Exact triangle-triangle intersection test reading vertex coordinates
 * directly out of two (possibly distinct) typed-array position buffers by
 * index, matching this package's convention of avoiding intermediate
 * per-vertex objects at call sites that read `FlatGeometry` (see
 * `pointTriangleDistanceSquared` in `src/geometry.ts`). Only called on
 * bounded candidate pairs already filtered by AABB overlap
 * (`TriangleSpatialIndex.overlapping`), not in a hot per-sample loop, so the
 * small tuple allocations inside this module are immaterial.
 */
export declare function trianglesIntersect(positionsA: Float64Array, ia0: number, ia1: number, ia2: number, positionsB: Float64Array, ib0: number, ib1: number, ib2: number): boolean;
//# sourceMappingURL=triangle-triangle.d.ts.map