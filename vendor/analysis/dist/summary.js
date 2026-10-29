import { IDENTITY_MAT4, } from "@voxelspy/contracts";
import { multiply } from "./geometry.js";
/**
 * Walks the model's own mesh/placement graph directly (rather than
 * `flattenModel`'s typed-array flattening) because the topology census below
 * needs exact shared-edge keys per placed instance, which is summary-specific
 * and not part of the shared flattening path. Shared by `summarizeModelGeometry`
 * and `summarizeModelGeometryWithEvidence` so there is exactly one
 * implementation of this walk.
 */
function collectPlacedGeometry(model, modelToComparison) {
    const meshes = new Map(model.meshes.map((mesh) => [mesh.id, mesh]));
    const positions = [];
    const triangles = [];
    let vertexCount = 0;
    let triangleCount = 0;
    let instanceOrdinal = 0;
    const appendInstance = (meshId, instanceToModel) => {
        const mesh = meshes.get(meshId);
        if (mesh === undefined)
            return;
        const transform = multiply(modelToComparison, instanceToModel);
        const transformed = [];
        const instanceKey = `instance-${instanceOrdinal}`;
        instanceOrdinal += 1;
        for (let index = 0; index < mesh.geometry.positions.length; index += 3) {
            const point = transformPoint(transform, [
                mesh.geometry.positions[index],
                mesh.geometry.positions[index + 1],
                mesh.geometry.positions[index + 2],
            ]);
            transformed.push(point);
            positions.push(point);
        }
        vertexCount += transformed.length;
        triangleCount += mesh.geometry.indices.length / 3;
        for (let index = 0; index < mesh.geometry.indices.length; index += 3) {
            const first = transformed[mesh.geometry.indices[index]];
            const second = transformed[mesh.geometry.indices[index + 1]];
            const third = transformed[mesh.geometry.indices[index + 2]];
            triangles.push({
                points: [first, second, third],
                vertexKeys: [
                    `${instanceKey}:${pointKey(first)}`,
                    `${instanceKey}:${pointKey(second)}`,
                    `${instanceKey}:${pointKey(third)}`,
                ],
            });
        }
    };
    if (model.placement.kind === "flat") {
        for (const instance of model.placement.instances) {
            appendInstance(instance.meshId, instance.meshToModel);
        }
    }
    else {
        const nodes = new Map(model.placement.nodes.map((node) => [node.id, node]));
        const instances = new Map(model.placement.instances.map((instance) => [instance.id, instance]));
        const stack = [...model.placement.rootIds]
            .reverse()
            .map((id) => ({ id, parentToModel: IDENTITY_MAT4 }));
        while (stack.length > 0) {
            const current = stack.pop();
            const node = nodes.get(current.id);
            if (node === undefined)
                continue;
            const nodeToModel = multiply(current.parentToModel, node.localToParent);
            for (const instanceId of node.instanceIds) {
                const instance = instances.get(instanceId);
                if (instance !== undefined) {
                    appendInstance(instance.meshId, multiply(nodeToModel, instance.meshToNode));
                }
            }
            for (let index = node.childIds.length - 1; index >= 0; index -= 1) {
                const childId = node.childIds[index];
                if (childId !== undefined) {
                    stack.push({ id: childId, parentToModel: nodeToModel });
                }
            }
        }
    }
    return { positions, triangles, vertexCount, triangleCount };
}
/**
 * Computes area, signed volume, connected components, and the topology
 * census (boundary/non-manifold/inconsistent edges, degenerate triangles)
 * from an already-placed triangle list. `maxExamplesPerKind` bounds how many
 * representative example locations are collected per issue kind (pass `0`
 * to collect none, as `summarizeModelGeometry` does); example collection
 * never changes any count, only how much of it is illustrated.
 *
 * Example ordering is deterministic: triangles are walked in `triangles`'
 * own (already-deterministic) order, and edges are walked in `Map`
 * insertion order, which is fixed by that same triangle walk.
 */
