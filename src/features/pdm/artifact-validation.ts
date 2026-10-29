import { createHash } from "node:crypto";
import {
	type ContractWarning,
	type GeometryProvenance,
	importRequestSchema,
} from "@voxelspy/contracts";
import { hostedEvidenceSchema } from "@voxelspy/contracts/hosted";
import { importModel } from "@voxelspy/importers";
import { openSessionArchive } from "@voxelspy/session-archive";
import {
	ARTIFACT_FILE_LIMITS,
	type ArtifactInput,
	canonicalJson,
} from "./contracts";

export interface ArtifactSource {
	id: string;
	sourceName: string;
	digest: string;
	sizeBytes: number;
	provenance: GeometryProvenance;
	warnings?: readonly ContractWarning[];
}
export const ARTIFACT_LIMITATIONS = [
	"Client-submitted tool output; computation and attachment content are unverified. Exact source record bindings and retained byte digests were checked by the service.",
	"HTML is an untrusted attachment. Converted models are derived artifacts, not source revisions. Source interpretation and deliberately recorded analysis placements remain distinct.",
] as const;
export const SESSION_LIMITS = {
	maxArchiveBytes: 192 * 1024 * 1024,
	maxEntries: 4,
	maxEntryBytes: 64 * 1024 * 1024,
	maxTotalExpandedBytes: 192 * 1024 * 1024,
	maxCompressionRatio: 1.5,
	maxManifestBytes: 1024 * 1024,
	maxReportBytes: 64 * 1024 * 1024,
};
function sourceMatches(
	binding: { name: string; digest: string; provenance: GeometryProvenance },
	revision: ArtifactSource,
): boolean {
	return (
		binding.name === revision.sourceName &&
		binding.digest === revision.digest &&
		binding.provenance.sourceDigest?.value === revision.digest &&
		canonicalJson(binding.provenance) === canonicalJson(revision.provenance)
	);
}
export function artifactMime(input: ArtifactInput): string {
	if (input.kind === "comparison-session") return "application/zip";
	if (input.kind === "report-html") return "text/html";
	if (input.kind === "evidence-json") return "application/json";
	if (!input.metadata) throw new Error("Explicit export metadata is required.");
	return (
		{
			gltf: "model/gltf+json",
			glb: "model/gltf-binary",
			"3mf": "model/3mf",
			obj: "text/plain",
			"stl-binary": "model/stl",
			"stl-ascii": "model/stl",
		} as const
	)[input.metadata.export.format];
}
/** Validates source bindings, never the truth of client geometry computation. */
export async function validateArtifactBytes(
	input: ArtifactInput,
	bytes: Uint8Array<ArrayBuffer>,
	sources: readonly ArtifactSource[],
): Promise<Record<string, unknown>> {
	if (!bytes.byteLength || bytes.byteLength > ARTIFACT_FILE_LIMITS[input.kind])
		throw new Error("Artifact exceeds its byte allowance.");
	if (createHash("sha256").update(bytes).digest("hex") !== input.expectedDigest)
		throw new Error("Artifact digest does not match its bytes.");
	if (
		sources.length !== input.revisionIds.length ||
		sources.some((source, index) => source.id !== input.revisionIds[index])
	)
		throw new Error("Artifact source revision order differs.");
	if (input.kind === "evidence-json") {
		const value = hostedEvidenceSchema.parse(
			JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)),
		);
		if (
			value.tool !== input.tool ||
			value.sources.length !== sources.length ||
			value.sources.some(
				(binding, index) => !sourceMatches(binding, sources[index]),
			)
		)
			throw new Error(
				"Evidence sources do not match their exact immutable revisions.",
			);
	}
	if (input.kind === "comparison-session") {
		const opened = await openSessionArchive({
			contractVersion: 1,
			bytes,
			limits: SESSION_LIMITS,
		});
		const report = opened.exchange.bundle.report;
		for (const [index, role] of (
			["baseline", "candidate"] as const
		).entries()) {
			const model = report.models.find((model) => model.role === role);
			const source = sources[index];
			if (
				!model ||
				!source ||
				!sourceMatches(
					{
						name: model.sourceName,
						digest: model.sourceDigest.value,
						provenance: model.normalizationProvenance,
					},
					source,
				)
			)
				throw new Error(
					"Session report source bindings differ from exact project revisions.",
				);
			const original = opened.resources.get(model.sourcePath);
			if (
				!original ||
				original.byteLength !== source.sizeBytes ||
				createHash("sha256").update(original).digest("hex") !== source.digest
			)
				throw new Error(
					"Session embedded source differs from the retained revision.",
				);
		}
		// reportSchema validates explicit proper-rigid comparison placements. They do
		// not overwrite immutable source interpretation and may deliberately differ.
	}
	if (input.kind === "converted-model") {
		if (!input.metadata)
			throw new Error("Explicit export metadata is required.");
		const output = input.metadata.export;
		if (
			((output.format === "gltf" || output.format === "glb") &&
				(output.targetUnit !== "metre" ||
					output.targetAxis !== "right-handed-y-up")) ||
			(output.format === "3mf" && output.targetAxis !== "right-handed-z-up")
		)
			throw new Error("Converted output frame contradicts its format.");
		const imported = await importModel(
			importRequestSchema.parse({
				contractVersion: 1,
				targetModelId: "artifact.converted",
				sourceName: input.name,
				format: output.format.startsWith("stl-") ? "stl" : output.format,
				bytes,
				options: {
					declaredUnit: output.targetUnit,
					declaredAxis: output.targetAxis,
					limits: {
						inputBytes: ARTIFACT_FILE_LIMITS["converted-model"],
						triangleCount: 500000,
					},
				},
			}),
		);
		if (!imported.ok)
			throw new Error("Converted attachment is not a supported bounded model.");
	}
	return {
		...input.metadata,
		...(/^[a-f0-9]{40}$/u.test(process.env.PDM_TOOLKIT_COMMIT ?? "")
			? {
					toolkitCommit: process.env.PDM_TOOLKIT_COMMIT,
					toolkitCommitMeaning:
						"Server-delivered toolkit build; client computation and attachment content remain unverified.",
				}
			: {}),
		sourceBindings: sources.map((source) => ({
			revisionId: source.id,
			name: source.sourceName,
			digest: source.digest,
			provenance: source.provenance,
			warningCount: source.warnings?.length ?? 0,
			warningsDigest: createHash("sha256")
				.update(canonicalJson(source.warnings ?? []))
				.digest("hex"),
		})),
		limitations: [...ARTIFACT_LIMITATIONS],
		...(input.kind === "converted-model"
			? { derived: true, sourceRevisionCreated: false }
			: {}),
	};
}
