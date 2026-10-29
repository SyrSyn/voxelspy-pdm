import type { AffineTransform, NormalizedModel, RigidTransform, Vec3 } from "@voxelspy/contracts";
/** A charge-before-work budget shared by preprocessing and analysis phases. */
export interface WorkUnitCounter {
    charge(units: number): void;
}
/**
 * Flattened comparison-frame geometry backed by typed arrays.
 *
 * `positions` packs one Float64 triple per vertex (`[x0,y0,z0,x1,y1,z1,...]`,
 * length `vertexCount * 3`). `indices` packs one Uint32 triple per triangle
 * (`[a0,b0,c0,a1,b1,c1,...]`, length `triangleCount * 3`), each entry a
 * vertex index into `positions`. Neither array is ever copied into
 * per-vertex or per-triangle JS objects; downstream consumers read
 * coordinates directly by index.
 */
export interface FlatGeometry {
    readonly positions: Float64Array;
    readonly indices: Uint32Array;
    readonly vertexCount: number;
    readonly triangleCount: number;
}
export declare function countExpandedGeometry(model: NormalizedModel): {
    vertices: number;
    triangles: number;
};
/** Branded id types re-derived from the contract shape, matching `InspectionResult`/`MeshBreakdownEntry`'s convention (`src/inspect.ts`) of exposing the schema's own branded id types rather than widening to plain `string`. */
export type PlacedMeshId = NormalizedModel["meshes"][number]["id"];
export type PlacedInstanceId = NormalizedModel["placement"]["instances"][number]["id"];
export interface QueuedInstance {
    readonly meshId: PlacedMeshId;
    readonly instanceId: PlacedInstanceId;
    readonly transform: AffineTransform;
}
/**
 * Collects every mesh instance `model.placement` places, resolved to
 * `(meshId, instanceId, instance-to-comparison transform)` triples, in the
 * exact order `flattenModel` walks and flattens them -- see that function's
 * doc comment for the full, binding statement of what this order is and why
 * it is a stability guarantee. `flattenModel` and `flattenedTriangleLocator`
 * (`src/triangle-locator.ts`) both call this one function rather than each
 * re-deriving the walk, so there is exactly one implementation of this order
 * and the two can never silently diverge on it.
 *
 * An instance referencing an unknown mesh id is silently skipped (defensive:
 * schema-valid input, per `normalizedModelSchema`, cannot reach this), which
 * is why this is O(instances) plus one `Map` lookup per instance, never
 * O(vertices + triangles).
 */
export declare function collectPlacedInstances(model: NormalizedModel, modelToComparison: RigidTransform): QueuedInstance[];
/**
 * Flattens a model's mesh instances into one comparison-frame typed-array
 * buffer.
 *
 * **Traversal order -- a stability guarantee.** Every `triangleIndex` this
 * package reports anywhere (region evidence, topology examples, interference
 * pairs, island components, and so on) is an index into the flattened
 * `indices` array this function produces, for a specific `(model,
 * modelToComparison)` pair. Consumers -- including UIs mapping a reported
 * index back to a specific mesh triangle to draw a highlight -- may rely on
 * the exact order below. Changing it is a breaking change to this package's
 * contract, not an internal refactor:
 *
 * 1. **Instance order** (which mesh instance contributes which contiguous
 *    run of the output): see `collectPlacedInstances` above for the precise
 *    walk --
 *    - `placement.kind === "flat"`: `placement.instances`, in array order.
 *    - `placement.kind === "hierarchy"`: a pre-order depth-first walk
 *      starting from `placement.rootIds` in array order; at each node, its
 *      own `instanceIds` are queued (in array order) before descending into
 *      its `childIds` (in array order, each child's entire subtree queued
 *      before moving to the next child).
 * 2. **Within each instance**, vertices are appended in that instance's own
 *    mesh's `geometry.positions` order (mesh-local vertex `0, 1, 2, ...`),
 *    and triangles are appended in that mesh's `geometry.indices` order
 *    (mesh-local triangle `0, 1, 2, ...`), each triangle's three vertex
 *    indices offset by that instance's cumulative vertex count so far.
 *
 * Consequently, each queued instance contributes one contiguous,
 * non-overlapping run of flattened triangle indices, in the order above,
 * whose length equals that instance's own mesh's triangle count -- so
 * flattened triangle index `i` always denotes mesh-local triangle
 * `i - (cumulative triangle count of every instance queued before it)` of
 * the instance found at that cumulative position. A consumer that needs to
 * resolve a reported `triangleIndex` back to `(meshId, instanceId,
 * meshLocalTriangleIndex, world-space vertex positions)` should call
 * `flattenedTriangleLocator` / `resolveFlattenedTriangle`
 * (`src/triangle-locator.ts`) rather than re-deriving this walk itself --
 * that is the one supported, tested way to do it, kept correct by
 * construction because it calls `collectPlacedInstances` and `flattenModel`
 * -- this same function -- rather than a second copy of either.
 *
 * The mesh-instance walk itself is O(instances): mesh sizes come from
 * typed-array `.length`, never per-element iteration. The O(vertices +
 * triangles) work is the transform-and-copy fill pass below, which charges
 * `work` in chunks before touching each chunk so an insufficient budget
 * fails closed before most (in the worst case, before any) of that work
 * runs.
 */