function computeTopology(triangles, maxExamplesPerKind, diagnosticEvidenceMaxItemsPerKind) {
    const edges = new Map();
    const components = new DisjointSet(triangles.length);
    const area = new CompensatedSum();
    const signedVolume = new CompensatedSum();
    let degenerateTriangleCount = 0;
    const degenerateTriangleExamples = [];
    const degenerateTriangleEntries = diagnosticEvidenceMaxItemsPerKind === undefined ? undefined : [];
    triangles.forEach((triangle, triangleIndex) => {
        const [first, second, third] = triangle.points;
        const triangleArea = areaOfTriangle(first, second, third);
        area.add(triangleArea);
        if (!(triangleArea > 0) || !Number.isFinite(triangleArea)) {
            degenerateTriangleCount += 1;
            pushExample(degenerateTriangleExamples, maxExamplesPerKind, centroidOf(first, second, third), [triangleIndex]);
            if (degenerateTriangleEntries !== undefined &&
                degenerateTriangleEntries.length < diagnosticEvidenceMaxItemsPerKind) {
                degenerateTriangleEntries.push({
                    triangleIndex,
                    positionsMillimetres: [first, second, third],
                });
            }
        }
        signedVolume.add(dot(first, cross(second, third)) / 6);
        const [firstKey, secondKey, thirdKey] = triangle.vertexKeys;
        addEdge(edges, firstKey, secondKey, triangleIndex, first, second);
        addEdge(edges, secondKey, thirdKey, triangleIndex, second, third);
        addEdge(edges, thirdKey, firstKey, triangleIndex, third, first);
    });
    let boundaryEdgeCount = 0;
    let nonManifoldEdgeCount = 0;
    let inconsistentEdgeCount = 0;
    const boundaryEdgeExamples = [];
    const nonManifoldEdgeExamples = [];
    const inconsistentEdgeExamples = [];
    const boundaryEdges = diagnosticEvidenceMaxItemsPerKind === undefined ? undefined : [];
    const nonManifoldEdgeSegments = diagnosticEvidenceMaxItemsPerKind === undefined ? undefined : [];
    const inconsistentEdgeSegments = diagnosticEvidenceMaxItemsPerKind === undefined ? undefined : [];
    for (const edge of edges.values()) {
        const [firstTriangle, ...neighbors] = edge.triangleIndices;
        if (firstTriangle !== undefined) {
            for (const neighbor of neighbors) {
                components.union(firstTriangle, neighbor);
            }
        }
        const total = edge.forward + edge.reverse;
        if (total === 1) {
            boundaryEdgeCount += 1;
            pushExample(boundaryEdgeExamples, maxExamplesPerKind, midpointOf(edge.samplePoints[0], edge.samplePoints[1]), edge.triangleIndices);
            // Every boundary edge is collected (not bounded by
            // `diagnosticEvidenceMaxItemsPerKind`): `diagnoseMeshHealth` needs the
            // complete set to trace loops correctly. The boundary-edge count is
            // already bounded by this package's expanded-triangle ceiling before
            // `computeTopology` ever runs (see `checkExpandedGeometryCeiling`).
            boundaryEdges?.push({
                endpointsMillimetres: edge.samplePoints,
                endpointKeys: edge.endpointKeys,
                triangleIndices: [...edge.triangleIndices],
            });
        }
        else if (total > 2) {
            nonManifoldEdgeCount += 1;
            pushExample(nonManifoldEdgeExamples, maxExamplesPerKind, midpointOf(edge.samplePoints[0], edge.samplePoints[1]), edge.triangleIndices);
            if (nonManifoldEdgeSegments !== undefined &&
                nonManifoldEdgeSegments.length < diagnosticEvidenceMaxItemsPerKind) {
                nonManifoldEdgeSegments.push({
                    endpointsMillimetres: edge.samplePoints,
                    triangleIndices: [...edge.triangleIndices],
                });
            }
        }
        else if (edge.forward !== 1 || edge.reverse !== 1) {
            inconsistentEdgeCount += 1;
            pushExample(inconsistentEdgeExamples, maxExamplesPerKind, midpointOf(edge.samplePoints[0], edge.samplePoints[1]), edge.triangleIndices);
            if (inconsistentEdgeSegments !== undefined &&
                inconsistentEdgeSegments.length < diagnosticEvidenceMaxItemsPerKind) {
                inconsistentEdgeSegments.push({
                    endpointsMillimetres: edge.samplePoints,
                    triangleIndices: [...edge.triangleIndices],
                });
            }
        }
    }
    return {
        area: area.value(),
        signedVolume: signedVolume.value(),
        componentCount: components.count(),
        degenerateTriangleCount,
        boundaryEdgeCount,
        nonManifoldEdgeCount,
        inconsistentEdgeCount,
        boundaryEdgeExamples,
        nonManifoldEdgeExamples,
        inconsistentEdgeExamples,
        degenerateTriangleExamples,
        boundaryEdges,
        nonManifoldEdgeSegments,
        inconsistentEdgeSegments,
        degenerateTriangleEntries,
    };
}
function buildPresentationSummary(model, placed, topo) {
    const bounds = summarizeBounds(placed.positions);
    const topology = {
        boundaryEdgeCount: topo.boundaryEdgeCount,
        nonManifoldEdgeCount: topo.nonManifoldEdgeCount,
        inconsistentEdgeCount: topo.inconsistentEdgeCount,
        degenerateTriangleCount: topo.degenerateTriangleCount,
    };
    const volumeReasons = [];
    if (placed.triangles.length === 0)
        volumeReasons.push("empty-geometry");
    if (topo.degenerateTriangleCount > 0) {
        volumeReasons.push("degenerate-triangles");
    }
    if (topo.boundaryEdgeCount > 0)
        volumeReasons.push("boundary-edges");
    if (topo.nonManifoldEdgeCount > 0)
        volumeReasons.push("non-manifold-edges");
    if (topo.inconsistentEdgeCount > 0) {
        volumeReasons.push("inconsistent-orientation");
    }
    const signedCubicMillimetres = normalizeZero(topo.signedVolume);
    return {
        modelId: model.id,
        vertexCount: placed.vertexCount,
        triangleCount: placed.triangleCount,
        meshCount: model.meshes.length,
        instanceCount: model.placement.instances.length,
        componentCount: topo.componentCount,
        bounds,
        surfaceAreaSquareMillimetres: normalizeZero(topo.area),
        volume: volumeReasons.length === 0
            ? {
                available: true,
                signedCubicMillimetres,
                absoluteCubicMillimetres: Math.abs(signedCubicMillimetres),
                topology,
            }
            : { available: false, reasons: volumeReasons, topology },
    };
}
/**
 * Summarizes placed model geometry in the supplied comparison frame.
 *
 * Calculations retain Float64 coordinates throughout. No recentering, repair,
 * tolerance welding, or printability interpretation is performed.
 */
