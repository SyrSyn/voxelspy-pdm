import { type ImportRequest, type NormalizedModel, type SourceAxis, type SourceUnit } from "@voxelspy/contracts";
export declare const STEP_RUNTIME_METADATA: Readonly<{
    adapter: "occt-import-js";
    version: "0.0.23";
    occtVersion: "7.6.1";
    adapterSourceCommit: "c2148e54b456b571238d35cac037d304053d64b2";
    occtSourceCommit: "d2abb6d844231cb8f29be6894440874a4700e4a5";
    wasmSha256: "33391fc9d94ea5c869a6718488bf0a9a464222bac9bdc764dfe1690cef281952";
    runtimeHeapCeilingBytes: number;
}>;
export declare const STEP_SAFETY_LIMITS: Readonly<{
    inputBytes: number;
    entities: 200000;
    statementCharacters: 1000000;
    nesting: 64;
    hierarchyNodes: 50000;
}>;
export interface StepTessellationParameters {
    readonly linearUnit: "millimeter" | "centimeter" | "meter" | "inch" | "foot";
    readonly linearDeflectionType: "absolute_value";
    readonly linearDeflection: number;
    readonly angularDeflection: number;
}
/** Caller-owned worker timeout or memory refusal, mapped to resource-limit by importModel. */
export declare class StepRuntimeResourceLimitError extends RangeError {
    constructor(message: string);
}
export interface StepRuntime {
    readonly version: "0.0.23";
    readonly occtVersion: "7.6.1";
    readStepFile(bytes: Uint8Array, parameters: StepTessellationParameters): unknown | Promise<unknown>;
}
export interface StepResolvedFrame {
    readonly unit: Exclude<SourceUnit, "unknown">;
    readonly axis: Exclude<SourceAxis, "unknown">;
    readonly unitOrigin: "embedded" | "declared" | "user";
    readonly axisOrigin: "embedded" | "declared" | "user";
    readonly detectedUnit: SourceUnit;
    readonly detectedAxis: SourceAxis;
}
type Unit = Exclude<SourceUnit, "unknown">;
/** Resolve only units assigned to representation contexts; conversion base units are not mistaken for mixed contexts. */
export declare function detectStepSourceUnit(bytes: Uint8Array): Unit;
/** Convert only a caller-supplied trusted runtime result; the parser never loads code, assets or models. */
export declare function importStepModel(request: ImportRequest, frame: StepResolvedFrame, runtime: StepRuntime, limits: {
    triangleCount: number;
    vertexCount: number;
}): Promise<NormalizedModel>;
export {};
//# sourceMappingURL=step.d.ts.map