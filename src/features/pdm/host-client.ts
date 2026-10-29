import {
	HOSTED_LIMITS,
	type HostedArtifact,
	type HostedLoad,
	type HostedTool,
	hostedArtifactSchema,
	hostedLoadSchema,
	hostedReadySchema,
} from "@voxelspy/contracts/hosted";
import type { RevisionView } from "./contracts";

export const TOOL_OPTIONS: { id: HostedTool; label: string; sources: 1 | 2 }[] =
	[
		{ id: "compare", label: "Compare", sources: 2 },
		{ id: "inspect", label: "Inspect", sources: 1 },
		{ id: "mesh-health", label: "Mesh Health", sources: 1 },
		{ id: "measure-section", label: "Measure & Section", sources: 1 },
		{ id: "clearance-fit", label: "Clearance & Fit", sources: 2 },
		{ id: "printability", label: "Printability", sources: 1 },
		{ id: "file-forensics", label: "File Forensics", sources: 1 },
		{ id: "convert", label: "Convert", sources: 1 },
	];

export interface ActiveTool {
	requestId: string;
	tool: HostedTool;
	sources: HostedLoad["sources"];
	session?: ArrayBuffer;
}

export class ToolAuthorityError extends Error {}

export async function digestBytes(bytes: ArrayBuffer): Promise<string> {
	const digest = await crypto.subtle.digest("SHA-256", bytes);
	return Array.from(new Uint8Array(digest), (byte) =>
		byte.toString(16).padStart(2, "0"),
	).join("");
}

// Check bounds while streaming, before retaining any oversized provider response.
export async function fetchVerifiedBytes(
	url: string,
	expected: { sizeBytes: number; digest: string },
	maximum: number,
	signal: AbortSignal,
	request: (
		input: RequestInfo | URL,
		init?: RequestInit,
	) => Promise<Response> = fetch,
): Promise<ArrayBuffer> {
	if (
		!Number.isSafeInteger(expected.sizeBytes) ||
		expected.sizeBytes < 1 ||
		expected.sizeBytes > maximum ||
		!/^[a-f0-9]{64}$/u.test(expected.digest)
	)
		throw new Error("The selected record exceeds the tool download limits.");
	const response = await request(url, { cache: "no-store", signal });
	if (!response.ok) {
		await response.body?.cancel();
		throw new ToolAuthorityError(
			"The selected record is unavailable to your current account. Refresh the workspace before trying again.",
		);
	}
	const declared = response.headers.get("content-length");
	if (declared !== null && Number(declared) !== expected.sizeBytes) {
		await response.body?.cancel();
		throw new Error("The downloaded size differs from the immutable record.");
	}
	if (!response.body) throw new Error("The selected download has no body.");
	const reader = response.body.getReader();
	const chunks: Uint8Array[] = [];
	let length = 0;
	try {
		while (true) {
			signal.throwIfAborted();
			const chunk = await reader.read();
			if (chunk.done) break;
			length += chunk.value.byteLength;
			if (length > expected.sizeBytes) {
				await reader.cancel();
				throw new Error("The downloaded bytes exceed the immutable size.");
			}
			chunks.push(chunk.value);
		}
	} finally {
		reader.releaseLock();
	}
	if (length !== expected.sizeBytes)
		throw new Error("The selected download was truncated.");
	const bytes = new Uint8Array(length);
	let offset = 0;
	for (const chunk of chunks) {
		bytes.set(chunk, offset);
		offset += chunk.byteLength;
	}
	if ((await digestBytes(bytes.buffer)) !== expected.digest)
		throw new Error("The downloaded digest differs from the immutable record.");
	signal.throwIfAborted();
	return bytes.buffer;
}

export async function loadRevision(
	revision: RevisionView,
	signal: AbortSignal,
): Promise<HostedLoad["sources"][number]> {
	if (
		revision.provenance.sourceName !== revision.sourceName ||
		revision.provenance.sourceDigest?.value !== revision.digest
	)
		throw new Error("The revision source interpretation is inconsistent.");
	const bytes = await fetchVerifiedBytes(
		`/api/pdm/revisions/${encodeURIComponent(revision.id)}/download`,
		revision,
		HOSTED_LIMITS.sourceBytes,
		signal,
	);
	return {
		revisionId: revision.id,
		digest: revision.digest,
		name: revision.sourceName,
		bytes,
		provenance: revision.provenance,
	};
}

export function copiedLoad(active: ActiveTool): HostedLoad {
	return hostedLoadSchema.parse({
		type: "voxelspy:load",
		version: 1,
		requestId: active.requestId,
		sources: active.sources.map((source) => ({
			...source,
			bytes: source.bytes.slice(0),
		})),
		...(active.session ? { session: active.session.slice(0) } : {}),
	});
}

export function trustedMessage(
	event: Pick<MessageEvent, "origin" | "source">,
	child: Window | null,
	origin: string,
): boolean {
	return child !== null && event.source === child && event.origin === origin;
}

export function readyMessage(value: unknown): boolean {
	return hostedReadySchema.safeParse(value).success;
}

export function acceptedArtifact(
	value: unknown,
	active: ActiveTool,
): HostedArtifact | null {
	const result = hostedArtifactSchema.safeParse(value);
	if (!result.success) return null;
	const artifact = result.data;
	if (
		artifact.requestId !== active.requestId ||
		artifact.tool !== active.tool ||
		artifact.revisionIds.length !== active.sources.length ||
		artifact.revisionIds.some(
			(id, index) => id !== active.sources[index]?.revisionId,
		)
	)
		return null;
	return artifact;
}

export function downloadLocal(
	artifact: Pick<HostedArtifact, "bytes" | "mime" | "name">,
) {
	const url = URL.createObjectURL(
		new Blob([artifact.bytes.slice(0)], { type: artifact.mime }),
	);
	const link = document.createElement("a");
	link.href = url;
	link.download = artifact.name;
	document.body.append(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}
