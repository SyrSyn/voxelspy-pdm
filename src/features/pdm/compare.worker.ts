/// <reference lib="webworker" />
import { analyzeModelPair, SURFACE_DISTANCE_METHOD } from "@voxelspy/analysis";
import {
	analysisRequestSchema,
	type GeometryProvenance,
	IDENTITY_MAT4,
	importRequestSchema,
} from "@voxelspy/contracts";
import { importModel } from "@voxelspy/importers";
import {
	modelFormat,
	REVIEW_LIMITATIONS,
	type ReviewEvidence,
	reimportFrame,
	reviewEvidenceSchema,
} from "./contracts";

interface Source {
	revisionId: string;
	digest: string;
	sourceName: string;
	bytes: Uint8Array;
	provenance: GeometryProvenance;
}
const scope = self as DedicatedWorkerGlobalScope;
scope.onmessage = async (
	event: MessageEvent<{
		baseline: Source;
		candidate: Source;
		tolerance: number;
	}>,
) => {
	try {
		const importSource = async (source: Source) => {
			const result = await importModel(
				importRequestSchema.parse({
					contractVersion: 1,
					targetModelId: `revision.${source.revisionId}`,
					sourceName: source.sourceName,
					format: modelFormat(source.sourceName),
					bytes: source.bytes,
					options: {
						...reimportFrame(source.provenance),
						limits: { inputBytes: 32 * 1024 * 1024, triangleCount: 500000 },
					},
				}),
			);
			if (!result.ok) throw new Error(result.message);
			if (result.model.provenance.sourceDigest?.value !== source.digest)
				throw new Error(
					"Downloaded revision digest does not match the selected immutable revision.",
				);
			return result.model;
		};
		scope.postMessage({
			status: "progress",
			message: "Importing the two exact revisions locally…",
		});
		const baseline = await importSource(event.data.baseline);
		const candidate = await importSource(event.data.candidate);
		scope.postMessage({
			status: "progress",
			message: "Comparing surfaces locally…",
		});
		const request = analysisRequestSchema.parse({
			contractVersion: 1,
			requestId: "pdm.local-comparison",
			baseline: { modelId: baseline.id, modelToComparison: IDENTITY_MAT4 },
			candidate: { modelId: candidate.id, modelToComparison: IDENTITY_MAT4 },
			method: {
				...SURFACE_DISTANCE_METHOD,
				parameters: { ...SURFACE_DISTANCE_METHOD.parameters, maxRegions: 24 },
			},
			tolerance: { distanceMillimetres: event.data.tolerance },
			executionBudget: {
				maxWorkUnits: 80000000,
				maxMemoryBytes: 256 * 1024 * 1024,
			},
		});
		const analysis = analyzeModelPair({ baseline, candidate, request });
		const evidence: ReviewEvidence = reviewEvidenceSchema.parse({
			schemaVersion: 1,
			kind: "revision-comparison",
			baseline: {
				revisionId: event.data.baseline.revisionId,
				digest: event.data.baseline.digest,
				sourceName: event.data.baseline.sourceName,
				provenance: baseline.provenance,
				warnings: baseline.warnings,
			},
			candidate: {
				revisionId: event.data.candidate.revisionId,
				digest: event.data.candidate.digest,
				sourceName: event.data.candidate.sourceName,
				provenance: candidate.provenance,
				warnings: candidate.warnings,
			},
			analysis,
			limitations: [...REVIEW_LIMITATIONS],
		});
		scope.postMessage({ status: "ready", evidence });
	} catch (error) {
		scope.postMessage({
			status: "error",
			message:
				error instanceof Error
					? error.message
					: "Local comparison failed safely.",
		});
	}
};
