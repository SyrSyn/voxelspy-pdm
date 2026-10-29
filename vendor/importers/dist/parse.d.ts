export interface ParsedMesh {
    readonly positions: number[] | Float64Array;
    readonly indices: Uint32Array;
    readonly notes: string[];
    readonly polygonCount?: number;
    readonly ignoredDirectives?: readonly string[];
    readonly mergedSolidCount?: number;
}
export declare function parseFiniteDecimal(value: string, context: string): number;
export declare function decodeUtf8(bytes: Uint8Array, format: string): string;
export declare function linesOf(text: string): Generator<string>;
export declare function checkedTriangleCount(count: number, callerLimit: number, safetyLimit: number): void;
//# sourceMappingURL=parse.d.ts.map