export declare function flattenModel(model: NormalizedModel, modelToComparison: RigidTransform, work: WorkUnitCounter): FlatGeometry;
export declare function multiply(left: readonly number[], right: readonly number[]): AffineTransform;
/** Triangle area at `triangleIndex`, read directly from typed-array storage. */
export declare function triangleAreaAt(geometry: FlatGeometry, triangleIndex: number): number;
/** Triangle centroid at `triangleIndex`. Bounded region-count call sites only. */
export declare function triangleCentroidAt(geometry: FlatGeometry, triangleIndex: number): Vec3;
/**
 * Squared distance from point `(px, py, pz)` to the triangle whose vertex
 * indices are `ia`, `ib`, `ic` in `positions`. Uses plain scalar arithmetic
 * throughout -- no intermediate Vec3 allocation -- since this is invoked
 * once per leaf-triangle candidate per sample point, i.e. potentially
 * hundreds of millions of times for large comparisons.
 */
export declare function pointTriangleDistanceSquared(px: number, py: number, pz: number, positions: Float64Array, ia: number, ib: number, ic: number): number;
/**
 * The closest point on the triangle whose vertex indices are `ia`, `ib`,
 * `ic` in `positions` to point `(px, py, pz)`, as a comparison-frame `Vec3`.
 *
 * Deliberately a separate routine from `pointTriangleDistanceSquared`
 * (rather than that routine's cases refactored to also return a point)
 * because that function is invoked up to hundreds of millions of times for
 * large comparisons and must stay allocation-free; this routine runs only
 * once per final answer -- `checkClearance`'s closest-point-pair report
 * (`src/clearance.ts`) calls it exactly once, on the one triangle a prior
 * `TriangleSpatialIndex.nearestTriangle` call already identified as nearest
 * -- so the small cost of returning a `Vec3` is immaterial. Uses the exact
 * same Voronoi-region case analysis (Ericson, "Real-Time Collision
 * Detection"), so the point returned here is always consistent with the
 * squared distance that routine would compute for the same inputs.
 */
export declare function closestPointOnTriangle(px: number, py: number, pz: number, positions: Float64Array, ia: number, ib: number, ic: number): Vec3;
/**
 * Exact Moller-Trumbore ray/triangle intersection parameter `t` (Moller &
 * Trumbore, "Fast, Minimum Storage Ray-Triangle Intersection", Journal of
 * Graphics Tools, 1997) for the ray `origin + t * direction` against the
 * triangle `ia`/`ib`/`ic` in `positions`, or `undefined` when the ray does
 * not hit the triangle. Touching an edge or vertex counts as a hit (`u`,
 * `v`, `u + v` all tested inclusively, the same touching-counts convention
 * `trianglesIntersect` in `src/triangle-triangle.ts` and `src/measure.ts`'s
 * `castRay` use); only intersections at or ahead of the origin (`t >= 0`)
 * are returned.
 *
 * The single-triangle primitive behind `TriangleSpatialIndex.castRayNearest`'s
 * BVH-pruned traversal (`src/spatial-index.ts`) -- and structurally
 * identical to (though not shared code with) `src/measure.ts`'s `castRay`,
 * which performs the same per-triangle test as a full linear scan. Because
 * both ray casts apply this same math per candidate triangle, differing
 * only in which triangles they visit, a brute-force scan built from this
 * exported function (see `test/spatial-index-ray-property.test.ts`) is a
 * meaningful ground truth for the BVH traversal specifically -- the same
 * relationship `pointTriangleDistanceSquared` already has to
 * `TriangleSpatialIndex.distance`/`nearestTriangle`.
 */
export declare function rayTriangleIntersectionT(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, positions: Float64Array, ia: number, ib: number, ic: number): number | undefined;
//# sourceMappingURL=geometry.d.ts.map