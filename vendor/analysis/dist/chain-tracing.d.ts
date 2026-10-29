import type { Vec3 } from "@voxelspy/contracts";
/**
 * One traced, undirected edge with known endpoint positions and their
 * exact-coordinate keys (see "Topology semantics" in ../README.md). This is
 * the shared shape both `diagnoseMeshHealth`'s boundary-loop tracer
 * (`src/diagnose.ts`, edges built from the topology census's boundary edges)
 * and `sectionModel`'s section-loop tracer (`src/section.ts`, edges built
 * from triangle-plane intersection segments) feed into `traceAllChains`
 * below -- one chain-tracing implementation, never two copies that could
 * drift apart. `endpointKeys` must be exact-coordinate identity keys (equal
 * if and only if the two positions are bit-for-bit identical), matching this
 * package's no-tolerance-welding rule everywhere else.
 */
export interface PositionedEdge {
    readonly endpointsMillimetres: readonly [Vec3, Vec3];
    readonly endpointKeys: readonly [string, string];
}
/** One traced chain before canonicalization: points in discovery order. */
export interface RawChain {
    readonly points: readonly Vec3[];
    readonly edgeCount: number;
    readonly closed: boolean;
}
/**
 * Decomposes `edges` into maximal edge-disjoint chains. Visits vertices with
 * an irregular (not exactly two) incident-edge count first, fully draining
 * each one's incident edges before moving on, so any edge left over
 * afterward belongs to a vertex-disjoint set of pure degree-two cycles --
 * the textbook approach to decomposing a graph into as many simple cycles as
 * possible, with the unavoidable remainder expressed as paths between the
 * irregular vertices. Runs in time proportional to `edges.length`: each
 * vertex's incident-edge list is sorted once, and traversal advances a
 * per-vertex cursor past already-visited entries rather than rescanning, so
 * total pointer movement across the whole trace is bounded by twice the edge
 * count.
 *
 * A chain that returns to its own starting vertex is `closed: true`; one
 * that runs out of unvisited edges at a different vertex is `closed: false`
 * -- reported honestly, never forced into a loop shape. Callers needing a
 * fully deterministic *output* order must also apply `canonicalizeChain` to
 * each result and sort with `compareChains` -- see `diagnoseMeshHealth`'s
 * (`src/diagnose.ts`) and `sectionModel`'s (`src/section.ts`) doc comments
 * for the full determinism rule.
 */
export declare function traceAllChains(edges: readonly PositionedEdge[]): RawChain[];
/**
 * Rotates a closed loop to start at its lexicographically smallest point and
 * walk toward whichever neighbor is smaller; reverses a non-closed chain (a
 * path cannot be rotated) so its lexicographically smaller endpoint comes
 * first.
 */
export declare function canonicalizeChain(points: readonly Vec3[], closed: boolean): readonly Vec3[];
/**
 * Orders chains by descending edge count, then ascending canonical start
 * point, then closed-before-terminated, then a full point-by-point
 * comparison as a last-resort tie-break. `points` must already be
 * canonicalized (`canonicalizeChain`) before comparing.
 */
export declare function compareChains(left: RawChain, right: RawChain): number;
/**
 * Sum of consecutive point-to-point distances, including the closing
 * segment back to the start when `closed` is `true`.
 */
export declare function perimeterOf(points: readonly Vec3[], closed: boolean): number;
export declare function distanceBetween(first: Vec3, second: Vec3): number;
export declare function comparePoints(left: Vec3, right: Vec3): number;
export declare function normalizeZero(value: number): number;
//# sourceMappingURL=chain-tracing.d.ts.map