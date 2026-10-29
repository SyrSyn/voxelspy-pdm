import type { NormalizedModel, RigidTransform, Vec3 } from "@voxelspy/contracts";
/**
 * A validated, deliberately supplied `RigidTransform` computed by
 * `estimateAlignment` is never applied to any model or comparison by this
 * package. It is returned to the caller as data -- the same
 * `rigidTransformSchema` shape `ClearancePlacement.modelToComparison` and
 * `AnalysisRequest`'s model bindings already use -- so a caller who reviews
 * and accepts it can feed it straight back as that part's placement. This
 * module never mutates a `NormalizedModel`, never runs a comparison, and
 * never chooses on the caller's behalf whether an estimated alignment should
 * be used; see the "Deliberate alignment" section of ../README.md.
 */
/** Thrown for correspondence-point input that cannot determine a unique rigid transform: too few points, too many, duplicated points, or a collinear/coincident point set. A caller programming error, not a data-driven runtime outcome -- see `checkClearance`'s and `inspectModel`'s existing typed-error conventions for the same distinction. */
export declare class AlignmentInputError extends Error {
    constructor(message: string);
}
/** Thrown when expanded geometry for `iterative-closest-point` exceeds this package's existing `ANALYSIS_LIMITS` ceilings, mirroring `InspectionResourceLimitError` in `src/inspect.ts`. Thrown before any O(vertices + triangles) work runs. */
export declare class AlignmentResourceLimitError extends Error {
    constructor(message: string);
}
/** Thrown when `iterative-closest-point`'s input geometry cannot be used to iterate: empty geometry after flattening, or a comparison transform that produced non-finite coordinates. */
export declare class AlignmentGeometryError extends Error {
    constructor(message: string);
}
/** One correspondence: a point on the moving part's surface (in the moving model's own, unplaced frame) matched deliberately by the caller to its intended counterpart on the fixed part's surface (in the comparison frame -- the frame the fixed part is trustedly already placed in). Never inferred automatically. */
export interface CorrespondencePoint {
    readonly moving: Vec3;
    readonly fixed: Vec3;
}
export interface CorrespondencePointsInput {
    readonly method: "correspondence-points";
    /** At least `MIN_CORRESPONDENCES` (3), at most `MAX_CORRESPONDENCES`. Must not be collinear or contain duplicate moving or fixed points -- see `AlignmentInputError`. */
    readonly correspondences: readonly CorrespondencePoint[];
}
/** The fixed/reference part's own trusted placement into the comparison frame, exactly like `ClearancePlacement` in `src/clearance.ts`. `iterative-closest-point` never adjusts this placement -- only the moving part's placement is refined. */
export interface AlignmentTargetPlacement {
    readonly model: NormalizedModel;
    readonly modelToComparison: RigidTransform;
}
export interface IterativeClosestPointInput {
    readonly method: "iterative-closest-point";
    /** The part being aligned, in its own local/model frame -- not yet placed into the comparison frame. */
    readonly moving: NormalizedModel;
    /** The reference part, already placed at a trusted position. Never adjusted. */
    readonly fixed: AlignmentTargetPlacement;
    /** Starting guess for the moving part's placement into the comparison frame, refined by iteration. Defaults to identity (no assumed placement) -- callers commonly supply a `correspondence-points` result here to seed a coarse-to-fine alignment. */
    readonly initialTransform?: RigidTransform;
}
export type EstimateAlignmentInput = CorrespondencePointsInput | IterativeClosestPointInput;
export interface EstimateAlignmentOptions {
    /** `iterative-closest-point` only. Bounded by `MAX_ICP_ITERATIONS`. Defaults to `DEFAULT_MAX_ICP_ITERATIONS`. Ignored by `correspondence-points`, which is a single closed-form solve. */
    readonly maxIterations?: number;
    /** `iterative-closest-point` only. Millimetres. Bounded by `MAX_ICP_CONVERGENCE_TOLERANCE_MILLIMETRES`. Defaults to `DEFAULT_ICP_CONVERGENCE_TOLERANCE_MILLIMETRES`. */
    readonly convergenceToleranceMillimetres?: number;
    readonly executionBudget?: {
        readonly maxWorkUnits?: number;
        readonly maxMemoryBytes?: number;
    };
}
export interface AlignmentResidualStats {
    readonly rmsMillimetres: number;
    readonly maxMillimetres: number;
}
export interface AlignmentWarning {
    readonly code: string;
    readonly severity: "warning";
    readonly message: string;
    readonly details?: Readonly<Record<string, number>>;
}
/**
 * Evidence for the returned `transform`, sufficient for a UI to decide
 * whether to offer it to the caller rather than silently trust it.
 *
 * `correspondence-points` is a single closed-form solve, not an iterative
 * process: `iterations` is `0` and `converged` is always `true` for it
 * (there is no convergence loop to fail). `iterative-closest-point` reports
 * the true number of refinement iterations performed and whether the
 * per-sample displacement fell below the convergence tolerance before the
 * iteration ceiling was reached -- `converged: false` is reported honestly,
 * never hidden behind a still-returned transform.
 *
 * `impliedScale` is present only for `correspondence-points`: the
 * least-squares uniform scale factor the correspondence points imply between
 * the moving and fixed point sets, computed independently of the rotation
 * fit and reported as evidence only -- `transform` never applies it, because
 * scaling geometry would change measurements. See the "Deliberate alignment"
 * section of ../README.md.
 *
 * `poorFit` is set whenever `residualsAfterMillimetres.rmsMillimetres` is
 * large relative to the aligned geometry's own scale (see
 * `POOR_FIT_RESIDUAL_RATIO`) -- a converged, low-iteration-count result can
 * still be a poor fit when the two parts are not actually the same shape;
 * `poorFitReason` names the exact numbers and threshold used so a UI can
 * warn instead of implying a confirmed match.
 */
