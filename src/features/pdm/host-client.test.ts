import { geometryProvenanceSchema } from "@voxelspy/contracts/geometry";
import type { HostedArtifact } from "@voxelspy/contracts/hosted";
import { describe, expect, it } from "vitest";
import {
	type ActiveTool,
	acceptedArtifact,
	copiedLoad,
	digestBytes,
	fetchVerifiedBytes,
	readyMessage,
	trustedMessage,
} from "./host-client";

const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] as const;
const active: ActiveTool = {
	requestId: "request-1",
	tool: "inspect",
	sources: [
		{
			revisionId: "revision-1",
			digest: "a".repeat(64),
			name: "part.stl",
			bytes: new Uint8Array([1, 2, 3]).buffer,
			provenance: geometryProvenanceSchema.parse({
				formatId: "stl",
				importerId: "test.stl",
				importerVersion: "1",
				sourceName: "part.stl",
				sourceDigest: { algorithm: "sha256", value: "a".repeat(64) },
				detectedSourceUnit: "unknown",
				detectedSourceAxis: "unknown",
				sourceUnit: "millimetre",
				sourceAxis: "right-handed-z-up",
				sourceResolution: { unit: "declared", axis: "declared" },
				appliedSourceToModel: [...identity],
				notes: [],
			}),
		},
	],
};
const artifact: HostedArtifact = {
	type: "voxelspy:artifact",
	version: 1,
	requestId: active.requestId,
	artifactId: "artifact-1",
	tool: "inspect",
	kind: "evidence-json",
	name: "evidence.json",
	mime: "application/json",
	bytes: new Uint8Array([123, 125]).buffer,
	revisionIds: ["revision-1"],
};

describe("same-origin project tool boundary", () => {
	it("requires the exact child window and origin, including ready messages", () => {
		const child = {} as Window;
		expect(
			trustedMessage(
				{ source: child, origin: "https://example.test" },
				child,
				"https://example.test",
			),
		).toBe(true);
		expect(
			trustedMessage(
				{ source: child, origin: "https://other.test" },
				child,
				"https://example.test",
			),
		).toBe(false);
		expect(
			trustedMessage(
				{ source: {} as Window, origin: "https://example.test" },
				child,
				"https://example.test",
			),
		).toBe(false);
		expect(
			trustedMessage(
				{ source: null, origin: "https://example.test" },
				null,
				"https://example.test",
			),
		).toBe(false);
		expect(readyMessage({ type: "voxelspy:ready", version: 1 })).toBe(true);
		expect(readyMessage({ type: "voxelspy:ready", version: 2 })).toBe(false);
	});
	it("rejects stale, wrong-tool, wrong-revision, path and kind/media messages", () => {
		expect(acceptedArtifact(artifact, active)).not.toBeNull();
		for (const invalid of [
			{ ...artifact, requestId: "old-request" },
			{ ...artifact, tool: "printability" },
			{ ...artifact, revisionIds: ["different-revision"] },
			{ ...artifact, revisionIds: ["revision-1", "revision-1"] },
			{ ...artifact, name: "../evidence.json" },
			{ ...artifact, mime: "text/html" },
			{ ...artifact, kind: "comparison-session", mime: "application/zip" },
			{
				...artifact,
				metadata: {
					export: {
						format: "obj",
						targetUnit: "inch",
						targetAxis: "right-handed-z-up",
					},
				},
			},
		])
			expect(acceptedArtifact(invalid, active)).toBeNull();
	});
	it("transfers only copied source/session buffers and retains the originals", () => {
		const session = new Uint8Array([5, 6]).buffer;
		const payload = copiedLoad({ ...active, session });
		structuredClone(payload, {
			transfer: [
				...payload.sources.map((source) => source.bytes),
				payload.session as ArrayBuffer,
			],
		});
		expect(payload.sources[0]?.bytes.byteLength).toBe(0);
		expect(active.sources[0]?.bytes.byteLength).toBe(3);
		expect(session.byteLength).toBe(2);
	});
});

describe("authorized immutable tool downloads", () => {
	it("accepts only exact-size digest-matching bytes", async () => {
		const bytes = new Uint8Array([1, 2, 3]).buffer;
		const digest = await digestBytes(bytes);
		const request = async () => new Response(bytes.slice(0));
		expect(
			await fetchVerifiedBytes(
				"/source",
				{ sizeBytes: 3, digest },
				32,
				new AbortController().signal,
				request,
			),
		).toEqual(bytes);
		await expect(
			fetchVerifiedBytes(
				"/source",
				{ sizeBytes: 3, digest: "b".repeat(64) },
				32,
				new AbortController().signal,
				request,
			),
		).rejects.toThrow(/digest/);
		await expect(
			fetchVerifiedBytes(
				"/source",
				{ sizeBytes: 4, digest },
				32,
				new AbortController().signal,
				request,
			),
		).rejects.toThrow(/truncated/);
	});
	it("cancels oversized streams before retaining excess and refuses denied access", async () => {
		let cancelled = false;
		const request = async () =>
			new Response(
				new ReadableStream({
					start(controller) {
						controller.enqueue(new Uint8Array(4));
					},
					cancel() {
						cancelled = true;
					},
				}),
			);
		await expect(
			fetchVerifiedBytes(
				"/source",
				{ sizeBytes: 3, digest: "a".repeat(64) },
				32,
				new AbortController().signal,
				request,
			),
		).rejects.toThrow(/exceed/);
		expect(cancelled).toBe(true);
		await expect(
			fetchVerifiedBytes(
				"/source",
				{ sizeBytes: 3, digest: "a".repeat(64) },
				32,
				new AbortController().signal,
				async () => new Response(null, { status: 403 }),
			),
		).rejects.toThrow(/current account/);
	});
});
