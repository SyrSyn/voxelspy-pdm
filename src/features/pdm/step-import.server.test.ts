import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { importStepIsolated } from "./step-import.server";

const input = () => ({
	contractVersion: 1,
	targetModelId: "model.step",
	sourceName: "part.step",
	format: "step",
	bytes: new TextEncoder().encode("malformed"),
	options: {
		declaredAxis: "right-handed-z-up",
		limits: { inputBytes: 33554432, triangleCount: 500000 },
	},
});
describe("isolated STEP worker boundary", () => {
	it("refuses malformed input before starting a worker", async () => {
		expect(await importStepIsolated({})).toMatchObject({
			ok: false,
			code: "resource-limit",
		});
	});
	it("validates responses and recovers after deadline, crash and malformed output", async () => {
		const directory = await mkdtemp(join(tmpdir(), "pdm-step-test-"));
		try {
			const workerPath = join(directory, "worker.mjs");
			for (const program of [
				"setInterval(()=>{},1000)",
				'throw Error("crash")',
				'import {parentPort} from "node:worker_threads";parentPort.postMessage({ok:true})',
			]) {
				await writeFile(workerPath, program);
				expect(
					await importStepIsolated(input(), { workerPath, timeoutMs: 100 }),
				).toMatchObject({ ok: false, code: "resource-limit" });
			}
			await writeFile(
				workerPath,
				'import {parentPort} from "node:worker_threads";parentPort.postMessage({contractVersion:1,ok:false,code:"invalid-input",message:"Malformed STEP",warnings:[]})',
			);
			expect(
				await importStepIsolated(input(), { workerPath, timeoutMs: 1000 }),
			).toMatchObject({ ok: false, code: "invalid-input" });
			expect(() =>
				importStepIsolated(input(), { workerPath, timeoutMs: 60001 }),
			).toThrow();
		} finally {
			await rm(directory, { recursive: true, force: true });
		}
	});
});
