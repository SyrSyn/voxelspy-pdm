import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { boxStl } from "../../../e2e/fixtures/models";

const state = vi.hoisted(() => ({
	rows: [] as unknown[][],
	get: vi.fn(),
	revoked: false,
	authorizations: 0,
	activeTransactions: 0,
}));
vi.mock("#/db", () => ({
	db: {
		transaction: async (run: (tx: unknown) => unknown) => {
			state.activeTransactions++;
			try {
				return await run({
					select: () => ({
						from: () => {
							const value = state.rows.shift();
							if (!value) throw new Error("Unexpected SQL read");
							const builder = {
								where: () => builder,
								limit: () => builder,
								for: () => builder,
								// biome-ignore lint/suspicious/noThenProperty: Drizzle query builders are awaitable.
								then: (resolve: (value: unknown[]) => unknown) =>
									Promise.resolve(value).then(resolve),
							};
							return builder;
						},
					}),
				});
			} finally {
				state.activeTransactions--;
			}
		},
	},
}));
vi.mock("#/env", () => ({ env: { APP_BASE_URL: "http://localhost" } }));
vi.mock("#/lib/auth", () => ({
	auth: {
		api: {
			getSession: async () => ({
				user: { id: "owner", name: "Owner", email: "owner@example.invalid" },
			}),
		},
	},
}));
vi.mock("#/integrations/storage/storage.server", () => ({
	getStorage: () => ({ getObject: state.get }),
}));
vi.mock("#/integrations/organizations/organizations.server", () => ({
	setOrganizationTransactionBounds: async () => {},
	resolveTenantContext: async () => {
		state.authorizations++;
		if (state.revoked)
			throw Object.assign(new Error("Membership revoked"), {
				code: "no-grant",
			});
		return { scope: { kind: "tenant", id: "workspace" } };
	},
}));
vi.mock("./policy.server", () => ({
	pdmPolicy: { requirePermissionInTransaction: async () => {} },
}));
vi.mock("#/integrations/audit-log/audit.server", () => ({
	appendAuditEvent: async () => {},
	createAuditActor: () => ({}),
	createAuditSubject: () => ({}),
}));
vi.mock("./artifact-http.server", () => ({
	handleArtifactRoute: async () => undefined,
	publicArtifact: (value: unknown) => value,
}));

import { handlePdm } from "./http.server";

const id = "00000000-0000-4000-8000-000000000001";
const bytes = new TextEncoder().encode("private immutable source");
const revision = {
	id,
	projectId: id,
	objectKey: "private/source",
	sourceName: "source.stl",
	format: "stl",
	sizeBytes: bytes.length,
	digest: createHash("sha256").update(bytes).digest("hex"),
};
const project = { id, workspaceId: "workspace", archivedAt: null };
const request = () =>
	new Request(`http://localhost/api/pdm/revisions/${id}/download`);
beforeEach(() => {
	state.rows.length = 0;
	state.revoked = false;
	state.authorizations = 0;
	state.activeTransactions = 0;
	state.get.mockReset();
});
describe("revision download final authority fence", () => {
	it("refuses revocation committed during the provider read without holding a DB lock over the network", async () => {
		state.rows.push([revision], [project], [project]);
		let releaseRead: () => void = () => {};
		const readGate = new Promise<void>((resolve) => {
			releaseRead = resolve;
		});
		let readStarted: () => void = () => {};
		const started = new Promise<void>((resolve) => {
			readStarted = resolve;
		});
		state.get.mockImplementation(async () => {
			expect(state.authorizations).toBe(1);
			expect(state.activeTransactions).toBe(0);
			readStarted();
			await readGate;
			return {
				contentLength: bytes.length,
				body: {
					transformToWebStream: () =>
						new ReadableStream({
							start(controller) {
								controller.enqueue(bytes);
								controller.close();
							},
						}),
				},
			};
		});
		const pending = handlePdm(request());
		await started;
		state.revoked = true;
		releaseRead();
		const response = await pending;
		expect(response.status).toBe(403);
		expect(await response.text()).not.toContain("private immutable source");
		expect(state.authorizations).toBe(2);
	});
	it("returns valid source bytes after both authorizations and denies already revoked membership before storage", async () => {
		state.rows.push([revision], [project], [project]);
		state.get.mockResolvedValue({
			contentLength: bytes.length,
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
		const valid = await handlePdm(request());
		expect(valid.status).toBe(200);
		expect(new Uint8Array(await valid.arrayBuffer())).toEqual(bytes);
		expect(state.authorizations).toBe(2);
		state.rows.push([revision], [project]);
		state.revoked = true;
		state.get.mockClear();
		expect((await handlePdm(request())).status).toBe(403);
		expect(state.get).not.toHaveBeenCalled();
	});
});

describe("revision upload replay status", () => {
	it("returns replay status when another revision write commits during import", async () => {
		const model = boxStl([0, 0, 0], [10, 10, 10]);
		const digest = createHash("sha256").update(model).digest("hex");
		const previous = {
			...revision,
			digest,
			parentId: null,
			sizeBytes: Buffer.byteLength(model),
			provenance: {
				sourceResolution: { unit: "declared", axis: "declared" },
				sourceUnit: "millimetre",
				sourceAxis: "right-handed-z-up",
			},
		};
		state.rows.push(
			[project],
			[],
			[{ count: 0, bytes: 0 }],
			[project],
			[previous],
		);
		const response = await handlePdm(
			new Request(`http://localhost/api/pdm/revisions?projectId=${id}`, {
				method: "POST",
				headers: {
					origin: "http://localhost",
					"x-request-key": id,
					"x-expected-digest": digest,
					"x-model-name": previous.sourceName,
				},
				body: model,
			}),
		);
		expect(response.status).toBe(200);
		expect(await response.json()).toMatchObject({
			id,
			digest,
			sizeBytes: previous.sizeBytes,
		});
		expect(state.authorizations).toBe(2);
		expect(state.rows).toHaveLength(0);
	});
});
