import { createHash } from "node:crypto";
import {
	IDENTITY_MAT4,
	importRequestSchema,
	reportSchema,
} from "@voxelspy/contracts";
import { exportModel, importModel } from "@voxelspy/importers";
import { createSessionArchive } from "@voxelspy/session-archive";
import { describe, expect, it } from "vitest";
import {
	type ArtifactSource,
	SESSION_LIMITS,
	validateArtifactBytes,
} from "./artifact-validation";
import { ARTIFACT_TRUST, artifactInputSchema } from "./contracts";

const hash = (bytes: Uint8Array) =>
	createHash("sha256").update(bytes).digest("hex");
const id = "00000000-0000-4000-8000-000000000001";
const id2 = "00000000-0000-4000-8000-000000000002";
const bytes = new TextEncoder().encode(
	"solid original\nfacet normal 0 0 1\nouter loop\nvertex 0 0 0\nvertex 1 0 0\nvertex 0 1 0\nendloop\nendfacet\nendsolid original\n",
);
async function source(sourceName = "original.stl") {
	const imported = await importModel(
		importRequestSchema.parse({
			contractVersion: 1,
			targetModelId: "model.original",
			sourceName,
			format: "stl",
			bytes,
			options: {
				declaredUnit: "millimetre",
				declaredAxis: "right-handed-z-up",
				limits: { inputBytes: 33554432, triangleCount: 500000 },
			},
		}),
	);
	if (!imported.ok) throw Error(imported.message);
	return {
		model: imported.model,
		revision: {
			id,
			sourceName,
			digest: hash(bytes),
			sizeBytes: bytes.byteLength,
			provenance: imported.model.provenance,
		} satisfies ArtifactSource,
	};
}
function input(body: Uint8Array, options: Record<string, unknown> = {}) {
	return artifactInputSchema.parse({
		requestKey: id2,
		expectedDigest: hash(body),
		name: "evidence.json",
		kind: "evidence-json",
		tool: "inspect",
		revisionIds: [id],
		...options,
	});
}
describe("source-bound immutable tool artifacts", () => {
	it("binds hosted evidence to exact source bytes, name and interpretation without certifying computation", async () => {
		const { revision } = await source();
		const payload = {
			schemaVersion: 1,
			kind: "tool-evidence",
			tool: "inspect",
			sources: [
				{
					name: revision.sourceName,
					digest: revision.digest,
					provenance: revision.provenance,
				},
			],
			evidence: { measurement: 42 },
		};
		const encoded = new TextEncoder().encode(JSON.stringify(payload));
		const metadata = await validateArtifactBytes(input(encoded), encoded, [
			revision,
		]);
		expect(metadata.sourceBindings).toMatchObject([
			{ revisionId: id, digest: revision.digest },
		]);
		expect(ARTIFACT_TRUST.computationVerified).toBe(false);
		for (const change of [
			{ name: "other.stl" },
			{ digest: "a".repeat(64) },
			{
				provenance: {
					...revision.provenance,
					notes: ["different interpretation"],
				},
			},
		]) {
			const altered = new TextEncoder().encode(
				JSON.stringify({
					...payload,
					sources: [{ ...payload.sources[0], ...change }],
				}),
			);
			await expect(
				validateArtifactBytes(input(altered), altered, [revision]),
			).rejects.toThrow();
		}
		await expect(
			validateArtifactBytes(input(encoded), encoded, [
				{ ...revision, id: id2 },
			]),
		).rejects.toThrow();
		const tampered = encoded.slice();
		tampered[0] = 0;
		await expect(
			validateArtifactBytes(input(encoded), tampered, [revision]),
		).rejects.toThrow();
	});
	it("rejects source count, tool and export metadata contradictions", () => {
		for (const options of [
			{ tool: "compare" },
			{ revisionIds: [id, id] },
			{
				metadata: {
					export: {
						format: "obj",
						targetUnit: "millimetre",
						targetAxis: "right-handed-z-up",
					},
				},
			},
			{ kind: "comparison-session" },
			{ kind: "converted-model", tool: "convert" },
		])
			expect(() => input(bytes, options)).toThrow();
	});
	it("keeps HTML as an unverified attachment and derived models out of revision history", async () => {
		const { revision, model } = await source();
		const html = new TextEncoder().encode(
			"<script>throw Error('untrusted')</script>",
		);
		const metadata = await validateArtifactBytes(
			input(html, {
				kind: "report-html",
				tool: "compare",
				revisionIds: [id, id2],
			}),
			html,
			[revision, { ...revision, id: id2 }],
		);
		expect(metadata.limitations).toEqual(
			expect.arrayContaining([expect.stringContaining("unverified")]),
		);
		const exported = await exportModel(model, {
			targetFormat: "obj",
			targetUnit: "inch",
			targetAxis: "right-handed-y-up",
		});
		const converted = input(exported.bytes, {
			name: "converted.obj",
			kind: "converted-model",
			tool: "convert",
			metadata: {
				export: {
					format: "obj",
					targetUnit: "inch",
					targetAxis: "right-handed-y-up",
				},
			},
		});
		expect(
			await validateArtifactBytes(converted, exported.bytes.slice(), [
				revision,
			]),
		).toMatchObject({ derived: true, sourceRevisionCreated: false });
		await expect(
			validateArtifactBytes(
				{ ...converted, expectedDigest: hash(html) },
				html,
				[revision],
			),
		).rejects.toThrow();
	});
	it("verifies session source hashes and report interpretation while preserving explicit rigid placements", async () => {
		const a = (await source()).revision,
			b = { ...(await source("candidate.stl")).revision, id: id2 };
		const method = { id: "surface-distance", version: "1", parameters: {} },
			tolerance = { distanceMillimetres: 0.1 };
		const candidateTransform = [...IDENTITY_MAT4];
		candidateTransform[12] = 11;
		const baseline = {
				modelId: "model.baseline",
				modelToComparison: IDENTITY_MAT4,
			},
			candidate = {
				modelId: "model.candidate",
				modelToComparison: candidateTransform,
			};
		const report = reportSchema.parse({
			contractVersion: 1,
			id: "report.artifact",
			title: "Original fixture review",
			createdAt: "1970-01-01T00:00:00.000Z",
			generator: { id: "voxelspy", version: "1" },
			analysis: {
				request: {
					contractVersion: 1,
					requestId: "request.artifact",
					baseline,
					candidate,
					method,
					tolerance,
				},
				result: {
					contractVersion: 1,
					requestId: "request.artifact",
					baseline,
					candidate,
					warnings: [],
					outcome: {
						state: "indeterminate",
						code: "fixture.uncomputed",
						reasons: ["Fixture does not certify computation"],
						requestedMethod: method,
						requestedTolerance: tolerance,
						validation: [],
					},
				},
			},
			models: [a, b].map((revision, index) => ({
				modelId: index ? candidate.modelId : baseline.modelId,
				role: index ? "candidate" : "baseline",
				displayName: index ? "Candidate" : "Baseline",
				sourceName: revision.sourceName,
				sourceMediaType: "model/stl",
				sourcePath: index ? "models/candidate.stl" : "models/baseline.stl",
				sourceDigest: { algorithm: "sha256", value: revision.digest },
				normalizationProvenance: revision.provenance,
			})),
			markups: [],
			findings: [],
			savedViews: [
				{
					contractVersion: 1,
					id: "view.original",
					name: "Original",
					createdAt: "1970-01-01T00:00:00.000Z",
					frame: "comparison",
					camera: {
						position: [1, 2, 3],
						target: [0, 0, 0],
						up: [0, 0, 1],
						projection: { kind: "perspective", verticalFieldOfViewDegrees: 35 },
					},
					visibility: [
						{ modelId: baseline.modelId, visible: true },
						{ modelId: candidate.modelId, visible: true },
					],
					selectedFindingIds: [],
					selectedMarkupIds: [],
					selectedRegionIds: [],
					sectionPlanes: [],
					displayMode: "overlay",
				},
			],
			figures: [],
			review: {
				activeSavedViewId: "view.original",
				notes: "Explicit placement retained",
				status: "draft",
			},
		});
		const archive = await createSessionArchive({
			report,
			sourceModels: new Map([
				["models/baseline.stl", bytes],
				["models/candidate.stl", bytes],
			]),
			limits: SESSION_LIMITS,
		});
		const session = input(archive.bytes, {
			kind: "comparison-session",
			tool: "compare",
			revisionIds: [id, id2],
		});
		expect(
			await validateArtifactBytes(session, archive.bytes.slice(), [a, b]),
		).toHaveProperty("sourceBindings");
		await expect(
			validateArtifactBytes(session, archive.bytes.slice(), [
				a,
				{ ...b, provenance: { ...b.provenance, notes: ["changed"] } },
			]),
		).rejects.toThrow();
		await expect(
			validateArtifactBytes(session, archive.bytes.slice(), [
				a,
				{ ...b, digest: "a".repeat(64) },
			]),
		).rejects.toThrow();
		const corrupt = archive.bytes.slice();
		corrupt[50] ^= 1;
		await expect(
			validateArtifactBytes(
				{ ...session, expectedDigest: hash(corrupt) },
				corrupt,
				[a, b],
			),
		).rejects.toThrow();
	});
});
