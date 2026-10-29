import { z } from "zod";
/** Optional same-origin parent bridge. This carries no authentication authority. */
export declare const hostedToolSchema: z.ZodEnum<{
    compare: "compare";
    inspect: "inspect";
    "mesh-health": "mesh-health";
    "measure-section": "measure-section";
    "clearance-fit": "clearance-fit";
    printability: "printability";
    "file-forensics": "file-forensics";
    convert: "convert";
}>;
export type HostedTool = z.infer<typeof hostedToolSchema>;
export declare const HOSTED_LIMITS: {
    readonly sourceBytes: number;
    readonly evidenceBytes: number;
    readonly reportBytes: number;
    readonly convertedBytes: number;
    readonly sessionBytes: number;
};
export declare const hostedSourceSchema: z.ZodObject<{
    revisionId: z.ZodString;
    digest: z.ZodString;
    name: z.ZodString;
    bytes: z.ZodInstanceOf<ArrayBuffer>;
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
export declare const hostedLoadSchema: z.ZodObject<{
    type: z.ZodLiteral<"voxelspy:load">;
    version: z.ZodLiteral<1>;
    requestId: z.ZodString;
    sources: z.ZodArray<z.ZodObject<{
        revisionId: z.ZodString;
        digest: z.ZodString;
        name: z.ZodString;
        bytes: z.ZodInstanceOf<ArrayBuffer>;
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
    }, z.core.$strict>>;
    session: z.ZodOptional<z.ZodInstanceOf<ArrayBuffer>>;
}, z.core.$strict>;
export type HostedLoad = z.infer<typeof hostedLoadSchema>;
export declare const hostedReadySchema: z.ZodObject<{
    type: z.ZodLiteral<"voxelspy:ready">;
    version: z.ZodLiteral<1>;
}, z.core.$strict>;
export declare const hostedExportSchema: z.ZodObject<{
    format: z.ZodEnum<{
        "3mf": "3mf";
        "stl-binary": "stl-binary";
        "stl-ascii": "stl-ascii";
        obj: "obj";
        gltf: "gltf";
        glb: "glb";
    }>;
    targetUnit: z.ZodEnum<{
        micrometre: "micrometre";
        millimetre: "millimetre";
        centimetre: "centimetre";
        metre: "metre";
        inch: "inch";
        foot: "foot";
    }>;
    targetAxis: z.ZodEnum<{
        "right-handed-z-up": "right-handed-z-up";
        "right-handed-y-up": "right-handed-y-up";
    }>;
}, z.core.$strict>;
export declare const hostedArtifactSchema: z.ZodObject<{
    type: z.ZodLiteral<"voxelspy:artifact">;
    version: z.ZodLiteral<1>;
    requestId: z.ZodString;
    artifactId: z.ZodString;
    tool: z.ZodEnum<{
        compare: "compare";
        inspect: "inspect";
        "mesh-health": "mesh-health";
        "measure-section": "measure-section";
        "clearance-fit": "clearance-fit";
        printability: "printability";
        "file-forensics": "file-forensics";
        convert: "convert";
    }>;
    kind: z.ZodEnum<{
        "evidence-json": "evidence-json";
        "comparison-session": "comparison-session";
        "report-html": "report-html";
        "converted-model": "converted-model";
    }>;
    name: z.ZodString;
    mime: z.ZodString;
    bytes: z.ZodInstanceOf<ArrayBuffer>;
    revisionIds: z.ZodArray<z.ZodString>;
    metadata: z.ZodOptional<z.ZodObject<{
        export: z.ZodObject<{
            format: z.ZodEnum<{
                "3mf": "3mf";
                "stl-binary": "stl-binary";
                "stl-ascii": "stl-ascii";
                obj: "obj";
                gltf: "gltf";
                glb: "glb";
            }>;
            targetUnit: z.ZodEnum<{
                micrometre: "micrometre";
                millimetre: "millimetre";
                centimetre: "centimetre";
                metre: "metre";
                inch: "inch";
                foot: "foot";
            }>;
            targetAxis: z.ZodEnum<{
                "right-handed-z-up": "right-handed-z-up";
                "right-handed-y-up": "right-handed-y-up";
            }>;
        }, z.core.$strict>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type HostedArtifact = z.infer<typeof hostedArtifactSchema>;
/** Hosted evidence keeps its native payload but binds the exact loaded revision sources. */
export declare const hostedEvidenceSchema: z.ZodObject<{
    schemaVersion: z.ZodLiteral<1>;
    kind: z.ZodLiteral<"tool-evidence">;
    tool: z.ZodEnum<{
        compare: "compare";
        inspect: "inspect";
        "mesh-health": "mesh-health";
        "measure-section": "measure-section";
        "clearance-fit": "clearance-fit";
        printability: "printability";
        "file-forensics": "file-forensics";
        convert: "convert";
    }>;
    sources: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        digest: z.ZodString;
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
    }, z.core.$strict>>;
    evidence: z.ZodRecord<z.ZodString, z.ZodUnknown>;
}, z.core.$strict>;
export type HostedEvidence = z.infer<typeof hostedEvidenceSchema>;
//# sourceMappingURL=hosted.d.ts.map