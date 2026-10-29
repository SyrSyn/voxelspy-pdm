import type { ParsedMesh } from "./parse.js";
/** Exported for reuse by `src/export.ts`, which writes the same binary STL layout. */
export declare const BINARY_HEADER_BYTES = 84;
/** Exported for reuse by `src/export.ts`, which writes the same binary STL layout. */
export declare const BINARY_FACET_BYTES = 50;
export declare function parseStl(bytes: Uint8Array, triangleLimit: number, safetyTriangleLimit: number): ParsedMesh;
//# sourceMappingURL=stl.d.ts.map