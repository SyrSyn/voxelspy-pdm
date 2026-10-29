declare const METHOD_STORED = 0;
declare const METHOD_DEFLATE = 8;
export interface ArchiveSafetyLimits {
    /** Maximum number of ZIP entries. */
    readonly entryCount: number;
    /** Maximum decompressed byte size of any single entry. */
    readonly entryBytes: number;
    /** Maximum decompressed byte size summed across every entry read. */
    readonly expandedBytes: number;
    /** Maximum allowed (decompressed / compressed) ratio for any single entry. */
    readonly compressionRatio: number;
}
export interface ZipEntry {
    readonly path: string;
    readonly method: typeof METHOD_STORED | typeof METHOD_DEFLATE;
    readonly crc32: number;
    readonly compressedBytes: number;
    readonly expandedBytes: number;
    readonly dataOffset: number;
}
export interface ZipArchive {
    readonly entries: readonly ZipEntry[];
    readonly byName: ReadonlyMap<string, ZipEntry>;
}
/**
 * Reads and defensively validates a ZIP central directory. Returns entry
 * metadata only -- no payload is decompressed or even sliced here, so this
 * function's cost is independent of any entry's (declared) expanded size.
 */
export declare function readZipCentralDirectory(bytes: Uint8Array, limits: ArchiveSafetyLimits): ZipArchive;
/**
 * Reads one ZIP entry's payload, decompressing it if necessary, bounded by
 * `limits` and `aggregate` (a running total shared across every entry read
 * from the same archive). Output is verified against the entry's CRC-32.
 *
 * Decompression safety: see `inflateRawBounded` below for how expansion is
 * bounded incrementally rather than after the fact.
 */
export declare function readZipEntry(bytes: Uint8Array, entry: ZipEntry, limits: ArchiveSafetyLimits, aggregate: {
    consumedBytes: number;
}): Promise<Uint8Array>;
export {};
//# sourceMappingURL=zip.d.ts.map