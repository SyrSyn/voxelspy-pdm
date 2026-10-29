import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { Worker } from "node:worker_threads";
import {
	type ImportResult,
	importRequestSchema,
	importResultSchema,
} from "@voxelspy/contracts";

/** V8 heap limits do not cap WASM linear memory; the external deadline remains mandatory. */
export function importStepIsolated(
	input: unknown,
	options: { workerPath?: string; timeoutMs?: number } = {},
): Promise<ImportResult> {
	const parsed = importRequestSchema.safeParse(input);
	const refused = (message: string): ImportResult => ({
		contractVersion: 1,
		ok: false,
		code: "resource-limit",
		message,
		warnings: [],
	});
	if (!parsed.success || parsed.data.format !== "step")
		return Promise.resolve(refused("Invalid STEP worker input."));
	const timeoutMs = options.timeoutMs ?? 60_000;
	if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 60_000)
		throw new RangeError("Invalid STEP deadline.");
	return new Promise((resolveResult) => {
		let settled = false;
		let worker: Worker;
		const copy = parsed.data.bytes.slice();
		try {
			worker = new Worker(
				resolve(
					options.workerPath ??
						process.env.PDM_STEP_WORKER ??
						".output/step-import-worker.mjs",
				),
				{
					workerData: { ...parsed.data, bytes: copy },
					transferList: [copy.buffer],
					resourceLimits: { maxOldGenerationSizeMb: 512 },
				},
			);
		} catch {
			resolveResult(refused("STEP worker is unavailable."));
			return;
		}
		const finish = (result: ImportResult) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			void worker.terminate();
			resolveResult(result);
		};
		const timer = setTimeout(
			() =>
				finish(refused("STEP tessellation exceeded its wall-clock allowance.")),
			timeoutMs,
		);
		worker.once("message", (value: unknown) => {
			const result = importResultSchema.safeParse(value);
			if (
				result.success &&
				result.data.ok &&
				(result.data.model.id !== parsed.data.targetModelId ||
					result.data.model.provenance.sourceName !== parsed.data.sourceName ||
					result.data.model.provenance.sourceDigest?.value !==
						createHash("sha256").update(parsed.data.bytes).digest("hex"))
			) {
				finish(refused("STEP result does not match the requested source."));
				return;
			}
			finish(
				result.success
					? result.data
					: refused("STEP worker returned an invalid result."),
			);
		});
		worker.once("error", () => finish(refused("STEP worker failed.")));
		worker.once("exit", () =>
			finish(refused("STEP worker exited without a result.")),
		);
	});
}
