import { z } from "zod";
export declare const warningSchema: z.ZodObject<{
    code: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    severity: z.ZodEnum<{
        error: "error";
        info: "info";
        warning: "warning";
    }>;
    message: z.ZodString;
    location: z.ZodOptional<z.ZodString>;
    details: z.ZodOptional<z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>>;
}, z.core.$strict>;
export type ContractWarning = z.infer<typeof warningSchema>;
export declare const tessellationProvenanceSchema: z.ZodObject<{
    adapterId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    adapterVersion: z.ZodString;
    parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
}, z.core.$strict>;
export declare const sourceResolutionSchema: z.ZodObject<{
    unit: z.ZodEnum<{
        embedded: "embedded";
        declared: "declared";
        user: "user";
    }>;
    axis: z.ZodEnum<{
        embedded: "embedded";
        declared: "declared";
        user: "user";
    }>;
}, z.core.$strict>;
export declare const geometryProvenanceSchema: z.ZodObject<{
    formatId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    importerId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    importerVersion: z.ZodString;
    sourceName: z.ZodString;
    sourceDigest: z.ZodOptional<z.ZodObject<{
        algorithm: z.ZodLiteral<"sha256">;
        value: z.ZodString;
    }, z.core.$strict>>;
    detectedSourceUnit: z.ZodEnum<{
        unknown: "unknown";
        micrometre: "micrometre";
        millimetre: "millimetre";
        centimetre: "centimetre";
        metre: "metre";
        inch: "inch";
        foot: "foot";
    }>;
    detectedSourceAxis: z.ZodEnum<{
        unknown: "unknown";
        "right-handed-z-up": "right-handed-z-up";
        "right-handed-y-up": "right-handed-y-up";
    }>;
    sourceUnit: z.ZodEnum<{
        micrometre: "micrometre";
        millimetre: "millimetre";
        centimetre: "centimetre";
        metre: "metre";
        inch: "inch";
        foot: "foot";
    }>;
    sourceAxis: z.ZodEnum<{
        "right-handed-z-up": "right-handed-z-up";
        "right-handed-y-up": "right-handed-y-up";
    }>;
    sourceResolution: z.ZodObject<{
        unit: z.ZodEnum<{
            embedded: "embedded";
            declared: "declared";
            user: "user";
        }>;
        axis: z.ZodEnum<{
            embedded: "embedded";
            declared: "declared";
            user: "user";
        }>;
    }, z.core.$strict>;
    appliedSourceToModel: z.core.$ZodBranded<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>, "SourceNormalizationTransform", "out">;
    tessellation: z.ZodOptional<z.ZodObject<{
        adapterId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        adapterVersion: z.ZodString;
        parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
    }, z.core.$strict>>;
    notes: z.ZodDefault<z.ZodArray<z.ZodString>>;
}, z.core.$strict>;
export type GeometryProvenance = z.infer<typeof geometryProvenanceSchema>;
/** Validation safety ceiling, not a release-support or performance claim. */
export declare const MAX_MESH_BUFFER_ELEMENTS = 50000000;
export declare const meshBufferSchema: z.ZodObject<{
    positions: z.ZodInstanceOf<Float64Array<ArrayBuffer>>;
    indices: z.ZodInstanceOf<Uint32Array<ArrayBuffer>>;
}, z.core.$strict>;
export type MeshBuffer = z.infer<typeof meshBufferSchema>;
export declare const meshRecordSchema: z.ZodObject<{
    id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MeshId", "out">;
    geometry: z.ZodObject<{
        positions: z.ZodInstanceOf<Float64Array<ArrayBuffer>>;
        indices: z.ZodInstanceOf<Uint32Array<ArrayBuffer>>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type MeshRecord = z.infer<typeof meshRecordSchema>;
export declare const assemblyNodeSchema: z.ZodObject<{
    id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "NodeId", "out">;
    name: z.ZodOptional<z.ZodString>;
    childIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "NodeId", "out">>;
    instanceIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "InstanceId", "out">>;
    localToParent: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
}, z.core.$strict>;
export type AssemblyNode = z.infer<typeof assemblyNodeSchema>;
export declare const modelPlacementSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    kind: z.ZodLiteral<"flat">;
    instances: z.ZodArray<z.ZodObject<{
        id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "InstanceId", "out">;
        meshId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MeshId", "out">;
        meshToModel: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
    }, z.core.$strict>>;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"hierarchy">;
    instances: z.ZodArray<z.ZodObject<{
        id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "InstanceId", "out">;
        meshId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MeshId", "out">;
        meshToNode: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
    }, z.core.$strict>>;
    rootIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "NodeId", "out">>;
    nodes: z.ZodArray<z.ZodObject<{
        id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "NodeId", "out">;
        name: z.ZodOptional<z.ZodString>;
        childIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "NodeId", "out">>;
        instanceIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "InstanceId", "out">>;
        localToParent: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
    }, z.core.$strict>>;
}, z.core.$strict>], "kind">;
export type ModelPlacement = z.infer<typeof modelPlacementSchema>;
export declare const normalizedModelSchema: z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
    frame: z.ZodObject<{
        unit: z.ZodLiteral<"millimetre">;
        coordinateSystem: z.ZodLiteral<"right-handed-z-up">;
    }, z.core.$strict>;
    meshes: z.ZodArray<z.ZodObject<{
        id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MeshId", "out">;
        geometry: z.ZodObject<{
            positions: z.ZodInstanceOf<Float64Array<ArrayBuffer>>;
            indices: z.ZodInstanceOf<Uint32Array<ArrayBuffer>>;
        }, z.core.$strict>;
    }, z.core.$strict>>;
    placement: z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"flat">;
        instances: z.ZodArray<z.ZodObject<{
            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "InstanceId", "out">;
            meshId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MeshId", "out">;
            meshToModel: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
        }, z.core.$strict>>;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"hierarchy">;
        instances: z.ZodArray<z.ZodObject<{
            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "InstanceId", "out">;
            meshId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MeshId", "out">;
            meshToNode: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
        }, z.core.$strict>>;
        rootIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "NodeId", "out">>;
        nodes: z.ZodArray<z.ZodObject<{
            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "NodeId", "out">;
            name: z.ZodOptional<z.ZodString>;
            childIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "NodeId", "out">>;
            instanceIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "InstanceId", "out">>;
            localToParent: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
        }, z.core.$strict>>;
    }, z.core.$strict>], "kind">;
    warnings: z.ZodArray<z.ZodObject<{
        code: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        severity: z.ZodEnum<{
            error: "error";
            info: "info";
            warning: "warning";
        }>;
        message: z.ZodString;
        location: z.ZodOptional<z.ZodString>;
        details: z.ZodOptional<z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>>;
    }, z.core.$strict>>;
    provenance: z.ZodObject<{
        formatId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        importerId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        importerVersion: z.ZodString;
        sourceName: z.ZodString;
        sourceDigest: z.ZodOptional<z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>>;
        detectedSourceUnit: z.ZodEnum<{
            unknown: "unknown";
            micrometre: "micrometre";
            millimetre: "millimetre";
            centimetre: "centimetre";
            metre: "metre";
            inch: "inch";
            foot: "foot";
        }>;
        detectedSourceAxis: z.ZodEnum<{
            unknown: "unknown";
            "right-handed-z-up": "right-handed-z-up";
            "right-handed-y-up": "right-handed-y-up";
        }>;
        sourceUnit: z.ZodEnum<{
            micrometre: "micrometre";
            millimetre: "millimetre";
            centimetre: "centimetre";
            metre: "metre";
            inch: "inch";
            foot: "foot";
        }>;
        sourceAxis: z.ZodEnum<{
            "right-handed-z-up": "right-handed-z-up";
            "right-handed-y-up": "right-handed-y-up";
        }>;
        sourceResolution: z.ZodObject<{
            unit: z.ZodEnum<{
                embedded: "embedded";
                declared: "declared";
                user: "user";
            }>;
            axis: z.ZodEnum<{
                embedded: "embedded";
                declared: "declared";
                user: "user";
            }>;
        }, z.core.$strict>;
        appliedSourceToModel: z.core.$ZodBranded<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>, "SourceNormalizationTransform", "out">;
        tessellation: z.ZodOptional<z.ZodObject<{
            adapterId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            adapterVersion: z.ZodString;
            parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
        }, z.core.$strict>>;
        notes: z.ZodDefault<z.ZodArray<z.ZodString>>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type NormalizedModel = z.infer<typeof normalizedModelSchema>;
//# sourceMappingURL=geometry.d.ts.map