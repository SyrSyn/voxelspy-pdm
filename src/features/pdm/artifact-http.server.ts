import { createHash, randomUUID } from "node:crypto";
import { and, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "#/db";
import { getStorage } from "#/integrations/storage/storage.server";
import { artifactMime, validateArtifactBytes } from "./artifact-validation";
import { readBoundedStream } from "./bounded-stream";
import {
	ARTIFACT_FILE_LIMITS,
	ARTIFACT_RETENTION,
	ARTIFACT_TRUST,
	artifactCommentInput,
	artifactInputSchema,
	canonicalJson,
	projectRetentionLimits,
} from "./contracts";
import {
	artifactComments,
	artifacts,
	type projects,
	revisions,
} from "./schema";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
interface Context {
	project(
		tx: Tx,
		userId: string,
		id: string,
		action: string,
	): Promise<typeof projects.$inferSelect>;
	audit(
		tx: Tx,
		userId: string,
		workspaceId: string,
		action: string,
		id: string,
	): Promise<void>;
	body(request: Request, limit: number): Promise<Uint8Array<ArrayBuffer>>;
	fail(status: number, message: string): never;
	json(value: unknown, status?: number): Response;
	reconcileFailedUpload(projectId: string, key: string): Promise<void>;
}
const digestOf = (bytes: Uint8Array) =>
	createHash("sha256").update(bytes).digest("hex");
export function publicArtifact(row: typeof artifacts.$inferSelect) {
	const { objectKey: _objectKey, ...view } = row;
	return view;
}
/** Caller has authenticated the request and checked its same-origin mutation boundary. */
export async function handleArtifactRoute(
	request: Request,
	userId: string,
	path: string,
	url: URL,
	ctx: Context,
): Promise<Response | undefined> {
	if (request.method === "POST" && path === "/artifacts") {
		const projectId = z.uuid().parse(url.searchParams.get("projectId"));
		const rawMetadata = request.headers.get("x-artifact-metadata");
		if (rawMetadata && rawMetadata.length > 12 * 1024)
			ctx.fail(400, "Artifact metadata is too large.");
		const metadataText = rawMetadata
			? decodeURIComponent(rawMetadata)
			: undefined;
		if (metadataText && Buffer.byteLength(metadataText) > 4096)
			ctx.fail(400, "Artifact metadata is too large.");
		const input = artifactInputSchema.parse({
			requestKey: request.headers.get("x-request-key"),
			expectedDigest: request.headers.get("x-expected-digest"),
			name: decodeURIComponent(request.headers.get("x-artifact-name") ?? ""),
			kind: request.headers.get("x-artifact-kind"),
			tool: request.headers.get("x-artifact-tool"),
			revisionIds: JSON.parse(request.headers.get("x-revision-ids") ?? "null"),
			...(metadataText === undefined
				? {}
				: { metadata: JSON.parse(metadataText) }),
		});
		const declared = request.headers.get("content-length");
		if (
			declared !== null &&
			(!/^\d+$/u.test(declared) ||
				!Number.isSafeInteger(Number(declared)) ||
				Number(declared) > ARTIFACT_FILE_LIMITS[input.kind])
		)
			ctx.fail(413, "Artifact exceeds its byte allowance.");
		const retention = projectRetentionLimits(process.env);
		const maxBytes = Math.min(ARTIFACT_RETENTION.bytes, retention.bytes);
		const check = async (tx: Tx, actualBytes?: number) => {
			const p = await ctx.project(tx, userId, projectId, "artifact.write");
			if (p.archivedAt)
				ctx.fail(409, "Restore the project before attaching tool artifacts.");
			const sources = await tx
				.select()
				.from(revisions)
				.where(
					and(
						eq(revisions.projectId, projectId),
						inArray(revisions.id, input.revisionIds),
					),
				);
			if (sources.length !== input.revisionIds.length)
				ctx.fail(
					404,
					"Exact artifact revisions were not found in this project.",
				);
			const ordered = input.revisionIds.map((id) => {
				const source = sources.find((source) => source.id === id);
				if (!source) return ctx.fail(404, "Artifact revision missing.");
				return source;
			});
			const previous = (
				await tx
					.select()
					.from(artifacts)
					.where(
						and(
							eq(artifacts.projectId, projectId),
							eq(artifacts.requestKey, input.requestKey),
						),
					)
					.limit(1)
			)[0];
			if (previous) {
				const oldMetadata =
					previous.metadata.export === undefined
						? {}
						: { export: previous.metadata.export };
				if (
					previous.digest !== input.expectedDigest ||
					previous.name !== input.name ||
					previous.kind !== input.kind ||
					previous.tool !== input.tool ||
					canonicalJson(previous.revisionIds) !==
						canonicalJson(input.revisionIds) ||
					canonicalJson(oldMetadata) !== canonicalJson(input.metadata ?? {})
				)
					ctx.fail(
						409,
						"This artifact request key identifies different bytes, sources or interpretation.",
					);
				return { p, sources: ordered, previous, remaining: previous.sizeBytes };
			}
			const [usage] = await tx
				.select({
					count: sql<number>`count(*)::int`,
					bytes: sql<number>`coalesce(sum(${artifacts.sizeBytes}),0)::bigint`,
				})
				.from(artifacts)
				.where(eq(artifacts.projectId, projectId));
			const remaining = maxBytes - Number(usage?.bytes ?? maxBytes);
			if (
				!usage ||
				usage.count >=
					Math.min(ARTIFACT_RETENTION.count, retention.revisionCount) ||
				remaining <= 0 ||
				(actualBytes ?? Number(declared ?? 0)) > remaining
			)
				ctx.fail(
					409,
					"This project has reached its retained artifact allowance.",
				);
			return { p, sources: ordered, previous: undefined, remaining };
		};
		const initial = await db.transaction((tx) => check(tx)); // Authority/quota before body allocation.
		const bytes = await ctx.body(
			request,
			Math.min(ARTIFACT_FILE_LIMITS[input.kind], initial.remaining),
		);
		if (!bytes.byteLength || digestOf(bytes) !== input.expectedDigest)
			ctx.fail(409, "Artifact bytes do not match the expected digest.");
		if (initial.previous) return ctx.json(publicArtifact(initial.previous));
		// Reauthorize after body read, before expensive archive validation.
		const validation = await db.transaction((tx) =>
			check(tx, bytes.byteLength),
		);
		if (validation.previous)
			return ctx.json(publicArtifact(validation.previous));
		let metadata: Record<string, unknown>;
		try {
			metadata = await validateArtifactBytes(input, bytes, validation.sources);
		} catch {
			return ctx.fail(
				422,
				"Artifact validation or exact source binding failed.",
			);
		}
		let writtenKey: string | undefined;
		try {
			const result = await db.transaction(async (tx) => {
				const checked = await check(tx, bytes.byteLength); // Lock held through storage+commit.
				if (checked.previous) return { row: checked.previous, created: false };
				writtenKey = getStorage().createKey("artifacts");
				await getStorage().putObject(writtenKey, bytes, {
					contentType: artifactMime(input),
					contentLength: bytes.byteLength,
					signal: AbortSignal.timeout(5000),
				});
				const created = (
					await tx
						.insert(artifacts)
						.values({
							id: randomUUID(),
							projectId,
							requestKey: input.requestKey,
							revisionIds: input.revisionIds,
							kind: input.kind,
							tool: input.tool,
							schemaVersion: 1,
							name: input.name,
							mime: artifactMime(input),
							sizeBytes: bytes.byteLength,
							digest: input.expectedDigest,
							metadata,
							trust: ARTIFACT_TRUST,
							objectKey: writtenKey,
							createdBy: userId,
						})
						.returning()
				)[0];
				if (!created) throw new Error("No artifact created");
				await ctx.audit(
					tx,
					userId,
					checked.p.workspaceId,
					"pdm.artifact.create",
					created.id,
				);
				return { row: created, created: true };
			});
			return ctx.json(publicArtifact(result.row), result.created ? 201 : 200);
		} catch (error) {
			if (writtenKey) await ctx.reconcileFailedUpload(projectId, writtenKey);
			throw error;
		}
	}
	const download = path.match(/^\/artifacts\/([0-9a-f-]+)\/download$/u);
	if (request.method === "GET" && download) {
		const row = await db.transaction(async (tx) => {
			const row = (
				await tx
					.select()
					.from(artifacts)
					.where(eq(artifacts.id, z.uuid().parse(download[1])))
					.limit(1)
			)[0];
			if (!row) return ctx.fail(404, "Artifact not found.");
			await ctx.project(tx, userId, row.projectId, "artifact.read");
			return row;
		});
		const signal = AbortSignal.any([request.signal, AbortSignal.timeout(5000)]);
		const object = await getStorage().getObject(row.objectKey, { signal });
		if (!object.body) return ctx.fail(503, "Artifact bytes are unavailable.");
		const stream = object.body.transformToWebStream();
		if (
			object.contentLength !== undefined &&
			object.contentLength !== row.sizeBytes
		) {
			await stream.cancel();
			return ctx.fail(503, "Stored artifact integrity check failed.");
		}
		const bytes = await readBoundedStream(
			stream,
			Math.min(row.sizeBytes, 201326592),
		);
		if (bytes.byteLength !== row.sizeBytes || digestOf(bytes) !== row.digest)
			ctx.fail(503, "Stored artifact integrity check failed.");
		// Storage can outlive membership: authorize again after the bounded network read.
		await db.transaction((tx) =>
			ctx.project(tx, userId, row.projectId, "artifact.read"),
		);
		return new Response(new Uint8Array(bytes), {
			headers: {
				"content-type": "application/octet-stream",
				"content-disposition": `attachment; filename="artifact.bin"; filename*=UTF-8''${encodeURIComponent(row.name)}`,
				"cache-control": "private, no-store",
				vary: "Cookie",
				"x-content-type-options": "nosniff",
				"content-security-policy": "sandbox; default-src 'none'",
			},
		});
	}
	if (request.method === "POST" && path === "/artifact-comments") {
		const value = artifactCommentInput.parse(
			JSON.parse(
				new TextDecoder("utf-8", { fatal: true }).decode(
					await ctx.body(request, 16 * 1024),
				),
			),
		);
		return ctx.json(
			await db.transaction(async (tx) => {
				const artifact = (
					await tx
						.select()
						.from(artifacts)
						.where(eq(artifacts.id, value.artifactId))
						.limit(1)
				)[0];
				if (!artifact) return ctx.fail(404, "Artifact not found.");
				const p = await ctx.project(
					tx,
					userId,
					artifact.projectId,
					"artifact.write",
				);
				if (p.archivedAt)
					ctx.fail(409, "Restore the project before commenting.");
				const [usage] = await tx
					.select({
						count: sql<number>`count(*)::int`,
						bytes: sql<number>`coalesce(sum(octet_length(${artifactComments.text})),0)::bigint`,
					})
					.from(artifactComments)
					.innerJoin(artifacts, eq(artifacts.id, artifactComments.artifactId))
					.where(eq(artifacts.projectId, p.id));
				if (
					!usage ||
					usage.count >= ARTIFACT_RETENTION.commentCount ||
					Number(usage.bytes) + Buffer.byteLength(value.text) >
						ARTIFACT_RETENTION.commentBytes
				)
					ctx.fail(
						409,
						"This project has reached its artifact comment allowance.",
					);
				const row = (
					await tx
						.insert(artifactComments)
						.values({ id: randomUUID(), ...value, createdBy: userId })
						.returning()
				)[0];
				if (!row) throw new Error("No artifact comment created");
				await ctx.audit(
					tx,
					userId,
					p.workspaceId,
					"pdm.artifact.comment",
					row.id,
				);
				return row;
			}),
			201,
		);
	}
	return undefined;
}
