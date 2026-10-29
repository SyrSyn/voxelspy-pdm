import { sessionArchiveExchangeSchema, sessionArchivePreflightSchema, sessionLoadRequestSchema, type Report, type SessionArchiveLimits, type SessionBundle } from "@voxelspy/contracts";
export { SessionArchiveError } from "./error.js";
export type { SessionArchiveErrorCode } from "./error.js";
export { digestSessionResource } from "./digest.js";
export type SessionArchivePreflight = ReturnType<typeof sessionArchivePreflightSchema.parse>;
export type SessionLoadRequest = ReturnType<typeof sessionLoadRequestSchema.parse>;
export type SessionArchiveExchange = ReturnType<typeof sessionArchiveExchangeSchema.parse>;
export interface CreateSessionArchiveInput {
    report: Report;
    sourceModels: ReadonlyMap<string, Uint8Array>;
    limits: SessionArchiveLimits;
}
export interface CreatedSessionArchive {
    bytes: Uint8Array;
    bundle: SessionBundle;
    preflight: SessionArchivePreflight;
}
export interface OpenedSessionArchive {
    exchange: SessionArchiveExchange;
    resources: ReadonlyMap<string, Uint8Array>;
}
export declare function createSessionArchive(input: CreateSessionArchiveInput): Promise<CreatedSessionArchive>;
export declare function inspectSessionArchive(request: SessionLoadRequest): SessionArchivePreflight;
export declare function openSessionArchive(request: SessionLoadRequest): Promise<OpenedSessionArchive>;
//# sourceMappingURL=index.d.ts.map