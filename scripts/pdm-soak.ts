// Exercise a marked synthetic Compose installation through its supported HTTP API.
import { request, type APIRequestContext, type APIResponse } from "@playwright/test";
import { createHash, randomUUID } from "node:crypto";
import { performance } from "node:perf_hooks";
import { setTimeout as delay } from "node:timers/promises";
import { z } from "zod";
import { boxStl } from "../e2e/fixtures/models";
import {
	requirePdmFixtureTarget,
	type PdmFixtureTarget,
} from "./lib/pdm-fixture-target";

const requestTimeoutMs = 15_000;
const setupSchema = z.object({ id: z.string().min(1) });
const digestSchema = z.string().regex(/^[a-f0-9]{64}$/u);
const retained = z.object({
	id: z.uuid(),
	digest: digestSchema,
	sizeBytes: z.number().int().positive(),
});
const revisionSchema = retained.extend({
	sourceName: z.string(),
	provenance: z.record(z.string(), z.unknown()),
});
const stateSchema = z.object({
	workspaceId: z.string(),
	selectedProject: setupSchema,
	revisions: z.array(retained),
	artifacts: z.array(retained),
	artifactComments: z.array(z.object({ id: z.uuid(), text: z.string() })),
	limits: z.object({
		revisionCount: z.number().int().positive(),
		artifactCount: z.number().int().positive(),
		bytes: z.number().int().positive(),
		artifactBytes: z.number().int().positive(),
	}),
});
const healthSchema = z.object({ status: z.literal("ok") });
const mailListSchema = z.object({
	messages: z.array(
		z.object({
			ID: z.string(),
			To: z.array(z.object({ Address: z.string() })),
		}),
	),
});
const mailSchema = z.object({ Text: z.string() });
type Revision = z.infer<typeof revisionSchema>;
type RecordReceipt = z.infer<typeof retained>;
type Config = PdmFixtureTarget & {
	concurrency: number;
	waves: number;
	pauseMs: number;
	boxes: number;
	includeViewer: boolean;
	latencyLimitMs: number | null;
};
type Sample = { status: number | "transport"; milliseconds: number };
const samples = new Map<string, Sample[]>();

function requireInvariant(condition: unknown, message: string): asserts condition {
	if (!condition) throw new Error(message);
}

function count(name: string, fallback: number, min: number, max: number): number {
	const value = process.env[name] ?? String(fallback);
	const numeric = Number(value);
	requireInvariant(
		/^\d+$/u.test(value) &&
			Number.isSafeInteger(numeric) &&
			numeric >= min &&
			numeric <= max,
		`${name} must be an integer between ${min} and ${max}.`,
	);
	return numeric;
}

function config(): Config {
	const target = requirePdmFixtureTarget();
	return {
		...target,
		concurrency: count("PDM_SOAK_CONCURRENCY", 4, 2, 8),
		waves: count("PDM_SOAK_WAVES", 12, 1, 120),
		pauseMs: count("PDM_SOAK_PAUSE_MS", 200, 0, 1000),
		boxes: count("PDM_SOAK_SOURCE_BOXES", 1, 1, 1024),
		includeViewer: count("PDM_SOAK_INCLUDE_VIEWER", 0, 0, 1) === 1,
		latencyLimitMs: count("PDM_SOAK_P95_LIMIT_MS", 0, 0, requestTimeoutMs) || null,
	};
}

function sha(bytes: Buffer): string {
	return createHash("sha256").update(bytes).digest("hex");
}

async function send<T>(
	name: string,
	client: APIRequestContext,
	path: string,
	options: Parameters<APIRequestContext["fetch"]>[1],
	expected: readonly number[],
	read: (response: APIResponse) => Promise<T>,
): Promise<{ status: number; value: T }> {
	const started = performance.now();
	let response: APIResponse | undefined;
	let status: Sample["status"] = "transport";
	try {
		response = await client.fetch(path, {
			...options,
			timeout: requestTimeoutMs,
			maxRedirects: 0,
		});
		status = response.status();
		requireInvariant(
			expected.includes(status),
			`${name} returned HTTP ${status}; expected ${expected.join(" or ")}.`,
		);
		return { status, value: await read(response) };
	} catch (error) {
		if (status === "transport")
			throw new Error(`${name} transport failed or timed out.`);
		if (!(error instanceof Error) || !error.message.startsWith(name))
			throw new Error(
				`${name} response did not match its expected format or digest.`,
			);
		throw error;
	} finally {
		if (!samples.has(name)) samples.set(name, []);
		samples.get(name)?.push({ status, milliseconds: performance.now() - started });
		await response?.dispose();
	}
}

