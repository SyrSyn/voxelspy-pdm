import type { FlatGeometry } from "./geometry.js";
/**
 * Union-find over a fixed-size domain (triangle indices). Shared by the
 * `surface-distance` method's changed-region grouping (`analyze.ts`) and
 * `checkClearance`'s tight-region grouping (`clearance.ts`) so both group
 * triangles into connected components with exactly one implementation, never
 * two copies that could drift apart.
 */
export declare class DisjointSet {
    #private;
    constructor(size: number);
    find(value: number): number;
    union(left: number, right: number): void;
}
/**
 * Exact vertex-coordinate identity key for `geometry`'s vertex at
 * `vertexIndex`. Two triangle corners are the same point, for every
 * connectivity and topology computation in this package, if and only if
 * their coordinates are bit-for-bit identical -- see "Topology semantics" in
 * ../README.md. No tolerance-based welding happens anywhere here.
 */
export declare function pointKeyAt(geometry: FlatGeometry, vertexIndex: number): string;
/**
 * Canonicalizes an edge between two exact-coordinate vertex keys into one
 * orientation-independent Map key, plus whether `fromKey -> toKey` is the
 * "forward" traversal under that canonical order. `forward` is only needed
 * by callers that must detect inconsistent winding (`assessGeometry` in
 * `analyze.ts`); region-connectivity callers only need the undirected key.
 */
export declare function canonicalEdgeKey(fromKey: string, toKey: string): {
    key: string;
    forward: boolean;
};
/** The canonical, undirected exact-coordinate edge key between two of `geometry`'s vertices. */
export declare function exactEdgeKeyAt(geometry: FlatGeometry, firstVertex: number, secondVertex: number): string;
/**
 * Groups the triangles flagged truthy in `flagged` (indexed by triangle,
 * length `>= geometry.triangleCount`) into maximal edge-connected
 * components, using the same exact-coordinate edge keying every other
 * connectivity computation in this package uses (see "Topology semantics" in
 * ../README.md): two triangle corners connect, and their shared edge is
 * treated as one edge, only when coordinates are bit-for-bit identical.
 * Unflagged triangles never appear in any returned component.
 *
 * Components are returned in the order their root triangle was first
 * discovered while scanning triangles in ascending index order --
 * deterministic for a given `geometry`/`flagged` pair, matching the ordering
 * `surface-distance`'s region grouping has always produced.
 */
export declare function groupTrianglesByExactEdgeConnectivity(geometry: FlatGeometry, flagged: Uint8Array): number[][];
//# sourceMappingURL=region-connectivity.d.ts.map