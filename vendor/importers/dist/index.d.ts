import { type ImportResult } from "@voxelspy/contracts";
import { type StepRuntime } from "./step.js";
export { exportModel, formatNumber, EXPORTER_SAFETY_LIMITS, type ExportFormat, type ExportGeometryCounts, type ExportOptions, type ExportResult, } from "./export.js";
export { ExportInputError, ExportResourceLimitError, ExportUnsupportedTargetError, UnsafeArchiveError, UnsupportedInputError, } from "./errors.js";
export declare const IMPORTER_SAFETY_LIMITS: Readonly<{
    inputBytes: number;
    triangleCount: 500000;
    vertexCount: 1500000;
    archive: Readonly<{
        entryCount: 512;
        entryBytes: number;
        expandedBytes: number;
        compressionRatio: 300;
    }>;
    threeMfXml: Readonly<{
        maxDepth: 64;
        maxNodes: 200000;
        maxAttributesPerElement: 64;
        maxAttributeValueLength: 1000000;
    }>;
    threeMfHierarchyNodes: 50000;
}>;
export declare const importerDescriptor: {
    id: string & import("zod").$brand<"EntityId">;
    version: string;
    formats: (string & import("zod").$brand<"EntityId"> & import("zod").$brand<"FormatId">)[];
    mediaTypes: string[];
    extensions: string[];
    capabilities: {
        assemblies: boolean;
        tessellationProvenance: boolean;
        externalResources: boolean;
    };
};
export declare function importModel(input: unknown, runtime?: {
    readonly stepRuntime?: StepRuntime;
}): Promise<ImportResult>;
/**
 * Every format this package can read. Consumers should name this type rather
 * than restating the list, so adding a format widens them automatically
 * instead of leaving a stale literal union behind.
 */
export type SupportedFormat = "stl" | "obj" | "gltf" | "glb" | "3mf" | "step";
export declare function inferFormat(sourceName: string): SupportedFormat | undefined;
//# sourceMappingURL=index.d.ts.map