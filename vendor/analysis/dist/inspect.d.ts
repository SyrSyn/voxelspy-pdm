import type { Mat4, NormalizedModel } from "@voxelspy/contracts";
import { type ModelPresentationSummary, type TopologyExampleLocation } from "./summary.js";
/**
 * Failed-closed rejection of hostile or oversized input, distinct from a
 * contract-schema validation failure (which throws the Zod error from
 * `normalizedModelSchema.parse` directly, matching `analyzeModelPair`'s
 * existing convention). Thrown before any O(vertices + triangles) work runs.
 */
export declare class InspectionResourceLimitError extends Error {
    constructor(message: string);
}
/** Default number of representative example locations collected per topology issue kind. */
export declare const DEFAULT_MAX_TOPOLOGY_EXAMPLES = 5;
/** Implementation ceiling on `InspectOptions.maxTopologyExamples`. */
export declare const MAX_TOPOLOGY_EXAMPLES = 50;
/** Default number of mesh-breakdown entries reported before truncation. */
export declare const DEFAULT_MAX_MESH_BREAKDOWN_ENTRIES = 200;
/** Implementation ceiling on `InspectOptions.maxMeshBreakdownEntries`. */
export declare const MAX_MESH_BREAKDOWN_ENTRIES = 2000;
export interface InspectOptions {
    /** Defaults to identity: inspection reports in the model's own frame unless a comparison placement is supplied. */
    readonly modelToComparison?: Mat4;
    /** Bounded by `MAX_TOPOLOGY_EXAMPLES`. Defaults to `DEFAULT_MAX_TOPOLOGY_EXAMPLES`. */
    readonly maxTopologyExamples?: number;
    /** Bounded by `MAX_MESH_BREAKDOWN_ENTRIES`. Defaults to `DEFAULT_MAX_MESH_BREAKDOWN_ENTRIES`. */
    readonly maxMeshBreakdownEntries?: number;
}
export type TopologyFindingKind = "boundary-edges" | "non-manifold-edges" | "inconsistent-orientation" | "degenerate-triangles";
export interface TopologyFinding {
    /** Stable per-kind id; equal to `kind`. */
    readonly id: TopologyFindingKind;
    readonly kind: TopologyFindingKind;
    readonly severity: "info" | "warning";
    readonly count: number;
    readonly summary: string;
    /** Bounded, deterministically ordered representative locations. */
    readonly examples: readonly TopologyExampleLocation[];
    /** True whenever `count` exceeds `examples.length`, including when the caller requested zero examples. */
    readonly examplesTruncated: boolean;
}
export type WatertightnessReason = "boundary-edges" | "non-manifold-edges";
/**
 * A watertightness verdict derived from exactly the same topology counts
 * `summarizeModelGeometry` already uses to decide volume availability --
 * `closed` if and only if `topology.boundaryEdgeCount === 0 &&
 * topology.nonManifoldEdgeCount === 0`, matching `assessGeometry`'s
 * `closed` field in `analyze.ts`. This package never defines a second,
 * conflicting notion of "closed."
 *
 * Inconsistent triangle orientation does not affect this verdict: a mesh
 * can be topologically closed (every edge touched exactly twice) while
 * inconsistently wound, which is exactly why `assessGeometry` and
 * `summarizeModelGeometry`'s volume evidence track "closed" and
 * "consistently oriented" as separate conditions. `indeterminate` covers
 * empty geometry (zero placed triangles), where closedness is not a
 * meaningful question -- kept for defense in depth and consistency with
 * `ModelPresentationSummary`'s "empty-geometry" `VolumeUnavailableReason`,
 * even though `inspectModel`'s own contract-schema validation currently
 * makes this state unreachable through that entry point: the mesh-buffer
 * schema requires a nonzero-byte-length transferable buffer for both
 * `positions` and `indices`, so a schema-valid mesh always contributes at
 * least one triangle.
 */
export type WatertightnessVerdict = {
    readonly state: "closed";
} | {
    readonly state: "not-closed";
    readonly reasons: readonly WatertightnessReason[];
} | {
    readonly state: "indeterminate";
    readonly reasons: readonly ["empty-geometry"];
};
export interface MeshBreakdownEntry {
    readonly meshId: NormalizedModel["meshes"][number]["id"];
    readonly triangleCount: number;
    readonly vertexCount: number;
}
export interface MeshBreakdown {
    /** In `model.meshes` order, truncated to the active `maxMeshBreakdownEntries` bound. */
    readonly meshes: readonly MeshBreakdownEntry[];
    readonly truncated: boolean;
    readonly totalMeshCount: number;
}
export interface InspectionResult {
    readonly modelId: NormalizedModel["id"];
    /** Echoed unchanged from the input model; never reinterpreted. */
    readonly frame: NormalizedModel["frame"];
    /** Echoed unchanged from the input model; never reinterpreted. */
    readonly provenance: NormalizedModel["provenance"];
    /** The same measurements the comparison path uses, unmodified. */
    readonly summary: ModelPresentationSummary;
    /** Deterministic; only issue kinds with a nonzero count are present. */
    readonly topologyFindings: readonly TopologyFinding[];
    readonly watertightness: WatertightnessVerdict;
    readonly meshBreakdown: MeshBreakdown;
}
/**
 * Builds a single-model inspection result that a UI can render directly:
 * the existing geometry summary (reused, not recomputed) plus a bounded,
 * deterministic list of topology findings, a watertightness verdict, and a
 * per-mesh breakdown. This is a reporting layer over
 * `summarizeModelGeometry`'s measurements, not a second geometry pipeline --
 * it adds no new geometric math beyond bounded example-location collection
 * (see `summarizeModelGeometryWithEvidence` in `summary.ts`).
 *
 * Fails closed: `model` is validated against the contracts schema (throwing
 * the Zod error on failure, matching `analyzeModelPair`'s convention), and
 * expanded vertex/triangle counts are checked against this package's
 * existing `ANALYSIS_LIMITS` ceilings before any O(vertices + triangles)
 * work runs, throwing `InspectionResourceLimitError` if exceeded.
 */
export declare function inspectModel(model: NormalizedModel, options?: InspectOptions): InspectionResult;
/**
 * Shared by `diagnoseMeshHealth` (`src/diagnose.ts`) so the two entry points
 * enforce identical expanded-geometry ceilings rather than drifting apart.
 */
export declare function checkResourceCeiling(model: NormalizedModel): void;
/** Shared by `diagnoseMeshHealth` (`src/diagnose.ts`) for identical option-bound validation. */
export declare function resolveBound(value: number | undefined, fallback: number, ceiling: number, name: string): number;
//# sourceMappingURL=inspect.d.ts.map