import { z } from "zod";
export declare const entityIdSchema: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
export type EntityId = z.infer<typeof entityIdSchema>;
export declare const requestIdSchema: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
export type RequestId = z.infer<typeof requestIdSchema>;
export declare const modelIdSchema: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
export declare const meshIdSchema: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MeshId", "out">;
export declare const instanceIdSchema: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "InstanceId", "out">;
export declare const nodeIdSchema: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "NodeId", "out">;
export declare const methodIdSchema: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MethodId", "out">;
export declare const metricIdSchema: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MetricId", "out">;
export declare const regionIdSchema: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "RegionId", "out">;
export declare const markupIdSchema: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MarkupId", "out">;
export declare const findingIdSchema: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "FindingId", "out">;
export declare const savedViewIdSchema: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "SavedViewId", "out">;
export declare const figureIdSchema: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "FigureId", "out">;
export declare const reportIdSchema: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ReportId", "out">;
export type ModelId = z.infer<typeof modelIdSchema>;
export type MeshId = z.infer<typeof meshIdSchema>;
export type InstanceId = z.infer<typeof instanceIdSchema>;
export type NodeId = z.infer<typeof nodeIdSchema>;
export type MethodId = z.infer<typeof methodIdSchema>;
export type MetricId = z.infer<typeof metricIdSchema>;
export type RegionId = z.infer<typeof regionIdSchema>;
export type MarkupId = z.infer<typeof markupIdSchema>;
export type FindingId = z.infer<typeof findingIdSchema>;
export type SavedViewId = z.infer<typeof savedViewIdSchema>;
export type FigureId = z.infer<typeof figureIdSchema>;
export type ReportId = z.infer<typeof reportIdSchema>;
export declare const vec2Schema: z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>;
export type Vec2 = z.infer<typeof vec2Schema>;
export declare const vec3Schema: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
export type Vec3 = z.infer<typeof vec3Schema>;
/** Column-major affine matrix applied as p' = M * [x, y, z, 1]. */
export declare const affineTransformSchema: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
export type Mat4 = z.infer<typeof affineTransformSchema>;
export declare const sourceNormalizationTransformSchema: z.core.$ZodBranded<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>, "SourceNormalizationTransform", "out">;
export declare const rigidTransformSchema: z.core.$ZodBranded<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>, "RigidTransform", "out">;
export type AffineTransform = z.infer<typeof affineTransformSchema>;
export type SourceNormalizationTransform = z.infer<typeof sourceNormalizationTransformSchema>;
export type RigidTransform = z.infer<typeof rigidTransformSchema>;
export declare const IDENTITY_MAT4: Mat4;
export declare const planeSchema: z.ZodObject<{
    frame: z.ZodUnion<readonly [z.ZodObject<{
        kind: z.ZodLiteral<"comparison">;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"model">;
        modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
    }, z.core.$strict>]>;
    normal: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
    constantMillimetres: z.ZodNumber;
}, z.core.$strict>;
export type Plane = z.infer<typeof planeSchema>;
export declare const sourceUnitSchema: z.ZodEnum<{
    unknown: "unknown";
    micrometre: "micrometre";
    millimetre: "millimetre";
    centimetre: "centimetre";
    metre: "metre";
    inch: "inch";
    foot: "foot";
}>;
export type SourceUnit = z.infer<typeof sourceUnitSchema>;
export declare const resolvedSourceUnitSchema: z.ZodEnum<{
    micrometre: "micrometre";
    millimetre: "millimetre";
    centimetre: "centimetre";
    metre: "metre";
    inch: "inch";
    foot: "foot";
}>;
export declare const sourceAxisSchema: z.ZodEnum<{
    unknown: "unknown";
    "right-handed-z-up": "right-handed-z-up";
    "right-handed-y-up": "right-handed-y-up";
}>;
export type SourceAxis = z.infer<typeof sourceAxisSchema>;
export declare const resolvedSourceAxisSchema: z.ZodEnum<{
    "right-handed-z-up": "right-handed-z-up";
    "right-handed-y-up": "right-handed-y-up";
}>;
export declare const canonicalFrameSchema: z.ZodObject<{
    unit: z.ZodLiteral<"millimetre">;
    coordinateSystem: z.ZodLiteral<"right-handed-z-up">;
}, z.core.$strict>;
export type CanonicalFrame = z.infer<typeof canonicalFrameSchema>;
export declare const CANONICAL_FRAME: CanonicalFrame;
export declare const sha256DigestSchema: z.ZodObject<{
    algorithm: z.ZodLiteral<"sha256">;
    value: z.ZodString;
}, z.core.$strict>;
export type Sha256Digest = z.infer<typeof sha256DigestSchema>;
export type PortableJsonValue = null | boolean | number | string | PortableJsonValue[] | {
    [key: string]: PortableJsonValue;
};
export declare const PORTABLE_JSON_LIMITS: {
    readonly maxDepth: 128;
    readonly maxNodes: 100000;
    readonly maxStringLength: 1000000;
    readonly maxObjectKeys: 10000;
    readonly maxArrayLength: 100000;
    readonly maxKeyLength: 1024;
};
export declare function isPortableJson(value: unknown): value is PortableJsonValue;
export declare function assertPortableJson(value: unknown): asserts value is PortableJsonValue;
export declare const portableJsonSchema: z.ZodCustom<PortableJsonValue, PortableJsonValue>;
export declare const portableJsonObjectSchema: z.ZodCustom<Record<string, PortableJsonValue>, Record<string, PortableJsonValue>>;
export declare const boundedCountSchema: z.ZodNumber;
//# sourceMappingURL=primitives.d.ts.map