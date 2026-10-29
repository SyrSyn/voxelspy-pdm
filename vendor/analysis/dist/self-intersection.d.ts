import { type NormalizedModel, type RigidTransform } from "@voxelspy/contracts";
import type { FlattenedTriangleLocation } from "./triangle-locator.js";
export declare const SELF_INTERSECTION_LIMITS: Readonly<{
    triangles: 50000;
    vertices: 150000;
    candidatePairs: 1000000;
    reportedPairs: 2000;
    coordinateMagnitudeMillimetres: 1000000000000;
    minimumDyadicExponent: -128;
}>;
export interface SelfIntersectionOptions {
    readonly modelToComparison?: RigidTransform;
    readonly maxReportedPairs?: number;
    readonly maxCandidatePairs?: number;
    readonly executionBudget?: {
        readonly maxWorkUnits?: number;
        readonly maxMemoryBytes?: number;
    };
    /** Synchronous cooperative cancellation; workers may instead terminate the task. Never serialized. */
    readonly isCancelled?: () => boolean;
}
export interface SelfIntersectionPair {
    readonly kind: "duplicate" | "coplanar-overlap" | "coplanar-contact" | "noncoplanar-intersection" | "point-contact";
    readonly first: FlattenedTriangleLocation;
    readonly second: FlattenedTriangleLocation;
}
interface CommonResult {
    readonly contractVersion: 1;
    readonly modelId: NormalizedModel["id"];
    readonly method: {
        readonly id: "voxelspy.self-intersection.dyadic";
        readonly version: "1";
    };
    readonly semantics: "exact-predicates-on-transformed-float64-within-domain";
    readonly domain: typeof SELF_INTERSECTION_LIMITS;
    readonly parameters: {
        readonly modelToComparison: RigidTransform;
        readonly maxReportedPairs: number;
        readonly maxCandidatePairs: number;
    };
    readonly triangleCount: number;
    readonly testedPairCount: number;
    readonly pairs: readonly SelfIntersectionPair[];
    readonly truncated: boolean;
}
export type SelfIntersectionResult = CommonResult & ({
    readonly state: "complete";
    readonly pairCount: number;
} | {
    readonly state: "indeterminate";
    readonly reason: "resource-limit" | "cancelled" | "unsupported-numeric-domain" | "degenerate-triangle";
    readonly observedPairCount: number;
});
/** Diagnostic evidence on placed, already-rounded Float64 triangles. Never repairs or welds geometry. */
export declare function checkSelfIntersections(model: NormalizedModel, options?: SelfIntersectionOptions): SelfIntersectionResult;
export {};
//# sourceMappingURL=self-intersection.d.ts.map