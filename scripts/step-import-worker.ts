import { parentPort, workerData } from "node:worker_threads";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { importModel } from "@voxelspy/importers";
import { createNodeStepRuntime } from "@voxelspy/importers/step-runtime-node";
try {
	const require = createRequire(import.meta.url);
	const wasmBinary = await readFile(process.env.PDM_STEP_WASM ?? join(dirname(require.resolve("occt-import-js")), "occt-import-js.wasm"));
	// The factory verifies the exact reviewed WASM digest before native initialization.
	const stepRuntime = await createNodeStepRuntime({wasmBinary});
	parentPort?.postMessage(await importModel(workerData, {stepRuntime}));
} catch {
	parentPort?.postMessage({contractVersion:1,ok:false,code:"unsupported-input",message:"The qualified STEP runtime is unavailable or failed integrity verification.",warnings:[]});
}
