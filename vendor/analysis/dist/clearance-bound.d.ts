import type { ClearanceCheckResult } from "./clearance.js";
/**
 * Assess whether the computed conservative estimate exceeds the desired
 * clearance. The estimate covers tessellated surface distance and keeps
 * measured interference and sampled proximity separate from this assessment.
 */
export declare function assessClearanceBound(result: ClearanceCheckResult): {
    readonly outcome: "engine-indeterminate";
    readonly lowerEstimateMillimetres: null;
} | {
    readonly outcome: "violation-observed";
    readonly lowerEstimateMillimetres: number | null;
} | {
    readonly outcome: "supported" | "insufficient-evidence";
    readonly lowerEstimateMillimetres: number | null;
};
//# sourceMappingURL=clearance-bound.d.ts.map