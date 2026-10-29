import { type AnalysisResult, type Mat4, type NormalizedModel, type Vec3 } from "@voxelspy/contracts";
export type DeltaDirection = "increase" | "decrease" | "unchanged";
export interface NumericDelta {
    readonly baseline: number;
    readonly candidate: number;
    /** Candidate minus baseline. */
    readonly difference: number;
    readonly direction: DeltaDirection;
}
export type ModelBoundsSummary = {
    readonly available: true;
    readonly min: Vec3;
    readonly max: Vec3;
    readonly dimensionsMillimetres: Vec3;
} | {
    readonly available: false;
    readonly reason: "no-position-data";
};
export type VolumeUnavailableReason = "empty-geometry" | "degenerate-triangles" | "boundary-edges" | "non-manifold-edges" | "inconsistent-orientation";
export interface TopologySummary {
    readonly boundaryEdgeCount: number;
    readonly nonManifoldEdgeCount: number;
    readonly inconsistentEdgeCount: number;
    readonly degenerateTriangleCount: number;
}
/**
 * A bounded, representative location for one instance of a topology issue,
 * in the same comparison-frame Float64 coordinates as the rest of this
 * module's output. `triangleIndices` are ordinal positions in the walk
 * order this module builds from the model's own mesh/placement traversal
 * (deterministic for a given model, but not necessarily the indexing any
 * particular renderer or importer uses) -- one index for a degenerate
 * triangle, or every triangle usage that shares the located edge.
 */
export interface TopologyExampleLocation {
    readonly positionMillimetres: Vec3;
    readonly triangleIndices: readonly number[];
}
export type ModelVolumeSummary = {
    readonly available: true;
    readonly signedCubicMillimetres: number;
    readonly absoluteCubicMillimetres: number;
    readonly topology: TopologySummary;
} | {
    readonly available: false;
    readonly reasons: readonly VolumeUnavailableReason[];
    readonly topology: TopologySummary;
};
export interface ModelPresentationSummary {
    readonly modelId: NormalizedModel["id"];
    /** Counts placed mesh instances, including repeated instances of one mesh. */
    readonly vertexCount: number;
    /** Counts placed indexed triangles, including repeated mesh instances. */
    readonly triangleCount: number;
    /** Counts unique mesh records in the normalized model. */
    readonly meshCount: number;
    readonly instanceCount: number;
    /** Counts triangle shells connected through exact shared geometric edges. */
    readonly componentCount: number;
    readonly bounds: ModelBoundsSummary;
    readonly surfaceAreaSquareMillimetres: number;
    readonly volume: ModelVolumeSummary;
}
export type VolumeDelta = ({
    readonly available: true;
} & NumericDelta) | {
    readonly available: false;
    readonly unavailableFor: readonly ("baseline" | "candidate")[];
};
export interface ModelPresentationDeltas {
    readonly vertexCount: NumericDelta;
    readonly triangleCount: NumericDelta;
    readonly meshCount: NumericDelta;
    readonly instanceCount: NumericDelta;
    readonly componentCount: NumericDelta;
    readonly dimensionsMillimetres: {
        readonly available: true;
        readonly x: NumericDelta;
        readonly y: NumericDelta;
        readonly z: NumericDelta;
    } | {
        readonly available: false;
        readonly unavailableFor: readonly ("baseline" | "candidate")[];
    };
    readonly surfaceAreaSquareMillimetres: NumericDelta;
    readonly absoluteVolumeCubicMillimetres: VolumeDelta;
}
export type CompactAnalysisSummary = {
    readonly state: "complete";
    readonly changeStatus: "regions-found" | "no-regions";
    readonly semantics: "approximate" | "exact-within-validated-preconditions";
    readonly regionCount: number;
    readonly warningCount: number;
    readonly methodId: string;
    readonly methodVersion: string;
} | {
    readonly state: "indeterminate";
    readonly code: string;
    readonly reasons: readonly string[];
    readonly warningCount: number;
    readonly methodId: string;
    readonly methodVersion: string;
};
export interface ModelComparisonPresentationSummary {
    readonly baseline: ModelPresentationSummary;
    readonly candidate: ModelPresentationSummary;
    readonly deltas: ModelPresentationDeltas;
    readonly analysis: CompactAnalysisSummary;
}
/**
 * A bounded edge segment for grouped topology-issue visualization: the
 * edge's two endpoint positions plus every triangle usage that shares the
 * exact edge (mirrors `TopologyExampleLocation.triangleIndices`).
 */
