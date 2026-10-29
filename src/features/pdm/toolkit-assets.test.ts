import { createHash } from "node:crypto";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const session = vi.hoisted(() => vi.fn());
vi.mock("#/lib/auth", () => ({ auth: { api: { getSession: session } } }));

import { serveToolkitAsset } from "./toolkit-assets.server";

describe("authenticated toolkit distribution", () => {
	let directory: string;
	const previous = process.env.PDM_TOOLKIT_DIRECTORY;
	beforeEach(async () => {
		directory = await mkdtemp(join(tmpdir(), "toolkit-assets-"));
		process.env.PDM_TOOLKIT_DIRECTORY = directory;
		session.mockResolvedValue({ user: { id: "fixture" } });
	});
	afterEach(async () => {
		if (previous === undefined) delete process.env.PDM_TOOLKIT_DIRECTORY;
		else process.env.PDM_TOOLKIT_DIRECTORY = previous;
		await rm(directory, { recursive: true, force: true });
	});
	async function asset(file: string, text: string) {
		await mkdir(join(directory, "workbench", "step"), { recursive: true });
		await writeFile(join(directory, "workbench", file), text);
		await writeFile(
			join(directory, "manifest.json"),
			JSON.stringify({
				schemaVersion: 1,
				toolkitCommit: "a".repeat(40),
				files: {
					[file]: {
						bytes: Buffer.byteLength(text),
						sha256: createHash("sha256").update(text).digest("hex"),
					},
				},
			}),
		);
	}
	it("denies anonymous access before inspecting any asset", async () => {
		session.mockResolvedValue(null);
		const response = await serveToolkitAsset(
			new Request("http://example.test/workbench/embed.html"),
		);
		expect(response.status).toBe(401);
		expect(response.headers.get("cache-control")).toContain("no-store");
	});
	it("serves only matching pinned bytes with a strict same-origin framing policy", async () => {
		await asset("embed.html", "<h1>Project tools</h1>");
		const response = await serveToolkitAsset(
			new Request("http://example.test/workbench/embed.html"),
		);
		expect(response.status).toBe(200);
		expect(await response.text()).toContain("Project tools");
		expect(response.headers.get("content-security-policy")).toContain(
			"frame-ancestors 'self'",
		);
		expect(response.headers.get("content-security-policy")).not.toContain(
			"unsafe-eval",
		);
		expect(response.headers.get("x-voxelspy-toolkit-commit")).toBe(
			"a".repeat(40),
		);
	});
	it("restricts the evaluation exception to the exact isolated kernel worker", async () => {
		await asset("step/occt.worker.js", "self.onmessage = () => {};\n");
		const response = await serveToolkitAsset(
			new Request("http://example.test/workbench/step/occt.worker.js"),
		);
		expect(response.status).toBe(200);
		expect(response.headers.get("content-security-policy")).toContain(
			"'unsafe-eval'",
		);
		expect(response.headers.get("content-security-policy")).toContain(
			"worker-src 'none'",
		);
	});
	it("fails closed on tampering and refuses files outside the distribution", async () => {
		await asset("embed.html", "original");
		await writeFile(join(directory, "workbench", "embed.html"), "tampered");
		expect(
			(
				await serveToolkitAsset(
					new Request("http://example.test/workbench/embed.html"),
				)
			).status,
		).toBe(503);
		expect(
			(
				await serveToolkitAsset(
					new Request("http://example.test/workbench/manifest.json"),
				)
			).status,
		).toBe(404);
		expect(
			(
				await serveToolkitAsset(
					new Request("http://example.test/workbench/%2fsecret"),
				)
			).status,
		).toBe(404);
		expect(
			(
				await serveToolkitAsset(
					new Request("http://example.test/workbench/__proto__"),
				)
			).status,
		).toBe(404);
	});
});
