import { STEP_RUNTIME_METADATA } from "./step.js";
/** Explicit Node-only opt-in. WASM asset bytes must be provided by the caller; no implicit asset fetch. */
export async function createNodeStepRuntime(options) {
    const binary = Uint8Array.from(options.wasmBinary);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", binary.buffer);
    const hex = [...new Uint8Array(digest)]
        .map((v) => v.toString(16).padStart(2, "0"))
        .join("");
    if (hex !== STEP_RUNTIME_METADATA.wasmSha256)
        throw new TypeError("STEP WASM does not match the qualified occt-import-js 0.0.23 binary.");
    // A variable specifier keeps this optional CJS runtime outside browser entry bundles.
    const specifier = "occt-import-js";
    const imported = (await import(specifier));
    if (typeof imported.default !== "function")
        throw new TypeError("STEP runtime factory is unavailable.");
    const factory = imported.default;
    const module = await factory({
        wasmBinary: binary,
        print: () => { },
        printErr: () => { },
    });
    return {
        version: "0.0.23",
        occtVersion: "7.6.1",
        readStepFile: (bytes, parameters) => module.ReadStepFile(bytes, parameters),
    };
}
