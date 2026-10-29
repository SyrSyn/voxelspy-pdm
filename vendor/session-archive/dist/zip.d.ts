import { sessionArchivePreflightSchema, type SessionArchiveLimits } from "@voxelspy/contracts/session";
interface DirectoryEntry {
    path: string;
    crc32: number;
    compressedBytes: number;
    expandedBytes: number;
    localOffset: number;
    dataOffset: number;
}
type SessionArchivePreflight = ReturnType<typeof sessionArchivePreflightSchema.parse>;
export declare function createStoredZip(files: ReadonlyMap<string, Uint8Array>): Uint8Array;
export declare function inspectStoredZip(bytes: Uint8Array, limits: SessionArchiveLimits): {
    preflight: SessionArchivePreflight;
    entries: readonly DirectoryEntry[];
};
export declare function extractStoredZip(bytes: Uint8Array, entries: readonly DirectoryEntry[]): ReadonlyMap<string, Uint8Array>;
export declare function crc32(bytes: Uint8Array): number;
export declare function checkedAdd(left: number, right: number): number;
export {};
//# sourceMappingURL=zip.d.ts.map