export function summarizeModelGeometry(model, modelToComparison = IDENTITY_MAT4) {
    const placed = collectPlacedGeometry(model, modelToComparison);
    const topo = computeTopology(placed.triangles, 0);
    return buildPresentationSummary(model, placed, topo);
}
/**
 * Same computation as `summarizeModelGeometry` -- this performs exactly one
 * walk of the model's placed geometry, not a second implementation of the
 * edge census -- additionally returning bounded, deterministic example
 * locations for each topology issue kind. Not part of the package's public
 * surface: intended for `inspectModel` (see `src/inspect.ts`) so the two
 * never diverge.
 */
export function summarizeModelGeometryWithEvidence(model, modelToComparison, maxExamplesPerKind) {
    const placed = collectPlacedGeometry(model, modelToComparison);
    const topo = computeTopology(placed.triangles, maxExamplesPerKind);
    return {
        summary: buildPresentationSummary(model, placed, topo),
        evidence: topo,
    };
}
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
export function summarizeModelGeometryWithDiagnosticEvidence(model, modelToComparison, maxIssueItemsPerKind) {
    const placed = collectPlacedGeometry(model, modelToComparison);
    const topo = computeTopology(placed.triangles, 0, maxIssueItemsPerKind);
    return {
        summary: buildPresentationSummary(model, placed, topo),
        evidence: topo,
    };
}
export function summarizeModelComparison(baseline, candidate, analysis) {
    if (analysis.baseline.modelId !== baseline.id ||
        analysis.candidate.modelId !== candidate.id) {
        throw new TypeError("Analysis bindings must match the baseline and candidate models");
    }
    const baselineSummary = summarizeModelGeometry(baseline, analysis.baseline.modelToComparison);
    const candidateSummary = summarizeModelGeometry(candidate, analysis.candidate.modelToComparison);
    return {
        baseline: baselineSummary,
        candidate: candidateSummary,
        deltas: summarizeDeltas(baselineSummary, candidateSummary),
        analysis: summarizeAnalysis(analysis),
    };
}
function summarizeDeltas(baseline, candidate) {
    const unavailableBounds = [];
    if (!baseline.bounds.available)
        unavailableBounds.push("baseline");
    if (!candidate.bounds.available)
        unavailableBounds.push("candidate");
    const unavailableVolume = [];
    if (!baseline.volume.available)
        unavailableVolume.push("baseline");
    if (!candidate.volume.available)
        unavailableVolume.push("candidate");
    return {
        vertexCount: numericDelta(baseline.vertexCount, candidate.vertexCount),
        triangleCount: numericDelta(baseline.triangleCount, candidate.triangleCount),
        meshCount: numericDelta(baseline.meshCount, candidate.meshCount),
        instanceCount: numericDelta(baseline.instanceCount, candidate.instanceCount),
        componentCount: numericDelta(baseline.componentCount, candidate.componentCount),
        dimensionsMillimetres: baseline.bounds.available && candidate.bounds.available
            ? {
                available: true,
                x: numericDelta(baseline.bounds.dimensionsMillimetres[0], candidate.bounds.dimensionsMillimetres[0]),
                y: numericDelta(baseline.bounds.dimensionsMillimetres[1], candidate.bounds.dimensionsMillimetres[1]),
                z: numericDelta(baseline.bounds.dimensionsMillimetres[2], candidate.bounds.dimensionsMillimetres[2]),
            }
            : { available: false, unavailableFor: unavailableBounds },
        surfaceAreaSquareMillimetres: numericDelta(baseline.surfaceAreaSquareMillimetres, candidate.surfaceAreaSquareMillimetres),
        absoluteVolumeCubicMillimetres: baseline.volume.available && candidate.volume.available
            ? {
                available: true,
                ...numericDelta(baseline.volume.absoluteCubicMillimetres, candidate.volume.absoluteCubicMillimetres),
            }
            : { available: false, unavailableFor: unavailableVolume },
    };
}
function summarizeAnalysis(analysis) {
    const outcome = analysis.outcome;
    if (outcome.state === "indeterminate") {
        return {
            state: "indeterminate",
            code: outcome.code,
            reasons: [...outcome.reasons],
            warningCount: analysis.warnings.length,
            methodId: outcome.requestedMethod.id,
            methodVersion: outcome.requestedMethod.version,
        };
    }
    return {
        state: "complete",
        changeStatus: outcome.regions.length === 0 ? "no-regions" : "regions-found",
        semantics: outcome.semantics,
        regionCount: outcome.regions.length,
        warningCount: analysis.warnings.length,
        methodId: outcome.effectiveMethod.id,
        methodVersion: outcome.effectiveMethod.version,
    };
}
function summarizeBounds(points) {
    if (points.length === 0)
        return { available: false, reason: "no-position-data" };
    const min = [
        Number.POSITIVE_INFINITY,
        Number.POSITIVE_INFINITY,
        Number.POSITIVE_INFINITY,
    ];
    const max = [
        Number.NEGATIVE_INFINITY,
        Number.NEGATIVE_INFINITY,
        Number.NEGATIVE_INFINITY,
    ];
    for (const point of points) {
        for (let axis = 0; axis < 3; axis += 1) {
            min[axis] = Math.min(min[axis], point[axis]);
            max[axis] = Math.max(max[axis], point[axis]);
        }
    }
    return {
        available: true,
        min,
        max,
        dimensionsMillimetres: [
            normalizeZero(max[0] - min[0]),
            normalizeZero(max[1] - min[1]),
            normalizeZero(max[2] - min[2]),
        ],
    };
}
function numericDelta(baseline, candidate) {
    const difference = normalizeZero(candidate - baseline);
    return {
        baseline,
        candidate,
        difference,
        direction: difference > 0 ? "increase" : difference < 0 ? "decrease" : "unchanged",
    };
}
function transformPoint(matrix, point) {
    return [
        matrix[0] * point[0] +
            matrix[4] * point[1] +
            matrix[8] * point[2] +
            matrix[12],
        matrix[1] * point[0] +
            matrix[5] * point[1] +
            matrix[9] * point[2] +
            matrix[13],
        matrix[2] * point[0] +
            matrix[6] * point[1] +
            matrix[10] * point[2] +
            matrix[14],
    ];
}
function areaOfTriangle(first, second, third) {
    return (Math.hypot(...cross(subtract(second, first), subtract(third, first))) / 2);
}
function subtract(left, right) {
    return [left[0] - right[0], left[1] - right[1], left[2] - right[2]];
}
function cross(left, right) {
    return [
        left[1] * right[2] - left[2] * right[1],
        left[2] * right[0] - left[0] * right[2],
        left[0] * right[1] - left[1] * right[0],
    ];
}
function dot(left, right) {
    return left[0] * right[0] + left[1] * right[1] + left[2] * right[2];
}
function pointKey(point) {
    return point.map((value) => normalizeZero(value).toString()).join(",");
}
function addEdge(edges, from, to, triangleIndex, fromPoint, toPoint) {
    const forward = from <= to;
    const key = forward ? `${from}|${to}` : `${to}|${from}`;
    const edge = edges.get(key) ?? {
        forward: 0,
        reverse: 0,
        triangleIndices: [],
        samplePoints: forward ? [fromPoint, toPoint] : [toPoint, fromPoint],
        endpointKeys: forward ? [from, to] : [to, from],
    };
    if (forward)
        edge.forward += 1;
    else
        edge.reverse += 1;
    edge.triangleIndices.push(triangleIndex);
    edges.set(key, edge);
}
/** Appends one bounded, deterministic example; a no-op once `max` is reached. */
function pushExample(bucket, max, positionMillimetres, triangleIndices) {
    if (bucket.length >= max)
        return;
    bucket.push({ positionMillimetres, triangleIndices: [...triangleIndices] });
}
function midpointOf(first, second) {
    return [
        normalizeZero((first[0] + second[0]) / 2),
        normalizeZero((first[1] + second[1]) / 2),
        normalizeZero((first[2] + second[2]) / 2),
    ];
}
function centroidOf(first, second, third) {
    return [
        normalizeZero((first[0] + second[0] + third[0]) / 3),
        normalizeZero((first[1] + second[1] + third[1]) / 3),
        normalizeZero((first[2] + second[2] + third[2]) / 3),
    ];
}
function normalizeZero(value) {
    return Object.is(value, -0) ? 0 : value;
}
class CompensatedSum {
    sum = 0;
    compensation = 0;
    add(value) {
        const adjusted = value - this.compensation;
        const next = this.sum + adjusted;
        this.compensation = next - this.sum - adjusted;
        this.sum = next;
    }
    value() {
        return this.sum;
    }
}
class DisjointSet {
    parent;
    rank;
    constructor(size) {
        this.parent = Array.from({ length: size }, (_, index) => index);
        this.rank = new Array(size).fill(0);
    }
    union(first, second) {
        const firstRoot = this.find(first);
        const secondRoot = this.find(second);
        if (firstRoot === secondRoot)
            return;
        if (this.rank[firstRoot] < this.rank[secondRoot]) {
            this.parent[firstRoot] = secondRoot;
        }
        else {
            this.parent[secondRoot] = firstRoot;
            if (this.rank[firstRoot] === this.rank[secondRoot]) {
                this.rank[firstRoot] = this.rank[firstRoot] + 1;
            }
        }
    }
    count() {
        const roots = new Set();
        for (let index = 0; index < this.parent.length; index += 1) {
            roots.add(this.find(index));
        }
        return roots.size;
    }
    find(value) {
        let root = value;
        while (this.parent[root] !== root)
            root = this.parent[root];
        while (this.parent[value] !== value) {
            const parent = this.parent[value];
            this.parent[value] = root;
            value = parent;
        }
        return root;
    }
}
