import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { importRequestSchema } from "@voxelspy/contracts";
import { importModel } from "@voxelspy/importers";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "#/db";
import { user } from "#/db/schema";
import { env } from "#/env";
import {
	appendAuditEvent,
	createAuditActor,
	createAuditSubject,
} from "#/integrations/audit-log/audit.server";
import { auditEvents } from "#/integrations/audit-log/schema";
import {
	resolveTenantContext,
	setOrganizationTransactionBounds,
} from "#/integrations/organizations/organizations.server";
import { member, organization } from "#/integrations/organizations/schema";
import { storageConfig } from "#/integrations/storage/config.server";
import { getStorage } from "#/integrations/storage/storage.server";
import { auth } from "#/lib/auth";
import { handleArtifactRoute, publicArtifact } from "./artifact-http.server";
import { readBoundedStream } from "./bounded-stream";
import {
	ARTIFACT_RETENTION,
	archiveInput,
	canonicalJson,
	commentInput,
	MAX_MODEL_BYTES,
	MAX_REVIEW_BYTES,
	modelFormat,
	projectInput,
	projectRetentionLimits,
	REVIEW_LIMITATIONS,
	REVIEW_RETENTION,
	reviewEvidenceSchema,
	revisionSourceAxis,
	sourceNameSchema,
} from "./contracts";
import { pdmPolicy } from "./policy.server";
import {
	artifactComments,
	artifacts,
	comments,
	projects,
	reviews,
	revisions,
} from "./schema";
import { importStepIsolated } from "./step-import.server";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
class HttpFailure extends Error {
	constructor(
		readonly status: number,
		message: string,
	) {
		super(message);
	}
}
const fail = (status: number, message: string): never => {
	throw new HttpFailure(status, message);
};
const json = (value: unknown, status = 200) =>
	Response.json(value, {
		status,
		headers: {
			"cache-control": "private, no-store",
			vary: "Cookie",
			"x-content-type-options": "nosniff",
		},
	});
const digestOf = (bytes: Uint8Array | string) =>
	createHash("sha256").update(bytes).digest("hex");
