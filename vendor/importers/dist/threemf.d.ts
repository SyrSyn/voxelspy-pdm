import type { Mat4, SourceUnit } from "@voxelspy/contracts";
import { type ArchiveSafetyLimits } from "./zip.js";
import { type XmlSafetyLimits } from "./xml.js";
export interface ParsedThreeMfMesh {
    readonly id: string;
    readonly positions: Float64Array;
    readonly indices: Uint32Array;
}
export interface ParsedThreeMfNode {
    readonly id: string;
    readonly childIds: readonly string[];
    readonly instanceIds: readonly string[];
    readonly localToParent: Mat4;
}
export interface ParsedThreeMfInstance {
    readonly id: string;
    readonly meshId: string;
}
export interface ParsedThreeMf {
    readonly meshes: readonly ParsedThreeMfMesh[];
    readonly nodes: readonly ParsedThreeMfNode[];
    /** Children of the synthetic frame node: one per `<build><item>`, in document order. */
    readonly itemRootIds: readonly string[];
    readonly instances: readonly ParsedThreeMfInstance[];
    /** The `<model unit="...">` value (or its spec default), resolved to this package's unit vocabulary. */
    readonly detectedUnit: Exclude<SourceUnit, "unknown">;
    readonly ignoredMetadataCount: number;
    readonly ignoredMaterialCount: number;
    readonly ignoredThumbnailCount: number;
    readonly ignoredLabelCount: number;
    readonly ignoredResourceElements: readonly string[];
    readonly ignoredExtensionNamespaces: readonly string[];
    readonly recommendedExtensions: readonly string[];
    readonly unreferencedObjectCount: number;
}
export interface ThreeMfParseLimits {
    readonly archive: ArchiveSafetyLimits;
    readonly xml: XmlSafetyLimits;
    readonly triangleLimit: number;
    readonly safetyTriangleLimit: number;
    readonly safetyVertexLimit: number;
    readonly hierarchyNodeLimit: number;
}
export declare function parseThreeMf(bytes: Uint8Array, limits: ThreeMfParseLimits): Promise<ParsedThreeMf>;
//# sourceMappingURL=threemf.d.ts.map