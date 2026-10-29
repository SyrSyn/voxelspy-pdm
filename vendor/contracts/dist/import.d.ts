import { z } from "zod";
export declare const formatIdSchema: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "FormatId", "out">;
export type FormatId = z.infer<typeof formatIdSchema>;
export declare const importLimitsSchema: z.ZodObject<{
    inputBytes: z.ZodNumber;
    triangleCount: z.ZodNumber;
    archive: z.ZodOptional<z.ZodObject<{
        entryCount: z.ZodNumber;
        entryBytes: z.ZodNumber;
        expandedBytes: z.ZodNumber;
        compressionRatio: z.ZodNumber;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type ImportLimits = z.infer<typeof importLimitsSchema>;
export declare const importOptionsSchema: z.ZodObject<{
    declaredUnit: z.ZodOptional<z.ZodEnum<{
        micrometre: "micrometre";
        millimetre: "millimetre";
        centimetre: "centimetre";
        metre: "metre";
        inch: "inch";
        foot: "foot";
    }>>;
    declaredAxis: z.ZodOptional<z.ZodEnum<{
        "right-handed-z-up": "right-handed-z-up";
        "right-handed-y-up": "right-handed-y-up";
    }>>;
    userUnit: z.ZodOptional<z.ZodEnum<{
        micrometre: "micrometre";
        millimetre: "millimetre";
        centimetre: "centimetre";
        metre: "metre";
        inch: "inch";
        foot: "foot";
    }>>;
    userAxis: z.ZodOptional<z.ZodEnum<{
        "right-handed-z-up": "right-handed-z-up";
        "right-handed-y-up": "right-handed-y-up";
    }>>;
    limits: z.ZodObject<{
        inputBytes: z.ZodNumber;
        triangleCount: z.ZodNumber;
        archive: z.ZodOptional<z.ZodObject<{
            entryCount: z.ZodNumber;
            entryBytes: z.ZodNumber;
            expandedBytes: z.ZodNumber;
            compressionRatio: z.ZodNumber;
        }, z.core.$strict>>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type ImportOptions = z.infer<typeof importOptionsSchema>;
export declare const importerDescriptorSchema: z.ZodObject<{
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    version: z.ZodString;
    formats: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "FormatId", "out">>;
    mediaTypes: z.ZodArray<z.ZodString>;
    extensions: z.ZodArray<z.ZodString>;
    capabilities: z.ZodObject<{
        assemblies: z.ZodBoolean;
        tessellationProvenance: z.ZodBoolean;
        externalResources: z.ZodBoolean;
    }, z.core.$strict>;
}, z.core.$strict>;
export type ImporterDescriptor = z.infer<typeof importerDescriptorSchema>;
export declare const importRequestSchema: z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    targetModelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
    format: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "FormatId", "out">;
    sourceName: z.ZodString;
    bytes: z.ZodInstanceOf<Uint8Array<ArrayBuffer>>;
    options: z.ZodObject<{
        declaredUnit: z.ZodOptional<z.ZodEnum<{
            micrometre: "micrometre";
            millimetre: "millimetre";
            centimetre: "centimetre";
            metre: "metre";
            inch: "inch";
            foot: "foot";
        }>>;
        declaredAxis: z.ZodOptional<z.ZodEnum<{
            "right-handed-z-up": "right-handed-z-up";
            "right-handed-y-up": "right-handed-y-up";
        }>>;
        userUnit: z.ZodOptional<z.ZodEnum<{
            micrometre: "micrometre";
            millimetre: "millimetre";
            centimetre: "centimetre";
            metre: "metre";
            inch: "inch";
            foot: "foot";
        }>>;
        userAxis: z.ZodOptional<z.ZodEnum<{
            "right-handed-z-up": "right-handed-z-up";
            "right-handed-y-up": "right-handed-y-up";
        }>>;
        limits: z.ZodObject<{
            inputBytes: z.ZodNumber;
            triangleCount: z.ZodNumber;
            archive: z.ZodOptional<z.ZodObject<{
                entryCount: z.ZodNumber;
                entryBytes: z.ZodNumber;
                expandedBytes: z.ZodNumber;
                compressionRatio: z.ZodNumber;
            }, z.core.$strict>>;
        }, z.core.$strict>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type ImportRequest = z.infer<typeof importRequestSchema>;
export declare const importFailureCodeSchema: z.ZodEnum<{
    "invalid-input": "invalid-input";
    "unsupported-input": "unsupported-input";
    "unsafe-archive": "unsafe-archive";
    "resource-limit": "resource-limit";
    "needs-input": "needs-input";
}>;
export declare const importResultSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    ok: z.ZodLiteral<true>;
    model: z.ZodObject<{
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
}, z.core.$strict>, z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    ok: z.ZodLiteral<false>;
    code: z.ZodEnum<{
        "invalid-input": "invalid-input";
        "unsupported-input": "unsupported-input";
        "unsafe-archive": "unsafe-archive";
        "resource-limit": "resource-limit";
        "needs-input": "needs-input";
    }>;
    message: z.ZodString;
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
}, z.core.$strict>], "ok">;
export type ImportResult = z.infer<typeof importResultSchema>;
export declare const importExchangeSchema: z.ZodObject<{
    request: z.ZodObject<{
        contractVersion: z.ZodLiteral<1>;
        targetModelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
        format: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "FormatId", "out">;
        sourceName: z.ZodString;
        bytes: z.ZodInstanceOf<Uint8Array<ArrayBuffer>>;
        options: z.ZodObject<{
            declaredUnit: z.ZodOptional<z.ZodEnum<{
                micrometre: "micrometre";
                millimetre: "millimetre";
                centimetre: "centimetre";
                metre: "metre";
                inch: "inch";
                foot: "foot";
            }>>;
            declaredAxis: z.ZodOptional<z.ZodEnum<{
                "right-handed-z-up": "right-handed-z-up";
                "right-handed-y-up": "right-handed-y-up";
            }>>;
            userUnit: z.ZodOptional<z.ZodEnum<{
                micrometre: "micrometre";
                millimetre: "millimetre";
                centimetre: "centimetre";
                metre: "metre";
                inch: "inch";
                foot: "foot";
            }>>;
            userAxis: z.ZodOptional<z.ZodEnum<{
                "right-handed-z-up": "right-handed-z-up";
                "right-handed-y-up": "right-handed-y-up";
            }>>;
            limits: z.ZodObject<{
                inputBytes: z.ZodNumber;
                triangleCount: z.ZodNumber;
                archive: z.ZodOptional<z.ZodObject<{
                    entryCount: z.ZodNumber;
                    entryBytes: z.ZodNumber;
                    expandedBytes: z.ZodNumber;
                    compressionRatio: z.ZodNumber;
                }, z.core.$strict>>;
            }, z.core.$strict>;
        }, z.core.$strict>;
    }, z.core.$strict>;
    result: z.ZodDiscriminatedUnion<[z.ZodObject<{
        contractVersion: z.ZodLiteral<1>;
        ok: z.ZodLiteral<true>;
        model: z.ZodObject<{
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
    }, z.core.$strict>, z.ZodObject<{
        contractVersion: z.ZodLiteral<1>;
        ok: z.ZodLiteral<false>;
        code: z.ZodEnum<{
            "invalid-input": "invalid-input";
            "unsupported-input": "unsupported-input";
            "unsafe-archive": "unsafe-archive";
            "resource-limit": "resource-limit";
            "needs-input": "needs-input";
        }>;
        message: z.ZodString;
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
    }, z.core.$strict>], "ok">;
}, z.core.$strict>;
//# sourceMappingURL=import.d.ts.map