export interface AlignmentEvidence {
    readonly method: EstimateAlignmentInput["method"];
    readonly parameters: Readonly<Record<string, number>>;
    readonly correspondenceCount: number;
    readonly iterations: number;
    readonly converged: boolean;
    readonly residualsBeforeMillimetres: AlignmentResidualStats;
    readonly residualsAfterMillimetres: AlignmentResidualStats;
    readonly impliedScale?: number;
    readonly poorFit: boolean;
    readonly poorFitReason?: string;
}
export interface AlignmentEstimate {
    /** Never applied by this function. The caller decides whether to use it, and any comparison computed with it must record it -- see the "Deliberate alignment" section of ../README.md. */
    readonly transform: RigidTransform;
    readonly evidence: AlignmentEvidence;
    readonly warnings: readonly AlignmentWarning[];
}
export declare const MIN_CORRESPONDENCES = 3;
/** Implementation ceiling on `CorrespondencePointsInput.correspondences`. Far above any plausible manually-supplied point set; guards against an unbounded input list. */
export declare const MAX_CORRESPONDENCES = 1024;
export declare const DEFAULT_MAX_ICP_ITERATIONS = 50;
export declare const MAX_ICP_ITERATIONS = 500;
export declare const DEFAULT_ICP_CONVERGENCE_TOLERANCE_MILLIMETRES = 0.0001;
export declare const MAX_ICP_CONVERGENCE_TOLERANCE_MILLIMETRES = 1000;
/**
 * Relative threshold this package uses to flag a converged (or
 * ceiling-hit) alignment whose residuals are nonetheless large relative to
 * the aligned geometry's own scale -- evidence the two shapes may not
 * actually match, not just numeric noise. This is a disclosed heuristic, not
 * an exact geometric guarantee: see `evaluatePoorFit` below and the
 * "Deliberate alignment" section of ../README.md.
 */
export declare const POOR_FIT_RESIDUAL_RATIO = 0.02;
/**
 * Estimates -- never applies -- a rigid transform aligning a "moving" part
 * onto a "fixed" part, by one of two explicit, caller-selected methods.
 *
 * **This function never mutates a model, never recenters or rescales
 * geometry, and never runs a comparison.** It returns a computed
 * `RigidTransform` plus evidence a caller (or a UI) can use to decide
 * whether to accept it; VoxelSpy's "never silently recenter, rescale, align,
 * repair, or reinterpret geometry" rule means the caller must explicitly
 * choose to feed the returned transform into a placement (for example
 * `ClearancePlacement.modelToComparison` or an `AnalysisRequest` model
 * binding), and any comparison computed using an estimated alignment should
 * record that transform in its own provenance rather than silently absorb
 * it. See the "Deliberate alignment" section of ../README.md.
 *
 * **`correspondence-points`**: a single closed-form least-squares rigid fit
 * (rotation plus translation, no scale) from at least three caller-supplied
 * point pairs, via a self-contained quaternion/eigenvector method (Horn,
 * 1987) -- see `RigidFitAccumulator.fit` below for the derivation. Rejects
 * fewer than three points, more than `MAX_CORRESPONDENCES`, duplicate
 * moving or fixed points, and a collinear or coincident point set, all with
 * `AlignmentInputError`.
 *
 * **`iterative-closest-point`**: refines an initial transform (identity by
 * default, or a caller-supplied seed such as a `correspondence-points`
 * result) by repeated closest-point matching against the fixed part's
 * spatial index, bounded by `maxIterations` and a convergence displacement
 * tolerance, both options with documented ceilings. Deterministic: sample
 * points are the moving part's own triangle vertices and centroids, in
 * triangle order -- the same deterministic sampling this package's other
 * methods use (`surface-distance`, `checkClearance`) -- never a random
 * subset.
 *
 * **Resource discipline.** Reuses `ANALYSIS_LIMITS` and the same
 * charge-before-work `WorkBudget` this package uses throughout;
 * `iterative-closest-point` fails closed with `AlignmentResourceLimitError`
 * before any O(vertices + triangles) work runs when expanded geometry
 * exceeds the package's ceilings, and with `WorkBudgetExceeded` (reused
 * unchanged from `src/analyze.ts`, not redefined) if the active budget runs
 * out mid-computation.
 */
export declare function estimateAlignment(input: EstimateAlignmentInput, options?: EstimateAlignmentOptions): AlignmentEstimate;
//# sourceMappingURL=alignment.d.ts.map