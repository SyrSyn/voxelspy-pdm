import type { ResolvedSourceUnit } from "./normalize.js";
/** Already placed in the deliberately selected file frame. Internal writer adapter, not a second geometry pipeline. */
export interface ContainerGeometry {
    readonly vertexCount: number;
    readonly triangleCount: number;
    forEachVertex(visit: (x: number, y: number, z: number) => void): void;
    forEachTriangle(visit: (a: number, b: number, c: number) => void): void;
}
/** Static glTF2.0 triangle geometry. Every binary field is written explicitly little-endian. */
export declare function writeGltfContainer(geometry: ContainerGeometry, binary: boolean, maximumBytes: number): Uint8Array;
export declare function writeThreeMfContainer(geometry: ContainerGeometry, unit: ResolvedSourceUnit, maximumBytes: number): Uint8Array;
//# sourceMappingURL=export-containers.d.ts.map