function sendJson<T>(
	name: string,
	client: APIRequestContext,
	path: string,
	schema: z.ZodType<T>,
	options: Parameters<APIRequestContext["fetch"]>[1] = {},
	expected = [200],
) {
	return send(name, client, path, options, expected, async (res) =>
		schema.parse(await res.json()),
	);
}

async function signIn(
	app: APIRequestContext,
	inbox: APIRequestContext,
	appOrigin: URL,
	email: string,
) {
	const sent = await send(
		"request-magic-link",
		app,
		"/api/auth/sign-in/magic-link",
		{
			method: "POST",
			data: { email, callbackURL: "/app" },
		},
		[200],
		async () => undefined,
	);
	requireInvariant(sent.status === 200, "request-magic-link failed.");
	const deadline = Date.now() + 10_000;
	let message: string | undefined;
	while (Date.now() < deadline && !message) {
		const { value: mailbox } = await sendJson(
			"mail-inbox",
			inbox,
			"/api/v1/messages",
			mailListSchema,
		);
		message = mailbox.messages.find((row) =>
			row.To.some(({ Address }) => Address === email),
		)?.ID;
		if (!message) await delay(250);
	}
	requireInvariant(
		message,
		"Captured fixture sign-in message did not arrive within 10 seconds.",
	);
	const { value: mail } = await sendJson(
		"mail-message",
		inbox,
		`/api/v1/message/${encodeURIComponent(message)}`,
		mailSchema,
	);
	const link = mail.Text.match(
		/https?:\/\/[^\s<>]+\/api\/auth\/magic-link\/verify\?[^\s<>]+/u,
	)?.[0];
	requireInvariant(link, "Captured fixture message did not contain a sign-in URL.");
	const url = new URL(link);
	requireInvariant(
		url.origin === appOrigin.origin &&
			url.pathname === "/api/auth/magic-link/verify" &&
			!url.username &&
			!url.password &&
			!url.hash,
		"Refusing a sign-in link outside the proven fixture origin.",
	);
	await send(
		"verify-magic-link",
		app,
		url.pathname + url.search,
		{},
		[302],
		async () => undefined,
	);
}

function syntheticModel(boxes: number): Buffer {
	const facets = Array.from({ length: boxes }, (_, index) => {
		const offset = index * 12;
		const stl = boxStl([offset, 0, 0], [offset + 10, 10, 10]);
		return stl.slice(stl.indexOf("\n") + 1, stl.lastIndexOf("endsolid"));
	});
	return Buffer.from(`solid pdm-soak\n${facets.join("")}endsolid pdm-soak\n`);
}

async function wave<T>(operations: Array<() => Promise<T>>): Promise<T[]> {
	const settled = await Promise.allSettled(
		operations.map((operation) => operation()),
	);
	return settled.map((result) => {
		if (result.status === "rejected") throw result.reason;
		return result.value;
	});
}

function checkBurst<T extends RecordReceipt>(
	name: string,
	receipts: Array<{ status: number; value: T }>,
	expectedDigest: string,
	expectedBytes: number,
): T {
	const item = receipts[0].value;
	requireInvariant(
		receipts.every(
			({ value }) =>
				value.id === item.id &&
				value.digest === expectedDigest &&
				value.sizeBytes === expectedBytes,
		),
		`${name} did not retain one immutable receipt for the synchronized same-key writes.`,
	);
	requireInvariant(
		receipts.filter(({ status }) => status === 201).length === 1,
		`${name} must report exactly one creation and mark concurrent replays as HTTP 200.`,
	);
	return item;
}