async function body(request: Request, limit: number) {
	const declared = request.headers.get("content-length");
	if (declared && (!/^\d+$/u.test(declared) || Number(declared) > limit))
		fail(413, "The selected file exceeds the upload limit.");
	if (!request.body) return new Uint8Array();
	const reader = request.body.getReader();
	const chunks: Uint8Array[] = [];
	let total = 0;
	try {
		while (true) {
			const next = await reader.read();
			if (next.done) break;
			total += next.value.byteLength;
			if (total > limit) {
				await reader.cancel();
				fail(413, "The selected file exceeds the upload limit.");
			}
			chunks.push(next.value);
		}
	} finally {
		reader.releaseLock();
	}
	const bytes = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		bytes.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return bytes;
}
async function input(request: Request, limit = 16 * 1024) {
	return JSON.parse(
		new TextDecoder("utf-8", { fatal: true }).decode(
			await body(request, limit),
		),
	) as unknown;
}
async function authorize(
	tx: Tx,
	userId: string,
	workspaceId: string,
	action: string,
) {
	await setOrganizationTransactionBounds(tx);
	const tenant = await resolveTenantContext({ id: userId }, workspaceId, tx, {
		lock: true,
	});
	await pdmPolicy.requirePermissionInTransaction(
		tx,
		{ userId, scope: tenant.scope },
		action,
	);
	return tenant;
}
async function project(tx: Tx, userId: string, id: string, action: string) {
	await setOrganizationTransactionBounds(tx);
	const row = (
		await tx
			.select()
			.from(projects)
			.where(eq(projects.id, z.uuid().parse(id)))
			.limit(1)
			.for(
				action.endsWith(".write") || action === "project.archive"
					? "update"
					: "share",
			)
	)[0];
	if (!row) return fail(404, "Project not found.");
	await authorize(tx, userId, row.workspaceId, action);
	return row;
}
async function audit(
	tx: Tx,
	userId: string,
	workspaceId: string,
	action: string,
	subjectId: string,
) {
	await appendAuditEvent(tx, {
		actor: createAuditActor("user", userId),
		action,
		subject: createAuditSubject("workspace", workspaceId),
		outcome: "success",
		metadata: { recordId: subjectId },
	});
}
async function loadState(
	userId: string,
	search: URLSearchParams,
	identity: { id: string; name: string; email: string },
) {
	return db.transaction(async (tx) => {
		await setOrganizationTransactionBounds(tx);
		const workspaces = await tx
			.select({
				id: organization.id,
				name: organization.name,
				role: member.role,
			})
			.from(organization)
			.innerJoin(
				member,
				and(
					eq(member.organizationId, organization.id),
					eq(member.userId, userId),
				),
			)
			.orderBy(organization.name)
			.limit(100);
		const workspaceId = search.get("workspaceId") ?? workspaces[0]?.id ?? null;
		if (!workspaceId)
			return {
				limits: {
					...projectRetentionLimits(process.env),
					artifactCount: Math.min(
						ARTIFACT_RETENTION.count,
						projectRetentionLimits(process.env).revisionCount,
					),
					artifactBytes: Math.min(
						ARTIFACT_RETENTION.bytes,
						projectRetentionLimits(process.env).bytes,
					),
					artifactFileBytes: 192 * 1024 * 1024,
				},
				user: identity,
				workspaces,
				workspaceId,
				projects: [],
				selectedProject: null,
				revisions: [],
				reviews: [],
				comments: [],
				artifacts: [],
				artifactComments: [],
				members: [],
				audit: [],
			};
		await authorize(tx, userId, workspaceId, "project.read");
		const allProjects = await tx
			.select()
			.from(projects)
			.where(eq(projects.workspaceId, workspaceId))
			.orderBy(desc(projects.createdAt), projects.id)
			.limit(200);
		const projectId = search.get("projectId") ?? allProjects[0]?.id;
		const selectedProject = allProjects.find((p) => p.id === projectId) ?? null;
		if (search.has("projectId") && !selectedProject)
			fail(404, "Project not found in this workspace.");
		const projectRevisions = selectedProject
			? await tx
					.select({
						id: revisions.id,
						parentId: revisions.parentId,
						sourceName: revisions.sourceName,
						sizeBytes: revisions.sizeBytes,
						digest: revisions.digest,
						format: revisions.format,
						provenance: revisions.provenance,
						warnings: revisions.warnings,
						createdBy: revisions.createdBy,
						createdAt: revisions.createdAt,
					})
					.from(revisions)
					.where(eq(revisions.projectId, selectedProject.id))
					.orderBy(desc(revisions.createdAt), revisions.id)
					.limit(200)
			: [];
		const projectReviews = selectedProject
			? await tx
					.select({
						id: reviews.id,
						baselineId: reviews.baselineId,
						candidateId: reviews.candidateId,
						digest: reviews.digest,
						createdBy: reviews.createdBy,
						createdAt: reviews.createdAt,
					})
					.from(reviews)
					.where(eq(reviews.projectId, selectedProject.id))
					.orderBy(desc(reviews.createdAt), reviews.id)
					.limit(100)
			: [];
		const reviewComments = projectReviews.length
			? await tx
					.select()
					.from(comments)
					.where(
						inArray(
							comments.reviewId,
							projectReviews.map((r) => r.id),
						),
					)
					.orderBy(comments.createdAt, comments.id)
					.limit(500)
			: [];
		const projectArtifacts = selectedProject
			? await tx
					.select()
					.from(artifacts)
					.where(eq(artifacts.projectId, selectedProject.id))
					.orderBy(desc(artifacts.createdAt), artifacts.id)
					.limit(200)
			: [];
		const projectArtifactComments = projectArtifacts.length
			? await tx
					.select()
					.from(artifactComments)
					.where(
						inArray(
							artifactComments.artifactId,
							projectArtifacts.map((value) => value.id),
						),
					)
					.orderBy(artifactComments.createdAt, artifactComments.id)
					.limit(500)
			: [];
		const members = await tx
			.select({
				id: member.id,
				userId: member.userId,
				role: member.role,
				name: user.name,
			})
			.from(member)
			.innerJoin(user, eq(user.id, member.userId))
			.where(eq(member.organizationId, workspaceId))
			.orderBy(member.createdAt)
			.limit(100);
		const events = await tx
			.select({
				id: auditEvents.id,
				action: auditEvents.action,
				actorId: auditEvents.actorId,
				createdAt: auditEvents.createdAt,
				subjectId: auditEvents.subjectId,
			})
			.from(auditEvents)
			.where(
				and(
					eq(auditEvents.subjectType, "workspace"),
					eq(auditEvents.subjectId, workspaceId),
				),
			)
			.orderBy(desc(auditEvents.createdAt), auditEvents.id)
			.limit(100);
		return {
			limits: {
				...projectRetentionLimits(process.env),
				artifactCount: Math.min(
					ARTIFACT_RETENTION.count,
					projectRetentionLimits(process.env).revisionCount,
				),
				artifactBytes: Math.min(
					ARTIFACT_RETENTION.bytes,
					projectRetentionLimits(process.env).bytes,
				),
				artifactFileBytes: 192 * 1024 * 1024,
			},
			user: identity,
			workspaces,
			workspaceId,
			projects: allProjects,
			selectedProject,
			revisions: projectRevisions,
			reviews: projectReviews,
			comments: reviewComments,
			artifacts: projectArtifacts.map(publicArtifact),
			artifactComments: projectArtifactComments,
			members,
			audit: events,
		};
	});
}
async function reconciliationReceipt(key: string, reason: string) {
	const directory = process.env.PDM_RECONCILIATION_DIR;
	if (!directory)
		throw new Error(
			"Private upload reconciliation directory is not configured.",
		);
	await mkdir(directory, { recursive: true, mode: 0o700 });
	await writeFile(
		join(directory, `${randomUUID()}.json`),
		JSON.stringify({
			schemaVersion: 1,
			key,
			reason,
			createdAt: new Date().toISOString(),
		}) + "\n",
		{ mode: 0o600, flag: "wx" },
	);
}
async function reconcileFailedUpload(projectId: string, key: string) {
	try {
		const committed = await db.transaction(async (tx) => {
			await setOrganizationTransactionBounds(tx);
			await tx
				.select({ id: projects.id })
				.from(projects)
				.where(eq(projects.id, projectId))
				.for("update");
			const revision = (
				await tx
					.select({ id: revisions.id })
					.from(revisions)
					.where(eq(revisions.objectKey, key))
					.limit(1)
			)[0];
			if (revision) return revision;
			return (
				await tx
					.select({ id: artifacts.id })
					.from(artifacts)
					.where(eq(artifacts.objectKey, key))
					.limit(1)
			)[0];
		});
		if (committed) return; // A lost commit acknowledgement must never delete retained bytes.
	} catch {
		await reconciliationReceipt(key, "database-state-unknown");
		return;
	}
	try {
		await getStorage()
			.getS3Client()
			.send(
				new DeleteObjectCommand({ Bucket: storageConfig().bucket, Key: key }),
				{ abortSignal: AbortSignal.timeout(5000) },
			);
	} catch {
		await reconciliationReceipt(key, "uncommitted-object-cleanup-unavailable");
	}
}
export async function handlePdm(request: Request): Promise<Response> {
	try {
		const session = await auth.api.getSession({ headers: request.headers });
		if (!session?.user)
			return json(
				{ message: "Sign in to access this private workspace." },
				401,
			);
		const userId = session.user.id;
		const url = new URL(request.url);
		const path = url.pathname.slice("/api/pdm".length);
		if (
			request.method !== "GET" &&
			request.headers.get("origin") !== new URL(env.APP_BASE_URL).origin
		)
			fail(403, "A same-origin request is required.");
		if (request.method === "GET" && path === "/state")
			return json(await loadState(userId, url.searchParams, session.user));
		const artifactResponse = await handleArtifactRoute(
			request,
			userId,
			path,
			url,
			{ project, audit, body, fail, json, reconcileFailedUpload },
		);
		if (artifactResponse) return artifactResponse;
		const revisionMetadata = path.match(/^\/revisions\/([0-9a-f-]+)$/u);
		if (request.method === "GET" && revisionMetadata)
			return json(
				await db.transaction(async (tx) => {
					const row = (
						await tx
							.select()
							.from(revisions)
							.where(eq(revisions.id, z.uuid().parse(revisionMetadata[1])))
							.limit(1)
					)[0];
					if (!row) return fail(404, "Revision not found.");
					await project(tx, userId, row.projectId, "revision.read");
					const {
						objectKey: _objectKey,
						requestKey: _requestKey,
						...view
					} = row;
					return view;
				}),
			);
		if (request.method === "POST" && path === "/projects") {
			const value = projectInput.parse(await input(request));
			return json(
				await db.transaction(async (tx) => {
					await authorize(tx, userId, value.workspaceId, "project.write");
					const row = (
						await tx
							.insert(projects)
							.values({ id: randomUUID(), ...value, createdBy: userId })
							.returning()
					)[0];
					if (!row) throw new Error("No project created");
					await audit(
						tx,
						userId,
						value.workspaceId,
						"pdm.project.create",
						row.id,
					);
					return row;
				}),
				201,
			);
		}
		if (request.method === "POST" && path === "/archive") {
			const value = archiveInput.parse(await input(request));
			return json(
				await db.transaction(async (tx) => {
					const row = await project(
						tx,
						userId,
						value.projectId,
						"project.archive",
					);
					if (row.version !== value.expectedVersion)
						fail(
							409,
							"Project changed. Refresh before archiving or restoring.",
						);
					const updated = (
						await tx
							.update(projects)
							.set({
								archivedAt: value.archived ? new Date() : null,
								version: row.version + 1,
							})
							.where(eq(projects.id, row.id))
							.returning()
					)[0];
					await audit(
						tx,
						userId,
						row.workspaceId,
						value.archived ? "pdm.project.archive" : "pdm.project.restore",
						row.id,
					);
					return updated;
				}),
			);
		}
		if (request.method === "POST" && path === "/revisions") {
			const retention = projectRetentionLimits(process.env);
			const projectId = z.uuid().parse(url.searchParams.get("projectId"));
			const requestKey = z.uuid().parse(request.headers.get("x-request-key"));
			const sourceName = sourceNameSchema.parse(
				decodeURIComponent(request.headers.get("x-model-name") ?? ""),
			);
			const format = modelFormat(sourceName);
			const parentId = url.searchParams.get("parentId")
				? z.uuid().parse(url.searchParams.get("parentId"))
				: null;
			const expectedDigest = z
				.string()
				.regex(/^[a-f0-9]{64}$/u)
				.parse(request.headers.get("x-expected-digest"));
			const sourceUnit = request.headers.has("x-source-unit")
				? z
						.enum([
							"micrometre",
							"millimetre",
							"centimetre",
							"metre",
							"inch",
							"foot",
						])
						.parse(request.headers.get("x-source-unit"))
				: null;
			const axisInput = revisionSourceAxis(request.headers);
			const sourceAxis = axisInput.axis;
			if (format === "step" && !sourceAxis)
				fail(400, "STEP requires an explicit source axis interpretation.");
			const check = async (tx: Tx) => {
				const p = await project(tx, userId, projectId, "revision.write");
				if (p.archivedAt)
					fail(409, "Restore the project before adding a revision.");
				const previous = (
					await tx
						.select()
						.from(revisions)
						.where(
							and(
								eq(revisions.projectId, projectId),
								eq(revisions.requestKey, requestKey),
							),
						)
						.limit(1)
				)[0];
				if (previous) {
					if (
						previous.digest !== expectedDigest ||
						previous.sourceName !== sourceName ||
						previous.parentId !== parentId ||
						previous.provenance.sourceResolution.unit !==
							(sourceUnit
								? "user"
								: ["stl", "obj"].includes(format)
									? "declared"
									: "embedded") ||
						previous.provenance.sourceResolution.axis !==
							(sourceAxis
								? axisInput.origin
								: ["stl", "obj"].includes(format)
									? "declared"
									: "embedded") ||
						(!sourceUnit &&
							["stl", "obj"].includes(format) &&
							previous.provenance.sourceUnit !== "millimetre") ||
						(!sourceAxis &&
							["stl", "obj"].includes(format) &&
							previous.provenance.sourceAxis !== "right-handed-z-up") ||
						(sourceUnit && previous.provenance.sourceUnit !== sourceUnit) ||
						(sourceAxis && previous.provenance.sourceAxis !== sourceAxis)
					)
						fail(
							409,
							"The upload request key already identifies different bytes, ancestry or interpretation.",
						);
					return { p, previous };
				}
				if (
					parentId &&
					!(
						await tx
							.select()
							.from(revisions)
							.where(
								and(
									eq(revisions.id, parentId),
									eq(revisions.projectId, projectId),
								),
							)
							.limit(1)
					)[0]
				)
					fail(404, "Parent revision not found in this project.");
				const [usage] = await tx
					.select({
						count: sql<number>`count(*)::int`,
						bytes: sql<number>`coalesce(sum(${revisions.sizeBytes}),0)::bigint`,
					})
					.from(revisions)
					.where(eq(revisions.projectId, projectId));
				const inputLength = Number(request.headers.get("content-length") ?? 0);
				if (
					!usage ||
					usage.count >= retention.revisionCount ||
					Number(usage.bytes) + inputLength > retention.bytes
				)
					fail(
						409,
						"This project has reached its configured retained revision allowance.",
					);
				return { p, previous: undefined };
			};
			// This preflight authorizes and checks quota/replays before reading a body.
			const preflight = await db.transaction(check);
			const bytes = await body(request, MAX_MODEL_BYTES);
			if (!bytes.byteLength) fail(400, "Choose a nonempty model.");
			const digest = digestOf(bytes);
			if (expectedDigest !== digest)
				fail(409, "The supplied digest does not match the uploaded bytes.");
			const view = (row: typeof revisions.$inferSelect) => ({
				id: row.id,
				sourceName: row.sourceName,
				sizeBytes: row.sizeBytes,
				digest: row.digest,
				provenance: row.provenance,
			});
			if (preflight.previous) return json(view(preflight.previous));
			const imported = await (format === "step"
				? importStepIsolated
				: importModel)(
				importRequestSchema.parse({
					contractVersion: 1,
					targetModelId: `model.${randomUUID()}`,
					sourceName,
					format,
					bytes,
					options: {
						...(sourceUnit
							? { userUnit: sourceUnit }
							: ["stl", "obj"].includes(format)
								? { declaredUnit: "millimetre" }
								: {}),
						...(sourceAxis
							? axisInput.options
							: ["stl", "obj"].includes(format)
								? { declaredAxis: "right-handed-z-up" }
								: {}),
						limits: { inputBytes: MAX_MODEL_BYTES, triangleCount: 500000 },
					},
				}),
			);
			if (!imported.ok)
				return json({ message: `Model refused: ${imported.message}` }, 422);
			let writtenKey: string | undefined;
			try {
				const result = await db.transaction(async (tx) => {
					const { p, previous } = await check(tx);
					if (previous) return { row: previous, created: false };
					const [usage] = await tx
						.select({
							bytes: sql<number>`coalesce(sum(${revisions.sizeBytes}),0)::bigint`,
						})
						.from(revisions)
						.where(eq(revisions.projectId, projectId));
					if (
						!usage ||
						Number(usage.bytes) + bytes.byteLength > retention.bytes
					)
						fail(
							409,
							"This project has reached its configured retained byte allowance.",
						);
					const objectKey = getStorage().createKey("revisions");
					writtenKey = objectKey;
					await getStorage().putObject(objectKey, bytes, {
						contentType: "application/octet-stream",
						contentLength: bytes.byteLength,
						signal: AbortSignal.timeout(5000),
					});
					const created = (
						await tx
							.insert(revisions)
							.values({
								id: randomUUID(),
								projectId,
								parentId,
								requestKey,
								sourceName,
								sizeBytes: bytes.byteLength,
								digest,
								format,
								provenance: imported.model.provenance,
								warnings: imported.model.warnings,
								objectKey,
								createdBy: userId,
							})
							.returning()
					)[0];
					if (!created) throw new Error("No revision created");
					await audit(
						tx,
						userId,
						p.workspaceId,
						"pdm.revision.create",
						created.id,
					);
					return { row: created, created: true };
				});
				return json(view(result.row), result.created ? 201 : 200);
			} catch (error) {
				if (writtenKey) await reconcileFailedUpload(projectId, writtenKey);
				throw error;
			}
		}
		const download = path.match(/^\/revisions\/([0-9a-f-]+)\/download$/u);
		if (request.method === "GET" && download) {
			const row = await db.transaction(async (tx) => {
				const revision = (
					await tx
						.select()
						.from(revisions)
						.where(eq(revisions.id, z.uuid().parse(download[1])))
						.limit(1)
				)[0];
				if (!revision) return fail(404, "Revision not found.");
				await project(tx, userId, revision.projectId, "revision.read");
				return revision;
			});
			const signal = AbortSignal.any([
				request.signal,
				AbortSignal.timeout(5000),
			]);
			const object = await getStorage().getObject(row.objectKey, { signal });
			if (!object.body) return fail(503, "Revision bytes are unavailable.");
			const stream = object.body.transformToWebStream();
			if (
				object.contentLength !== undefined &&
				object.contentLength !== row.sizeBytes
			) {
				await stream.cancel();
				fail(503, "Stored revision integrity check failed.");
			}
			const bytes = await readBoundedStream(
				stream,
				Math.min(row.sizeBytes, MAX_MODEL_BYTES),
			);
			if (bytes.byteLength !== row.sizeBytes || digestOf(bytes) !== row.digest)
				fail(503, "Stored revision integrity check failed.");
			// Never retain authorization across an awaited provider read.
			await db.transaction((tx) =>
				project(tx, userId, row.projectId, "revision.read"),
			);
			return new Response(new Uint8Array(bytes), {
				headers: {
					"content-type": "application/octet-stream",
					"content-disposition": `attachment; filename="model.${row.format}"; filename*=UTF-8''${encodeURIComponent(row.sourceName)}`,
					"cache-control": "private, no-store",
					vary: "Cookie",
					"x-content-type-options": "nosniff",
				},
			});
		}
		if (request.method === "POST" && path === "/reviews") {
			const projectId = z.uuid().parse(url.searchParams.get("projectId"));
			const submittedEvidence = reviewEvidenceSchema.parse(
				await input(request, MAX_REVIEW_BYTES),
			);
			const evidence = {
				...submittedEvidence,
				limitations: [...REVIEW_LIMITATIONS],
				trust: {
					kind: "client-submitted" as const,
					computationVerified: false as const,
					sourceBindingsVerified: true as const,
				},
			};
			const encoded = canonicalJson(evidence);
			return json(
				await db.transaction(async (tx) => {
					const p = await project(tx, userId, projectId, "review.write");
					if (p.archivedAt)
						fail(409, "Restore the project before attaching review evidence.");
					const pair = await tx
						.select()
						.from(revisions)
						.where(
							and(
								eq(revisions.projectId, projectId),
								inArray(revisions.id, [
									evidence.baseline.revisionId,
									evidence.candidate.revisionId,
								]),
							),
						);
					if (
						pair.length !== 2 ||
						!pair.some(
							(r) =>
								r.id === evidence.baseline.revisionId &&
								r.digest === evidence.baseline.digest,
						) ||
						!pair.some(
							(r) =>
								r.id === evidence.candidate.revisionId &&
								r.digest === evidence.candidate.digest,
						)
					)
						fail(
							409,
							"Review evidence does not match two exact revisions in this project.",
						);
					for (const binding of [evidence.baseline, evidence.candidate]) {
						const revision = pair.find((r) => r.id === binding.revisionId);
						if (
							!revision ||
							revision.sourceName !== binding.sourceName ||
							canonicalJson(revision.provenance) !==
								canonicalJson(binding.provenance) ||
							canonicalJson(revision.warnings) !==
								canonicalJson(binding.warnings) ||
							binding.provenance.sourceDigest?.value !== revision.digest
						)
							fail(
								409,
								"Review source interpretation does not match its immutable revision.",
							);
					}
					if (
						evidence.analysis.baseline.modelId !==
							`revision.${evidence.baseline.revisionId}` ||
						evidence.analysis.candidate.modelId !==
							`revision.${evidence.candidate.revisionId}`
					)
						fail(
							409,
							"Analysis bindings do not match the selected revision pair.",
						);
					const [usage] = await tx
						.select({
							count: sql<number>`count(*)::int`,
							bytes: sql<number>`coalesce(sum(octet_length(${reviews.evidence}::text)),0)::bigint`,
							incomingBytes: sql<number>`octet_length(${encoded}::jsonb::text)`,
						})
						.from(reviews)
						.where(eq(reviews.projectId, projectId));
					if (
						!usage ||
						usage.count >= REVIEW_RETENTION.count ||
						Number(usage.bytes) + Number(usage.incomingBytes) >
							REVIEW_RETENTION.bytes
					)
						fail(
							409,
							"This project has reached its retained review allowance.",
						);
					const row = (
						await tx
							.insert(reviews)
							.values({
								id: randomUUID(),
								projectId,
								baselineId: evidence.baseline.revisionId,
								candidateId: evidence.candidate.revisionId,
								digest: digestOf(encoded),
								schemaVersion: 1,
								evidence,
								createdBy: userId,
							})
							.returning({ id: reviews.id, digest: reviews.digest })
					)[0];
					if (!row) throw new Error("No review created");
					await audit(tx, userId, p.workspaceId, "pdm.review.create", row.id);
					return row;
				}),
				201,
			);
		}
		const report = path.match(/^\/reviews\/([0-9a-f-]+)\/download$/u);
		if (request.method === "GET" && report) {
			const row = await db.transaction(async (tx) => {
				const row = (
					await tx
						.select()
						.from(reviews)
						.where(eq(reviews.id, z.uuid().parse(report[1])))
						.limit(1)
				)[0];
				if (!row) return fail(404, "Review not found.");
				await project(tx, userId, row.projectId, "review.read");
				return row;
			});
			const encoded = canonicalJson(row.evidence);
			if (digestOf(encoded) !== row.digest)
				fail(503, "Stored review integrity check failed.");
			return new Response(encoded, {
				headers: {
					"content-type": "application/json",
					"content-disposition": `attachment; filename="review-${row.id}.json"`,
					"cache-control": "private, no-store",
					vary: "Cookie",
					"x-content-type-options": "nosniff",
				},
			});
		}
		if (request.method === "POST" && path === "/comments") {
			const value = commentInput.parse(await input(request));
			return json(
				await db.transaction(async (tx) => {
					const review = (
						await tx
							.select()
							.from(reviews)
							.where(eq(reviews.id, value.reviewId))
							.limit(1)
					)[0];
					if (!review) return fail(404, "Review not found.");
					const p = await project(tx, userId, review.projectId, "review.write");
					if (p.archivedAt) fail(409, "Restore the project before commenting.");
					const [usage] = await tx
						.select({
							count: sql<number>`count(*)::int`,
							bytes: sql<number>`coalesce(sum(octet_length(${comments.text})),0)::bigint`,
						})
						.from(comments)
						.innerJoin(reviews, eq(reviews.id, comments.reviewId))
						.where(eq(reviews.projectId, p.id));
					if (
						!usage ||
						usage.count >= REVIEW_RETENTION.commentCount ||
						Number(usage.bytes) + Buffer.byteLength(value.text) >
							REVIEW_RETENTION.commentBytes
					)
						fail(
							409,
							"This project has reached its retained comment allowance.",
						);
					const row = (
						await tx
							.insert(comments)
							.values({ id: randomUUID(), ...value, createdBy: userId })
							.returning()
					)[0];
					if (!row) throw new Error("No comment created");
					await audit(tx, userId, p.workspaceId, "pdm.comment.create", row.id);
					return row;
				}),
				201,
			);
		}
		return json({ message: "Operation not found." }, 404);
	} catch (error) {
		if (error instanceof HttpFailure)
			return json({ message: error.message }, error.status);
		if (
			error instanceof z.ZodError ||
			error instanceof SyntaxError ||
			error instanceof URIError
		)
			return json(
				{ message: "The request is invalid. Check the input and try again." },
				400,
			);
		if (
			error &&
			typeof error === "object" &&
			"code" in error &&
			["forbidden", "not-found", "unauthenticated", "no-grant"].includes(
				String(error.code),
			)
		)
			return json(
				{
					message:
						"This workspace or operation is not available to your current account.",
				},
				403,
			);
		return json(
			{
				message:
					"The operation could not be completed safely. Please try again.",
			},
			503,
		);
	}
}
