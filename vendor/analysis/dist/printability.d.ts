import type { NormalizedModel, RigidTransform, Vec3 } from "@voxelspy/contracts";
import type { Bounds } from "./analyze.js";
export declare const PRINTABILITY_METHOD_ID = "printability-inspector";
export declare const PRINTABILITY_METHOD_VERSION = "1.0.0";
/**
 * Carried verbatim on every `PrintabilityAssessment`, so a UI never has to
 * invent its own summary sentence for what this report does and does not
 * claim. This package reports measured evidence about the tessellated
 * surface; it never concludes that a model "will print" -- that conclusion
 * depends on slicer settings, material, and printer calibration this
 * package has no access to and no domain-validated model of.
 */
export declare const PRINTABILITY_DISCLAIMER = "This report is evidence for a human decision, not a printability verdict. It measures the tessellated surface only -- it does not know your slicer settings, material, or printer calibration, and it does not certify that this model will print successfully.";
/** A caller programming error, not a data-driven runtime outcome: invalid ray/vector input (a non-finite or degenerate `overhang.buildDirection`, non-finite or non-positive `buildVolume.dimensionsMillimetres`), or a model with no triangles after flattening. Mirrors `MeasurementInputError` (`src/measure.ts`). */
export declare class PrintabilityInputError extends Error {
    constructor(message: string);
}
/** Thrown when expanded geometry, or a caller-supplied `executionBudget`, cannot accommodate the assessment -- before any O(vertices + triangles) work runs. Mirrors `MeasurementResourceLimitError` (`src/measure.ts`). */
export declare class PrintabilityResourceLimitError extends Error {
    constructor(message: string);
}
/** Default `wallThickness.thinThresholdMillimetres`: an adjustable, arbitrary default (not a printer- or material-specific recommendation) below which a probed thickness is reported as a finding. */
export declare const DEFAULT_THIN_WALL_THRESHOLD_MILLIMETRES = 0.8;
/** Implementation ceiling on `WallThicknessOptions.thinThresholdMillimetres`. */
export declare const MAX_THIN_WALL_THRESHOLD_MILLIMETRES = 100000;
/** Default `wallThickness.maxSampleTriangles`. */
export declare const DEFAULT_MAX_WALL_THICKNESS_SAMPLE_TRIANGLES = 20000;
/** Implementation ceiling on `WallThicknessOptions.maxSampleTriangles`. */
export declare const MAX_WALL_THICKNESS_SAMPLE_TRIANGLES = 200000;
/** Default `wallThickness.maxFindings`. */
export declare const DEFAULT_MAX_WALL_THICKNESS_FINDINGS = 50;
/** Implementation ceiling on `WallThicknessOptions.maxFindings`; reuses `ANALYSIS_LIMITS.maxReportedRegions`, the same ceiling `surface-distance`'s `maxRegions` and `checkClearance`'s `maxTightRegions` enforce. */
export declare const MAX_WALL_THICKNESS_FINDINGS: number;
export interface WallThicknessOptions {
    /** Probed thickness below this is reported as a finding. Bounded by `MAX_THIN_WALL_THRESHOLD_MILLIMETRES`. Defaults to `DEFAULT_THIN_WALL_THRESHOLD_MILLIMETRES`. */
    readonly thinThresholdMillimetres?: number;
    /** How many triangles are probed (one inward ray per sampled triangle, cast from its centroid). Bounded by `MAX_WALL_THICKNESS_SAMPLE_TRIANGLES`. Defaults to `DEFAULT_MAX_WALL_THICKNESS_SAMPLE_TRIANGLES`. */
    readonly maxSampleTriangles?: number;
    /** How many of the thinnest findings are returned. Bounded by `MAX_WALL_THICKNESS_FINDINGS`. Defaults to `DEFAULT_MAX_WALL_THICKNESS_FINDINGS`. */
    readonly maxFindings?: number;
}
export interface WallThicknessFinding {
    readonly positionMillimetres: Vec3;
    readonly triangleIndex: number;
    /** Unit vector: the sampled triangle's inverted (inward-pointing) outward normal -- the direction actually probed. */
    readonly inwardDirection: Vec3;
    readonly thicknessMillimetres: number;
    readonly oppositePositionMillimetres: Vec3;
    readonly oppositeTriangleIndex: number;
}
export interface WallThicknessCheck {
    /**
     * Always `"approximate-directional-probe"`. This measures the distance
     * from a sampled surface point to the first opposite-surface point hit by
     * casting a ray straight in along that point's own inverted normal --
     * NOT the true local minimal thickness, which can be smaller when
     * measured along a different direction (e.g. diagonally through a
     * corner). It is also silent about any surface location that was never
     * sampled (see `unsampledTriangleCount`/`sampleSpacingUpperBoundMillimetres`
     * below) and about any probe whose ray happened to find no opposite
     * surface at all (`missedProbeCount`).
     */
    readonly semantics: "approximate-directional-probe";
    readonly thinThresholdMillimetres: number;
    /** How many triangles were actually probed (one centroid ray each). */
    readonly sampledTriangleCount: number;
    readonly totalTriangleCount: number;
    /** `totalTriangleCount - sampledTriangleCount`: triangles that received no probe at all because the sample budget ran out. A thin feature confined entirely to these triangles is invisible to this check, not merely uncertain. */
    readonly unsampledTriangleCount: number;
    /**
     * An upper bound, in millimetres, on the distance from any point on a
     * SAMPLED triangle to that triangle's own probed centroid (at most
     * two-thirds of that triangle's longest edge -- the same convex-polygon
     * argument behind `surface-distance`'s `SAMPLE_SPACING_EDGE_FACTOR`
     * bound, specialized to a single centroid sample instead of
     * vertices-plus-centroid). This says nothing about `unsampledTriangleCount`
     * triangles, which have no coverage guarantee at all;
     * `Number.POSITIVE_INFINITY` when `sampledTriangleCount` is `0`.
     */
    readonly sampleSpacingUpperBoundMillimetres: number;
    /** Probes whose inward ray found no opposite surface (an open mesh boundary, a degenerate source triangle, or inconsistent winding can each cause this). These sampled locations contribute no finding, honestly, rather than being silently dropped. */
    readonly missedProbeCount: number;
    /** Ascending by `thicknessMillimetres` (thinnest first), bounded by the active `maxFindings`. */
    readonly findings: readonly WallThicknessFinding[];
    /** The true number of below-threshold findings detected, independent of `maxFindings` truncation. */
    readonly findingCount: number;
    readonly truncated: boolean;
}
export declare const DEFAULT_OVERHANG_THRESHOLD_DEGREES_FROM_VERTICAL = 45;
export declare const DEFAULT_MAX_OVERHANG_REGIONS = 50;
export declare const MAX_OVERHANG_REGIONS: number;
export interface OverhangOptions {
    /** Defaults to `[0, 0, 1]`. Must be finite and non-degenerate; normalized internally. */
    readonly buildDirection?: Vec3;
    /** Degrees from vertical (`0` = a vertical wall, `90` = a flat downward-facing ceiling); a face is flagged when its own angle from vertical is strictly greater. Must be finite, between 0 and 90. Defaults to `DEFAULT_OVERHANG_THRESHOLD_DEGREES_FROM_VERTICAL`. */
    readonly thresholdDegreesFromVertical?: number;
    /** Bounded by `MAX_OVERHANG_REGIONS`. Defaults to `DEFAULT_MAX_OVERHANG_REGIONS`. */
    readonly maxRegions?: number;
}
export interface OverhangRegion {
    readonly id: string;
    readonly bounds: Bounds;
    /** Centroid of this region's most-overhanging (largest angle-from-vertical) triangle. */
    readonly anchor: Vec3;
    readonly maxAngleFromVerticalDegrees: number;
    readonly areaSquareMillimetres: number;
    readonly triangleCount: number;
    readonly triangleIndices: readonly number[];
}
export interface OverhangCheck {
    /**
     * Always `"exact-for-tessellated-surface"`: each triangle's angle to
     * `buildDirection` is an exact closed-form fact about the triangle's own
     * three vertices (ordinary floating-point arithmetic on exact input
     * coordinates, not a sampled approximation) -- the same "exact for the
     * tessellated mesh, not the original curved geometry it approximates"
     * sense `measureOnModel`'s `semantics: "exact"` results use. This is
     * unlike `wallThickness` above, which samples a bounded subset of
     * surface points.
     */
    readonly semantics: "exact-for-tessellated-surface";
    /** Normalized. */
    readonly buildDirection: Vec3;
    readonly thresholdDegreesFromVertical: number;
    readonly totalSurfaceAreaSquareMillimetres: number;
    readonly overhangAreaSquareMillimetres: number;
    /** `0` when `totalSurfaceAreaSquareMillimetres` is `0`. */
    readonly overhangAreaFraction: number;
    /** Ranked descending by `areaSquareMillimetres`, bounded by the active `maxRegions`. Grouped using the same exact-coordinate edge connectivity `surface-distance` and `checkClearance` use. */
    readonly regions: readonly OverhangRegion[];
    /** The true number of overhang regions found, independent of truncation. */
    readonly detectedRegionCount: number;
    readonly truncated: boolean;
}
export declare const DEFAULT_MAX_ISLAND_COMPONENTS = 200;
export declare const MAX_ISLAND_COMPONENTS: number;
export interface IslandOptions {
    /** Bounded by `MAX_ISLAND_COMPONENTS`. Defaults to `DEFAULT_MAX_ISLAND_COMPONENTS`. */
    readonly maxComponents?: number;
}
export type IslandVolumeUnavailableReason = "boundary-edges" | "non-manifold-edges" | "inconsistent-orientation" | "degenerate-triangles";
export interface IslandComponent {
    readonly id: string;
    readonly triangleCount: number;
    readonly bounds: Bounds;
    readonly volume: {
        readonly available: true;
        readonly cubicMillimetres: number;
    } | {
        readonly available: false;
        readonly reasons: readonly IslandVolumeUnavailableReason[];
    };
}
export interface IslandCheck {
    /** Always `"exact-connectivity"`: components are exact-coordinate edge-connected triangle groups (see "Topology semantics" in ../README.md), the same connectivity `summarizeModelGeometry`'s `componentCount` and `surface-distance`'s region grouping already use -- this reuses that shared implementation rather than a second one. */
    readonly semantics: "exact-connectivity";
    readonly componentCount: number;
    /** Descending by `triangleCount`, bounded by the active `maxComponents`. */
    readonly components: readonly IslandComponent[];
    readonly truncated: boolean;
}
export interface BuildVolumeOptions {
    /** Optional; when omitted, `buildVolume.semantics` is `"not-configured"` and no fit judgment is made. Must have finite, positive x/y/z components when supplied. */
    readonly dimensionsMillimetres?: Vec3;
}
export interface BuildVolumeOrientationFit {
    /** `modelAxisForBuildAxis[i]` is which model axis (`0` = x, `1` = y, `2` = z) is placed along build axis `i`. `[0, 1, 2]` is the model exactly as given (no reorientation). */
    readonly modelAxisForBuildAxis: readonly [0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2];
    readonly fits: boolean;
    /** Per build axis: `0` where that axis fits, else the positive millimetre excess. */
    readonly exceedsByMillimetres: Vec3;
}
export type BuildVolumeCheck = {
    readonly semantics: "not-configured";
    readonly dimensionsMillimetres: Vec3;
} | {
    /** Always `"exact-axis-aligned-fit"`: only the six axis-order permutations of the model's own axis-aligned bounding box are checked -- never an arbitrary rotation search, per this check's documented scope. */
    readonly semantics: "exact-axis-aligned-fit";
    readonly dimensionsMillimetres: Vec3;
    readonly buildVolumeDimensionsMillimetres: Vec3;
    /** Whether the model fits exactly as currently placed (the `[0, 1, 2]` orientation). */
    readonly fitsAsGiven: boolean;
    /** All six axis-order permutations, `[0, 1, 2]` (as-given) first. */
    readonly orientations: readonly BuildVolumeOrientationFit[];
    readonly fitsInAnyOrientation: boolean;
};
/** Below this largest-dimension value (in the canonical millimetre frame), the model is observed as implausibly small for common desktop 3D printers. An observation, never a unit correction -- see `ScaleObservation`'s doc comment. */
export declare const MIN_PLAUSIBLE_MODEL_DIMENSION_MILLIMETRES = 1;
/** Above this largest-dimension value, the model is observed as implausibly large for common desktop 3D printers' build volumes. */
export declare const MAX_PLAUSIBLE_MODEL_DIMENSION_MILLIMETRES = 1000;
export interface ScaleObservation {
    readonly dimensionsMillimetres: Vec3;
    /** Echoed from `model.provenance.sourceUnit` -- the unit this package's importer resolved the model to, never guessed or re-derived here. */
    readonly sourceUnit: NormalizedModel["provenance"]["sourceUnit"];
    /** Echoed from `model.provenance.detectedSourceUnit`. */
    readonly detectedSourceUnit: NormalizedModel["provenance"]["detectedSourceUnit"];
    readonly implausible: boolean;
    readonly implausibleReason?: "smaller-than-typical-print-scale" | "larger-than-typical-build-volume";
}
export interface PrintabilityWarning {
    readonly code: string;
    readonly severity: "info" | "warning";
    readonly message: string;
    readonly details?: Readonly<Record<string, number>>;
}
export interface AssessPrintabilityOptions {
    /** Defaults to identity. Validated as a proper rigid transform (no scale, shear, or reflection), matching `MeasureOptions.modelToComparison` and `ClearancePlacement.modelToComparison` -- scaling or shearing placed geometry would distort the very thicknesses, angles, and extents this function reports. */
    readonly modelToComparison?: RigidTransform;
    readonly wallThickness?: WallThicknessOptions;
    readonly overhang?: OverhangOptions;
    readonly islands?: IslandOptions;
    readonly buildVolume?: BuildVolumeOptions;
    readonly executionBudget?: {
        readonly maxWorkUnits?: number;
        readonly maxMemoryBytes?: number;
    };
}
export interface PrintabilityAssessment {
    readonly modelId: NormalizedModel["id"];
    readonly method: {
        readonly id: string;
        readonly version: string;
    };
    readonly wallThickness: WallThicknessCheck;
    readonly overhangs: OverhangCheck;
    readonly islands: IslandCheck;
    readonly buildVolume: BuildVolumeCheck;
    readonly scale: ScaleObservation;
    /** The union of every check's own warnings, in check order (wall thickness, overhangs, islands, build volume, scale). */
    readonly warnings: readonly PrintabilityWarning[];
    /** Always `PRINTABILITY_DISCLAIMER`, verbatim. */
    readonly disclaimer: string;
}
/**
 * Builds a bounded, deterministic printability report for one model:
 * evidence and warnings for a human to weigh, never a "will print"/"will
 * not print" verdict -- see `PRINTABILITY_DISCLAIMER`, always echoed on
 * `disclaimer`. Each of the five checks below carries its own `semantics`,
 * its own resolved parameters, and its own bounds/truncation flags; none is
 * aggregated into a single pass/fail outcome, because each measures a
 * different thing with a different kind of precision and a different
 * failure mode a UI must be able to show separately.
 *
 * - **`wallThickness`**: for a bounded, deterministically selected set of
 *   surface triangles, casts a ray from each triangle's centroid inward
 *   along its own inverted (inward-pointing) normal and measures the
 *   distance to the first opposite-surface hit (a genuine
 *   Moller-Trumbore ray cast, accelerated by
 *   `TriangleSpatialIndex.castRayNearest`, `src/spatial-index.ts`).
 *   `semantics: "approximate-directional-probe"` -- this is directional
 *   (only the inverted-normal direction is probed, not the true local
 *   minimal thickness) and sampled (bounded by `maxSampleTriangles`, with
 *   `sampleSpacingUpperBoundMillimetres` bounding, for sampled triangles
 *   only, how far a point on that triangle can be from its own probed
 *   centroid -- see `WallThicknessCheck`'s doc comment for the full
 *   statement, including what it does not cover).
 * - **`overhangs`**: for every triangle, the exact angle between its own
 *   outward normal and `buildDirection` (default `+Z`), reported as degrees
 *   from vertical (`0` = wall, `90` = flat ceiling). Triangles whose angle
 *   exceeds `thresholdDegreesFromVertical` (default 45) are grouped into
 *   regions with the shared exact-coordinate connectivity
 *   (`groupTrianglesByExactEdgeConnectivity`, `src/region-connectivity.ts`)
 *   `surface-distance` and `checkClearance` already use.
 *   `semantics: "exact-for-tessellated-surface"` -- unlike `wallThickness`,
 *   nothing here is sampled; every triangle is classified.
 * - **`islands`**: connected-component count and per-component evidence
 *   (triangle count, bounds, and volume where the component is itself
 *   closed and consistently oriented), reusing the same exact-coordinate
 *   edge connectivity the other checks and `summarizeModelGeometry`'s own
 *   `componentCount` already use -- never a second connectivity
 *   implementation. `semantics: "exact-connectivity"`.
 * - **`buildVolume`**: when `options.buildVolume.dimensionsMillimetres` is
 *   supplied, whether the model's own axis-aligned extents fit, in which of
 *   the six axis-order permutations (never an arbitrary rotation search),
 *   and by how much each falls short when it does not.
 *   `semantics: "not-configured"` when no build volume was supplied, else
 *   `"exact-axis-aligned-fit"`.
 * - **`scale`**: the model's own dimensions in the canonical millimetre
 *   frame alongside its import-resolved `sourceUnit`/`detectedSourceUnit`
 *   (never re-derived or guessed here), with an `implausible` observation
 *   when the largest dimension falls outside a typical desktop-printer
 *   range -- explicitly an observation, never a unit correction; this
 *   package never silently reinterprets units.
 *
 * **Resource discipline.** `model` is validated against
 * `normalizedModelSchema` first, then expanded vertex/triangle counts (plus
 * estimated memory, honoring an optional caller-supplied
 * `executionBudget.maxMemoryBytes`) are checked via
 * `checkExpandedGeometryBudget` -- the same pre-flight `checkClearance`,
 * `estimateAlignment`, and `measureOnModel` use -- throwing
 * `PrintabilityResourceLimitError` before any O(vertices + triangles) work
 * runs. Flattening, spatial-index construction, wall-thickness ray casts,
 * overhang classification, and island connectivity are all charged to one
 * charge-before-work `WorkBudget` (bounded by
 * `executionBudget.maxWorkUnits`, reusing `ANALYSIS_LIMITS`/`WorkBudget`
 * from `src/analyze.ts` unchanged); an exhausted budget throws
 * `WorkBudgetExceeded` unchanged, matching every other entry point in this
 * package. `options.modelToComparison` is validated as a proper rigid
 * transform. Invalid option values (an out-of-range bound, a degenerate
 * `overhang.buildDirection`, a non-positive `buildVolume.dimensionsMillimetres`)
 * throw `RangeError`/`PrintabilityInputError` respectively, matching this
 * package's other entry points' conventions.
 *
 * **Determinism.** Identical input produces a deeply equal
 * `PrintabilityAssessment` every time: sample-triangle selection is a fixed
 * stride walk over triangle order, `TriangleSpatialIndex` traversal
 * (`nearestTriangle`'s underlying tree, reused for `castRayNearest`) is
 * deterministic, region/component grouping and ranking use full
 * deterministic tie-breaking, and no step here introduces randomness.
 */
export declare function assessPrintability(model: NormalizedModel, options?: AssessPrintabilityOptions): PrintabilityAssessment;
//# sourceMappingURL=printability.d.ts.map