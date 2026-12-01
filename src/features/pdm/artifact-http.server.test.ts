import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { artifacts } from "./schema";

const mocks = vi.hoisted(() => ({
	queue: [] as unknown[][],
	put: vi.fn(),
	get: vi.fn(),
	row: {} as Record<string, unknown>,
	events: [] as string[],
}));
vi.mock("#/db", () => {
	const tx = {
		select: () => ({
			from: () => {
				const value = mocks.queue.shift();
				if (!value) throw Error("Missing test SQL result");
				const chain = {
					where: () => chain,
					limit: () => Promise.resolve(value),
					innerJoin: () => chain,
					// biome-ignore lint/suspicious/noThenProperty: Drizzle query builders are awaitable.
					then: (resolve: (value: unknown[]) => void) =>
						Promise.resolve(value).then(resolve),
				};
				return chain;
			},
		}),
		insert: () => ({
			values: (value: Record<string, unknown>) => {
				mocks.row = value;
				return { returning: async () => [{ ...value, createdAt: new Date() }] };
			},
		}),
	};
	return {
		db: { transaction: async (fn: (tx: unknown) => unknown) => fn(tx) },
	};
});
vi.mock("#/integrations/storage/storage.server", () => ({
	getStorage: () => ({
		createKey: () => "private/artifact-key",
		putObject: mocks.put,
		getObject: mocks.get,
	}),
}));

import { handleArtifactRoute } from "./artifact-http.server";

type Context = Parameters<typeof handleArtifactRoute>[4];
const id = "00000000-0000-4000-8000-000000000001",
	id2 = "00000000-0000-4000-8000-000000000002";
const body = new TextEncoder().encode("<h1>Unverified attachment</h1>");
const digest = createHash("sha256").update(body).digest("hex");
const sources = [
	{
		id,
		sourceName: "a.stl",
		digest: "a".repeat(64),
		sizeBytes: 10,
		provenance: {},
	},
	{
		id: id2,
		sourceName: "b.stl",
		digest: "b".repeat(64),
		sizeBytes: 10,
		provenance: {},
	},
];
const fail = (status: number, message: string): never => {
	throw Object.assign(new Error(message), { status });
};
function context(overrides: Partial<Context> = {}): Context {
	return {
		project: vi.fn(async () => {
			mocks.events.push("authority");
			return { id, workspaceId: "workspace", archivedAt: null };
		}) as unknown as Context["project"],
		audit: vi.fn(async () => {}),
		body: vi.fn(async () => body),
		fail,
		json: (value, status = 200) => Response.json(value, { status }),
		reconcileFailedUpload: vi.fn(async () => {}),
		...overrides,
	};
}
function request(overrides: Record<string, string> = {}) {
	return new Request(`http://localhost/api/pdm/artifacts?projectId=${id}`, {
		method: "POST",
		headers: {
			"x-request-key": id2,
			"x-expected-digest": digest,
			"x-artifact-name": "report.html",
			"x-artifact-kind": "report-html",
			"x-artifact-tool": "compare",
			"x-revision-ids": JSON.stringify([id, id2]),
			"content-length": String(body.byteLength),
			...overrides,
		},
		body,
	});
}
const checkRows = () => [sources, [], [{ count: 0, bytes: 0 }]];
const post = (r: Request, ctx: Context) =>
	handleArtifactRoute(r, "actor", "/artifacts", new URL(r.url), ctx);
