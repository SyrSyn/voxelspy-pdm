import type { Mat4 } from "@voxelspy/contracts";
export interface ParsedGltfMesh {
    readonly id: string;
    readonly positions: Float64Array;
    readonly indices: Uint32Array;
}
export interface ParsedGltfNode {
    readonly id: string;
    readonly childIds: readonly string[];
    readonly instanceIds: readonly string[];
    /** Node-authored TRS/matrix transform, unmodified from the source file's own unit/axis convention. */
    readonly localToParent: Mat4;
}
export interface ParsedGltfInstance {
    readonly id: string;
    readonly meshId: string;
}
/**
 * The result of reading a glTF/GLB document's static mesh geometry. Frame
 * resolution (unit/axis) and final `NormalizedModel` assembly are the
 * caller's job (`src/index.ts`'s `createGltfModel`) -- this module only
 * reads bytes the file itself provides, at face value, in the file's own
 * (unscaled) units.
 */
export interface ParsedGltf {
    readonly meshes: readonly ParsedGltfMesh[];
    readonly nodes: readonly ParsedGltfNode[];
    readonly sceneRootIds: readonly string[];
    readonly instances: readonly ParsedGltfInstance[];
    /** Attribute names (other than `POSITION`) encountered but not evaluated, e.g. `NORMAL`, `TEXCOORD_0`. */
    readonly ignoredAttributes: readonly string[];
    readonly ignoredMaterialCount: number;
    readonly ignoredTextureCount: number;
    readonly ignoredImageCount: number;
    readonly ignoredSamplerCount: number;
    readonly ignoredCameraCount: number;
    /** `extensionsUsed` entries (never `extensionsRequired` -- any of those fails the whole import). */
    readonly ignoredExtensions: readonly string[];
}
export declare function parseGltf(bytes: Uint8Array, containerFormat: "gltf" | "glb", triangleLimit: number, safetyTriangleLimit: number, safetyVertexLimit: number): ParsedGltf;
//# sourceMappingURL=gltf.d.ts.map