export interface TopologyEdgeSegment {
    readonly endpointsMillimetres: readonly [Vec3, Vec3];
    readonly triangleIndices: readonly number[];
}
/** A bounded degenerate-triangle entry: its ordinal walk index plus its three corner positions. */
export interface TopologyDegenerateTriangle {
    readonly triangleIndex: number;
    readonly positionsMillimetres: readonly [Vec3, Vec3, Vec3];
}
/**
 * Every boundary edge (not a bounded sample), carrying both endpoint
 * positions and the exact-coordinate vertex keys `collectPlacedGeometry`
 * already assigns them. Internal to this module and `diagnoseMeshHealth`
 * (`src/diagnose.ts`), which traces these into ordered boundary loops; never
 * exposed as its own bounded "examples" list because loop tracing needs the
 * complete boundary-edge set to tell a closed loop from a terminated one.
 */
export interface TopologyBoundaryEdge {
    readonly endpointsMillimetres: readonly [Vec3, Vec3];
    readonly endpointKeys: readonly [string, string];
    readonly triangleIndices: readonly number[];
}
export interface TopologyComputation {
    readonly area: number;
    readonly signedVolume: number;
    readonly componentCount: number;
    readonly degenerateTriangleCount: number;
    readonly boundaryEdgeCount: number;
    readonly nonManifoldEdgeCount: number;
    readonly inconsistentEdgeCount: number;
    readonly boundaryEdgeExamples: readonly TopologyExampleLocation[];
    readonly nonManifoldEdgeExamples: readonly TopologyExampleLocation[];
    readonly inconsistentEdgeExamples: readonly TopologyExampleLocation[];
    readonly degenerateTriangleExamples: readonly TopologyExampleLocation[];
    /**
     * Populated only when `computeTopology` is called with a defined
     * `diagnosticEvidenceMaxItemsPerKind` (i.e. via
     * `summarizeModelGeometryWithDiagnosticEvidence`); `undefined` otherwise,
     * including for every existing `summarizeModelGeometry` /
     * `summarizeModelGeometryWithEvidence` call site. `boundaryEdges` is the
     * complete boundary-edge set (unbounded by `diagnosticEvidenceMaxItemsPerKind`,
     * since loop tracing needs it all); the other three are bounded the same
     * way `*Examples` above are, just with the richer per-kind shape a UI needs
     * to draw a highlight rather than place a single marker.
     */
    readonly boundaryEdges?: readonly TopologyBoundaryEdge[] | undefined;
    readonly nonManifoldEdgeSegments?: readonly TopologyEdgeSegment[] | undefined;
    readonly inconsistentEdgeSegments?: readonly TopologyEdgeSegment[] | undefined;
    readonly degenerateTriangleEntries?: readonly TopologyDegenerateTriangle[] | undefined;
}
/**
 * Summarizes placed model geometry in the supplied comparison frame.
 *
 * Calculations retain Float64 coordinates throughout. No recentering, repair,
 * tolerance welding, or printability interpretation is performed.
 */
export declare function summarizeModelGeometry(model: NormalizedModel, modelToComparison?: Mat4): ModelPresentationSummary;
/**
 * Same computation as `summarizeModelGeometry` -- this performs exactly one
 * walk of the model's placed geometry, not a second implementation of the
 * edge census -- additionally returning bounded, deterministic example
 * locations for each topology issue kind. Not part of the package's public
 * surface: intended for `inspectModel` (see `src/inspect.ts`) so the two
 * never diverge.
 */
export declare function summarizeModelGeometryWithEvidence(model: NormalizedModel, modelToComparison: Mat4, maxExamplesPerKind: number): {
    readonly summary: ModelPresentationSummary;
    readonly evidence: TopologyComputation;
};
/**
 * Same computation as `summarizeModelGeometry` and
 * `summarizeModelGeometryWithEvidence` -- one walk of the model's placed
 * geometry, one topology census, never a forked reimplementation --
 * additionally returning the richer, per-kind diagnostic evidence
 * (`TopologyComputation.boundaryEdges` / `*Segments` / `*Entries`) that
 * `diagnoseMeshHealth` (`src/diagnose.ts`) needs to draw grouped issue sets
 * and trace boundary loops. Not part of the package's public surface, same
 * as `summarizeModelGeometryWithEvidence`.
 */
export declare function summarizeModelGeometryWithDiagnosticEvidence(model: NormalizedModel, modelToComparison: Mat4, maxIssueItemsPerKind: number): {
    readonly summary: ModelPresentationSummary;
    readonly evidence: TopologyComputation;
};
export declare function summarizeModelComparison(baseline: NormalizedModel, candidate: NormalizedModel, analysis: AnalysisResult): ModelComparisonPresentationSummary;
//# sourceMappingURL=summary.d.ts.map