beforeEach(() => {
	mocks.queue.length = 0;
	mocks.events.length = 0;
	mocks.put.mockReset();
	mocks.get.mockReset();
	mocks.row = {};
});
describe("artifact transaction, authority and storage fences", () => {
	it("denies unauthorized, archived, cross-project and quota inputs before reading bytes", async () => {
		const denied = context({ project: vi.fn(async () => fail(403, "Denied")) });
		await expect(post(request(), denied)).rejects.toMatchObject({
			status: 403,
		});
		expect(denied.body).not.toHaveBeenCalled();
		const archived = context({
			project: vi.fn(async () => ({
				archivedAt: new Date(),
			})) as unknown as Context["project"],
		});
		await expect(post(request(), archived)).rejects.toMatchObject({
			status: 409,
		});
		expect(archived.body).not.toHaveBeenCalled();
		for (const rows of [[[]], [sources, [], [{ count: 1000, bytes: 0 }]]]) {
			mocks.queue.push(...rows);
			const ctx = context();
			await expect(post(request(), ctx)).rejects.toBeTruthy();
			expect(ctx.body).not.toHaveBeenCalled();
			expect(mocks.put).not.toHaveBeenCalled();
		}
	});
	it("checks current authority before body, after body and at final locked commit", async () => {
		mocks.queue.push(...checkRows(), ...checkRows(), ...checkRows());
		const ctx = context();
		mocks.put.mockImplementation(async () => {
			expect(mocks.events).toHaveLength(3);
		});
		const response = await post(request(), ctx);
		expect(response?.status).toBe(201);
		expect(ctx.project).toHaveBeenCalledTimes(3);
		expect(mocks.put).toHaveBeenCalledTimes(1);
		expect(mocks.row).toMatchObject({
			projectId: id,
			revisionIds: [id, id2],
			digest,
			trust: { computationVerified: false, sourceBindingsVerified: true },
		});
		expect(await response?.json()).not.toHaveProperty("objectKey");
	});
	it("rejects changed replay metadata before body and does not write matching replays", async () => {
		const previous = {
			id: id2,
			digest,
			name: "report.html",
			kind: "report-html",
			tool: "compare",
			revisionIds: [id, id2],
			metadata: {},
			sizeBytes: body.byteLength,
			objectKey: "private/key",
		};
		mocks.queue.push(sources, [previous]);
		const ctx = context();
		expect((await post(request(), ctx))?.status).toBe(200);
		expect(mocks.put).not.toHaveBeenCalled();
		mocks.queue.push(sources, [{ ...previous, name: "different.html" }]);
		const changed = context();
		await expect(post(request(), changed)).rejects.toMatchObject({
			status: 409,
		});
		expect(changed.body).not.toHaveBeenCalled();
	});
	it("returns replay status when another artifact write commits after validation", async () => {
		const previous = {
			id: id2,
			digest,
			name: "report.html",
			kind: "report-html",
			tool: "compare",
			revisionIds: [id, id2],
			metadata: {},
			sizeBytes: body.byteLength,
		};
		mocks.queue.push(...checkRows(), ...checkRows(), sources, [previous]);
		const ctx = context();
		const response = await post(request(), ctx);
		expect(response?.status).toBe(200);
		expect(await response?.json()).toMatchObject({ id: id2, digest });
		expect(ctx.project).toHaveBeenCalledTimes(3);
		expect(mocks.put).not.toHaveBeenCalled();
		expect(ctx.audit).not.toHaveBeenCalled();
	});
	it("rejects changed body and reauthorization failure without objects; reconciles uncertain writes", async () => {
		mocks.queue.push(...checkRows());
		const bad = context({ body: vi.fn(async () => new Uint8Array([1])) });
		await expect(post(request(), bad)).rejects.toMatchObject({ status: 409 });
		expect(mocks.put).not.toHaveBeenCalled();
		mocks.queue.push(...checkRows());
		let calls = 0;
		const revoked = context({
			project: vi.fn(async () => {
				if (++calls > 1) fail(403, "Revoked");
				return { id, workspaceId: "workspace", archivedAt: null };
			}) as unknown as Context["project"],
		});
		await expect(post(request(), revoked)).rejects.toMatchObject({
			status: 403,
		});
		expect(mocks.put).not.toHaveBeenCalled();
		mocks.queue.push(...checkRows(), ...checkRows(), ...checkRows());
		const failed = context({
			audit: vi.fn(async () => {
				throw Error("lost transaction");
			}),
		});
		await expect(post(request(), failed)).rejects.toThrow();
		expect(failed.reconcileFailedUpload).toHaveBeenCalledWith(
			id,
			"private/artifact-key",
		);
	});
	it("reauthorizes downloads, refuses corrupt bytes and forces even HTML to sandboxed attachment", async () => {
		const row = {
			id: id2,
			projectId: id,
			objectKey: "private/key",
			name: "report.html",
			kind: "report-html",
			mime: "text/html",
			sizeBytes: body.byteLength,
			digest,
		} as typeof artifacts.$inferSelect;
		const r = new Request(`http://localhost/api/pdm/artifacts/${id2}/download`);
		const path = `/artifacts/${id2}/download`;
		const get = (ctx: Context) =>
			handleArtifactRoute(r, "actor", path, new URL(r.url), ctx);
		mocks.queue.push([row]);
		const denied = context({ project: vi.fn(async () => fail(403, "Denied")) });
		await expect(get(denied)).rejects.toMatchObject({ status: 403 });
		expect(mocks.get).not.toHaveBeenCalled();
		const object = (bytes: Uint8Array) => ({
			contentLength: bytes.byteLength,
			body: {
				transformToWebStream: () =>
					new ReadableStream({
						start(controller) {
							controller.enqueue(bytes);
							controller.close();
						},
					}),
			},
		});
		mocks.queue.push([row]);
		mocks.get.mockResolvedValue(object(new Uint8Array(body.length)));
		await expect(get(context())).rejects.toMatchObject({ status: 503 });
		mocks.queue.push([row]);
		mocks.get.mockResolvedValue(object(body));
		const response = await get(context());
		expect(response?.headers.get("content-type")).toBe(
			"application/octet-stream",
		);
		expect(response?.headers.get("content-disposition")).toContain(
			"attachment;",
		);
		expect(response?.headers.get("content-security-policy")).toContain(
			"sandbox",
		);
		if (!response) throw new Error("Missing download response");
		expect(new Uint8Array(await response.arrayBuffer())).toEqual(body);
	});
	it("refuses revocation while a verified artifact stream is awaiting bytes", async () => {
		const row = {
			id: id2,
			projectId: id,
			objectKey: "private/key",
			name: "report.html",
			sizeBytes: body.length,
			digest,
		};
		mocks.queue.push([row]);
		let revoked = false,
			calls = 0;
		const ctx = context({
			project: vi.fn(async () => {
				calls++;
				if (revoked) fail(403, "Revoked while reading");
				return { id, workspaceId: "workspace", archivedAt: null };
			}) as unknown as Context["project"],
		});
		let controller: ReadableStreamDefaultController<Uint8Array> | undefined;
		let signalStarted: () => void = () => {};
		const started = new Promise<void>((resolve) => {
			signalStarted = resolve;
		});
		mocks.get.mockImplementation(async () => ({
			contentLength: body.length,
			body: {
				transformToWebStream: () =>
					new ReadableStream({
						start(value) {
							controller = value;
							signalStarted();
						},
					}),
			},
		}));
		const request = new Request(
			`http://localhost/api/pdm/artifacts/${id2}/download`,
		);
		const pending = handleArtifactRoute(
			request,
			"actor",
			`/artifacts/${id2}/download`,
			new URL(request.url),
			ctx,
		);
		await started;
		expect(calls).toBe(1);
		revoked = true;
		if (!controller) throw new Error("Stream did not start");
		controller.enqueue(body);
		controller.close();
		await expect(pending).rejects.toMatchObject({ status: 403 });
		expect(calls).toBe(2);
	});
});