function verifyState(
	state: z.infer<typeof stateSchema>,
	workspace: string,
	project: string,
	revision: Revision,
	artifacts: RecordReceipt[],
	commentIds: string[],
) {
	requireInvariant(
		state.workspaceId === workspace && state.selectedProject.id === project,
		"state-read selected the wrong synthetic project.",
	);
	requireInvariant(
		state.revisions.length === 1 &&
			state.revisions[0].id === revision.id &&
			state.revisions[0].digest === revision.digest,
		"state-read did not retain exactly one expected source revision.",
	);
	const retainedArtifactIds = new Set(state.artifacts.map(({ id }) => id));
	requireInvariant(
		state.artifacts.length === artifacts.length &&
			artifacts.every(({ id }) => retainedArtifactIds.has(id)),
		"state-read did not retain the expected artifact IDs.",
	);
	const retainedCommentIds = new Set(state.artifactComments.map(({ id }) => id));
	requireInvariant(
		state.artifactComments.length === commentIds.length &&
			commentIds.every((id) => retainedCommentIds.has(id)),
		"state-read did not retain the expected append-only comments.",
	);
}

async function exercise(cfg: Config, run: string) {
	let app: APIRequestContext | undefined;
	let inbox: APIRequestContext | undefined;
	let viewer: APIRequestContext | undefined;
	try {
		const fixtureApp = (app = await request.newContext({
			baseURL: cfg.app.origin,
			extraHTTPHeaders: { Origin: cfg.app.origin },
		}));
		const fixtureInbox = (inbox = await request.newContext({
			baseURL: cfg.inbox.origin,
		}));
		const health = () =>
			sendJson("db-health", fixtureApp, "/api/health", healthSchema);
		await health();
		await signIn(
			fixtureApp,
			fixtureInbox,
			cfg.app,
			`pdm-soak-${run}@example.invalid`,
		);

		const { value: workspace } = await sendJson(
			"create-workspace",
			fixtureApp,
			"/api/auth/organization/create",
			setupSchema,
			{
				method: "POST",
				data: { name: `Synthetic soak ${run}`, slug: `synthetic-soak-${run}` },
			},
		);
		const { value: project } = await sendJson(
			"create-project",
			fixtureApp,
			"/api/pdm/projects",
			setupSchema,
			{
				method: "POST",
				data: {
					workspaceId: workspace.id,
					name: "Synthetic immutable records",
				},
			},
			[201],
		);
		const projectParam = new URLSearchParams({ projectId: project.id });
		const stateParams = new URLSearchParams({
			workspaceId: workspace.id,
			projectId: project.id,
		});
		const state = () =>
			sendJson(
				"state-read",
				fixtureApp,
				`/api/pdm/state?${stateParams}`,
				stateSchema,
			);
		const model = syntheticModel(cfg.boxes);
		const stagedArtifacts = 1 + Math.floor(cfg.waves / 10);
		const { value: initial } = await state();
		requireInvariant(
			initial.limits.bytes >= model.byteLength &&
				initial.limits.artifactCount >= stagedArtifacts,
			"Fixture project quota is too small for this workload. Lower the box or wave count.",
		);
		const revisionKey = randomUUID();
		const modelDigest = sha(model);
		const uploadRevision = () =>
			sendJson(
				"revision-burst",
				fixtureApp,
				`/api/pdm/revisions?${projectParam}`,
				revisionSchema,
				{
					method: "POST",
					data: model,
					headers: {
						"content-type": "application/octet-stream",
						"x-model-name": "synthetic-boxes.stl",
						"x-source-axis": "right-handed-z-up",
						"x-source-axis-origin": "declared",
						"x-expected-digest": modelDigest,
						"x-request-key": revisionKey,
					},
				},
				[200, 201],
			);
		const revision = checkBurst(
			"revision-burst",
			await wave(Array.from({ length: cfg.concurrency }, () => uploadRevision)),
			modelDigest,
			model.byteLength,
		);

		function evidence(sequence: number): Buffer {
			return Buffer.from(
				JSON.stringify({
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
					evidence: {
						sequence,
						fixture: "Synthetic source-bound payload. No geometry result asserted.",
					},
				}),
			);
		}
		function artifactWrite(
			name: string,
			content: Buffer,
			key: string,
			statuses: number[],
		) {
			return sendJson(
				name,
				fixtureApp,
				`/api/pdm/artifacts?${projectParam}`,
				retained,
				{
					method: "POST",
					data: content,
					headers: {
						"content-type": "application/octet-stream",
						"x-artifact-name": "synthetic-soak.json",
						"x-artifact-kind": "evidence-json",
						"x-artifact-tool": "inspect",
						"x-revision-ids": JSON.stringify([revision.id]),
						"x-expected-digest": sha(content),
						"x-request-key": key,
					},
				},
				statuses,
			);
		}

		const firstBytes = evidence(0);
		requireInvariant(
			initial.limits.artifactBytes >= stagedArtifacts * (firstBytes.byteLength + 3),
			"Fixture artifact byte quota is too small for this workload.",
		);
		const artifactKey = randomUUID();
		const initialArtifact = checkBurst(
			"artifact-burst",
			await wave(
				Array.from(
					{ length: cfg.concurrency },
					() => () =>
						artifactWrite("artifact-burst", firstBytes, artifactKey, [200, 201]),
				),
			),
			sha(firstBytes),
			firstBytes.byteLength,
		);
		const artifactReceipts = [initialArtifact];
		const comments: string[] = [];

		function download(
			kind: "revisions" | "artifacts",
			expected: RecordReceipt,
			client = fixtureApp,
		) {
			const operation = `${client === fixtureApp ? "" : "viewer-"}${kind}-download`;
			return send(
				operation,
				client,
				`/api/pdm/${kind}/${expected.id}/download`,
				{},
				[200],
				async (response) => {
					const bytes = await response.body();
					requireInvariant(
						bytes.byteLength === expected.sizeBytes &&
							sha(bytes) === expected.digest,
						`${operation} returned unexpected bytes.`,
					);
				},
			);
		}

		const viewerEmail = `pdm-soak-${run}-viewer@example.invalid`;
		const fixtureViewer = cfg.includeViewer
			? (viewer = await request.newContext({
					baseURL: cfg.app.origin,
					extraHTTPHeaders: { Origin: cfg.app.origin },
				}))
			: undefined;
		const denyViewerDownload = (client: APIRequestContext, stage: string) =>
			send(
				stage,
				client,
				`/api/pdm/artifacts/${initialArtifact.id}/download`,
				{},
				[403],
				async () => undefined,
			);
		if (fixtureViewer) {
			await signIn(fixtureViewer, fixtureInbox, cfg.app, viewerEmail);
			await denyViewerDownload(fixtureViewer, "viewer-before-invitation");
			const { value: invitation } = await sendJson(
				"viewer-invitation",
				fixtureApp,
				"/api/auth/organization/invite-member",
				setupSchema,
				{
					method: "POST",
					data: {
						organizationId: workspace.id,
						email: viewerEmail,
						role: "member",
					},
				},
			);
			await send(
				"viewer-acceptance",
				fixtureViewer,
				"/api/auth/organization/accept-invitation",
				{ method: "POST", data: { invitationId: invitation.id } },
				[200],
				async () => undefined,
			);
			await download("artifacts", initialArtifact, fixtureViewer);
			await send(
				"viewer-comment-refused",
				fixtureViewer,
				"/api/pdm/artifact-comments",
				{
					method: "POST",
					data: {
						artifactId: initialArtifact.id,
						text: "Synthetic write denial",
					},
				},
				[403],
				async () => undefined,
			);
		}

		for (let index = 1; index <= cfg.waves; index++) {
			const operations: Array<() => Promise<unknown>> = [
				async () => {
					const { value } = await state();
					requireInvariant(
						value.selectedProject.id === project.id,
						"state-read selected the wrong project.",
					);
				},
				() => download("revisions", revision, fixtureViewer),
			];
			if (cfg.concurrency > 2)
				operations.push(() => download("artifacts", initialArtifact, fixtureViewer));
			if (index % 10 === 0) {
				// Replace one read with a fresh write while retaining the configured concurrency bound.
				operations[0] = async () => {
					const bytes = evidence(index);
					const { value } = await artifactWrite(
						"artifact-create",
						bytes,
						randomUUID(),
						[201],
					);
					requireInvariant(
						value.digest === sha(bytes) && value.sizeBytes === bytes.byteLength,
						"artifact-create retained an unexpected digest or size.",
					);
					artifactReceipts.push(value);
				};
			} else if (index % 5 === 0) {
				operations[0] = async () => {
					const body = {
						artifactId: initialArtifact.id,
						text: `Synthetic check ${index}`,
					};
					const { value } = await sendJson(
						"comment-create",
						fixtureApp,
						"/api/pdm/artifact-comments",
						z.object({ id: z.uuid(), text: z.string() }),
						{ method: "POST", data: body },
						[201],
					);
					requireInvariant(
						value.text === body.text,
						"comment-create retained unexpected text.",
					);
					comments.push(value.id);
				};
			}
			while (operations.length < cfg.concurrency)
				operations.push(
					operations.length % 2
						? () => download("artifacts", initialArtifact)
						: () => download("revisions", revision),
				);
			await wave(operations);
			if (index % 10 === 0) await health();
			if (index < cfg.waves && cfg.pauseMs) await delay(cfg.pauseMs);
		}

		const { value: finalState } = await state();
		verifyState(
			finalState,
			workspace.id,
			project.id,
			revision,
			artifactReceipts,
			comments,
		);
		if (fixtureViewer) {
			await send(
				"viewer-revocation",
				fixtureApp,
				"/api/auth/organization/remove-member",
				{
					method: "POST",
					data: { organizationId: workspace.id, memberIdOrEmail: viewerEmail },
				},
				[200],
				async () => undefined,
			);
			await denyViewerDownload(fixtureViewer, "viewer-after-revocation");
		}
		for (const receipt of artifactReceipts) await download("artifacts", receipt);
		await health();
		return {
			sourceBytes: model.byteLength,
			revisionCount: 1,
			artifactCount: artifactReceipts.length,
			commentCount: comments.length,
		};
	} finally {
		await Promise.allSettled([app?.dispose(), inbox?.dispose(), viewer?.dispose()]);
	}
}

