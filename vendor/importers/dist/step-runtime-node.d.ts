import { type StepRuntime } from "./step.js";
/** Explicit Node-only opt-in. WASM asset bytes must be provided by the caller; no implicit asset fetch. */
export declare function createNodeStepRuntime(options: {
    readonly wasmBinary: Uint8Array;
}): Promise<StepRuntime>;
//# sourceMappingURL=step-runtime-node.d.ts.map