function timings() {
	return Object.fromEntries(
		[...samples].map(([name, values]) => {
			const sorted = values
				.map(({ milliseconds }) => milliseconds)
				.sort((a, b) => a - b);
			const statusCounts: Record<string, number> = {};
			for (const { status } of values)
				statusCounts[status] = (statusCounts[status] ?? 0) + 1;
			const round = (value: number) => Math.round(value * 10) / 10;
			const percentile = (fraction: number) =>
				round(sorted[Math.ceil(fraction * sorted.length) - 1]);
			return [
				name,
				{
					count: values.length,
					statusCounts,
					p50Ms: percentile(0.5),
					p95Ms: percentile(0.95),
					maxMs: percentile(1),
				},
			];
		}),
	);
}

let selected: Config | undefined;
const startedAt = new Date().toISOString();
const timer = performance.now();
const run = randomUUID().slice(0, 8);
try {
	selected = config();
	const outcome = await exercise(selected, run);
	const operations = timings();
	const exceeded =
		selected.latencyLimitMs === null
			? []
			: ["state-read", "revisions-download", "artifacts-download"]
					.concat(
						selected.includeViewer
							? ["viewer-revisions-download", "viewer-artifacts-download"]
							: [],
					)
					.filter(
						(name) =>
							(operations[name]?.p95Ms ?? -Infinity) >
							(selected?.latencyLimitMs ?? Infinity),
					);
	console.log(
		JSON.stringify(
			{
				schemaVersion: 1,
				run,
				startedAt,
				elapsedMs: Math.round(performance.now() - timer),
				passed: exceeded.length === 0,
				concurrency: selected.concurrency,
				waves: selected.waves,
				pauseMs: selected.pauseMs,
				boxes: selected.boxes,
				includeViewer: selected.includeViewer,
				triangles: selected.boxes * 12,
				...outcome,
				p95LimitMs: selected.latencyLimitMs,
				exceeded,
				operations,
			},
			null,
			2,
		),
	);
	if (exceeded.length) process.exitCode = 1;
} catch (error) {
	// All expected errors above are operator-safe; foreign exceptions may include request URLs.
	const message =
		error instanceof Error && error.constructor === Error
			? error.message
			: "Fixture or API validation failed.";
	console.log(
		JSON.stringify(
			{
				schemaVersion: 1,
				run,
				startedAt,
				elapsedMs: Math.round(performance.now() - timer),
				passed: false,
				concurrency: selected?.concurrency,
				waves: selected?.waves,
				error: message,
				operations: timings(),
			},
			null,
			2,
		),
	);
	process.exitCode = 1;
}
