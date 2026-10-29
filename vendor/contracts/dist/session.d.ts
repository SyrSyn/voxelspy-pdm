import { z } from "zod";
export declare const sessionEntrySchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    role: z.ZodLiteral<"report">;
    path: z.ZodLiteral<"report.json">;
    mediaType: z.ZodLiteral<"application/json">;
    bytes: z.ZodNumber;
    digest: z.ZodObject<{
        algorithm: z.ZodLiteral<"sha256">;
        value: z.ZodString;
    }, z.core.$strict>;
}, z.core.$strict>, z.ZodObject<{
    role: z.ZodLiteral<"source-model">;
    modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
    modelRole: z.ZodEnum<{
        baseline: "baseline";
        candidate: "candidate";
    }>;
    path: z.ZodString;
    mediaType: z.ZodString;
    bytes: z.ZodNumber;
    digest: z.ZodObject<{
        algorithm: z.ZodLiteral<"sha256">;
        value: z.ZodString;
    }, z.core.$strict>;
}, z.core.$strict>], "role">;
export type SessionEntry = z.infer<typeof sessionEntrySchema>;
export declare const sessionManifestSchema: z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    reportId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ReportId", "out">;
    kind: z.ZodLiteral<"voxelspy-session">;
    contentPolicy: z.ZodLiteral<"self-contained-source-models">;
    createdAt: z.ZodString;
    reportPath: z.ZodLiteral<"report.json">;
    entries: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
        role: z.ZodLiteral<"report">;
        path: z.ZodLiteral<"report.json">;
        mediaType: z.ZodLiteral<"application/json">;
        bytes: z.ZodNumber;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>, z.ZodObject<{
        role: z.ZodLiteral<"source-model">;
        modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
        modelRole: z.ZodEnum<{
            baseline: "baseline";
            candidate: "candidate";
        }>;
        path: z.ZodString;
        mediaType: z.ZodString;
        bytes: z.ZodNumber;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>], "role">>;
}, z.core.$strict>;
export type SessionManifest = z.infer<typeof sessionManifestSchema>;
export declare const sessionBundleSchema: z.ZodObject<{
    manifest: z.ZodObject<{
        contractVersion: z.ZodLiteral<1>;
        reportId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ReportId", "out">;
        kind: z.ZodLiteral<"voxelspy-session">;
        contentPolicy: z.ZodLiteral<"self-contained-source-models">;
        createdAt: z.ZodString;
        reportPath: z.ZodLiteral<"report.json">;
        entries: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
            role: z.ZodLiteral<"report">;
            path: z.ZodLiteral<"report.json">;
            mediaType: z.ZodLiteral<"application/json">;
            bytes: z.ZodNumber;
            digest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>, z.ZodObject<{
            role: z.ZodLiteral<"source-model">;
            modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
            modelRole: z.ZodEnum<{
                baseline: "baseline";
                candidate: "candidate";
            }>;
            path: z.ZodString;
            mediaType: z.ZodString;
            bytes: z.ZodNumber;
            digest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>], "role">>;
    }, z.core.$strict>;
    manifestDigest: z.ZodObject<{
        algorithm: z.ZodLiteral<"sha256">;
        value: z.ZodString;
    }, z.core.$strict>;
    reportDigest: z.ZodObject<{
        algorithm: z.ZodLiteral<"sha256">;
        value: z.ZodString;
    }, z.core.$strict>;
    report: z.ZodObject<{
        contractVersion: z.ZodLiteral<1>;
        id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ReportId", "out">;
        title: z.ZodString;
        createdAt: z.ZodString;
        generator: z.ZodObject<{
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            version: z.ZodString;
        }, z.core.$strict>;
        analysis: z.ZodObject<{
            request: z.ZodObject<{
                contractVersion: z.ZodLiteral<1>;
                requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
                baseline: z.ZodObject<{
                    modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                    modelToComparison: z.core.$ZodBranded<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>, "RigidTransform", "out">;
                }, z.core.$strict>;
                candidate: z.ZodObject<{
                    modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                    modelToComparison: z.core.$ZodBranded<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>, "RigidTransform", "out">;
                }, z.core.$strict>;
                method: z.ZodObject<{
                    id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MethodId", "out">;
                    version: z.ZodString;
                    parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
                }, z.core.$strict>;
                tolerance: z.ZodObject<{
                    distanceMillimetres: z.ZodOptional<z.ZodNumber>;
                    angularRadians: z.ZodOptional<z.ZodNumber>;
                }, z.core.$strict>;
                executionBudget: z.ZodOptional<z.ZodObject<{
                    maxWorkUnits: z.ZodNumber;
                    maxMemoryBytes: z.ZodNumber;
                }, z.core.$strict>>;
            }, z.core.$strict>;
            result: z.ZodObject<{
                contractVersion: z.ZodLiteral<1>;
                requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
                baseline: z.ZodObject<{
                    modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                    modelToComparison: z.core.$ZodBranded<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>, "RigidTransform", "out">;
                }, z.core.$strict>;
                candidate: z.ZodObject<{
                    modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                    modelToComparison: z.core.$ZodBranded<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>, "RigidTransform", "out">;
                }, z.core.$strict>;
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
                outcome: z.ZodUnion<readonly [z.ZodObject<{
                    semantics: z.ZodLiteral<"approximate">;
                    uncertainty: z.ZodObject<{
                        description: z.ZodString;
                        parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
                    }, z.core.$strict>;
                    state: z.ZodLiteral<"complete">;
                    requestedMethod: z.ZodObject<{
                        id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MethodId", "out">;
                        version: z.ZodString;
                        parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
                    }, z.core.$strict>;
                    effectiveMethod: z.ZodObject<{
                        id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MethodId", "out">;
                        version: z.ZodString;
                        parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
                    }, z.core.$strict>;
                    requestedTolerance: z.ZodObject<{
                        distanceMillimetres: z.ZodOptional<z.ZodNumber>;
                        angularRadians: z.ZodOptional<z.ZodNumber>;
                    }, z.core.$strict>;
                    effectiveTolerance: z.ZodObject<{
                        distanceMillimetres: z.ZodOptional<z.ZodNumber>;
                        angularRadians: z.ZodOptional<z.ZodNumber>;
                    }, z.core.$strict>;
                    validation: z.ZodArray<z.ZodObject<{
                        modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                        closed: z.ZodBoolean;
                        consistentlyOriented: z.ZodBoolean;
                        boundaryEdgeCount: z.ZodNumber;
                        nonManifoldEdgeCount: z.ZodNumber;
                        degenerateTriangleCount: z.ZodNumber;
                        reasons: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
                        preconditions: z.ZodArray<z.ZodObject<{
                            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                            passed: z.ZodLiteral<true>;
                            details: z.ZodOptional<z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>>;
                        }, z.core.$strict>>;
                    }, z.core.$strict>>;
                    metrics: z.ZodArray<z.ZodObject<{
                        id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MetricId", "out">;
                        value: z.ZodNumber;
                        unit: z.ZodEnum<{
                            millimetre: "millimetre";
                            count: "count";
                            "square-millimetre": "square-millimetre";
                            "cubic-millimetre": "cubic-millimetre";
                            ratio: "ratio";
                        }>;
                    }, z.core.$strict>>;
                    regions: z.ZodArray<z.ZodObject<{
                        id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "RegionId", "out">;
                        frame: z.ZodLiteral<"comparison">;
                        category: z.ZodEnum<{
                            added: "added";
                            removed: "removed";
                            deviation: "deviation";
                        }>;
                        bounds: z.ZodObject<{
                            min: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                            max: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                        }, z.core.$strict>;
                        anchor: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                        geometry: z.ZodOptional<z.ZodObject<{
                            kind: z.ZodLiteral<"triangle-set">;
                            model: z.ZodEnum<{
                                baseline: "baseline";
                                candidate: "candidate";
                            }>;
                            triangleIndices: z.ZodArray<z.ZodNumber>;
                        }, z.core.$strict>>;
                        metricIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MetricId", "out">>;
                        warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
                    }, z.core.$strict>>;
                    orderedRegionIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "RegionId", "out">>;
                    adjustments: z.ZodArray<z.ZodObject<{
                        field: z.ZodEnum<{
                            parameters: "parameters";
                            tolerance: "tolerance";
                        }>;
                        reason: z.ZodString;
                    }, z.core.$strict>>;
                }, z.core.$strict>, z.ZodObject<{
                    semantics: z.ZodLiteral<"exact-within-validated-preconditions">;
                    validatedDomain: z.ZodObject<{
                        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                        description: z.ZodString;
                        preconditionIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
                    }, z.core.$strict>;
                    state: z.ZodLiteral<"complete">;
                    requestedMethod: z.ZodObject<{
                        id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MethodId", "out">;
                        version: z.ZodString;
                        parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
                    }, z.core.$strict>;
                    effectiveMethod: z.ZodObject<{
                        id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MethodId", "out">;
                        version: z.ZodString;
                        parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
                    }, z.core.$strict>;
                    requestedTolerance: z.ZodObject<{
                        distanceMillimetres: z.ZodOptional<z.ZodNumber>;
                        angularRadians: z.ZodOptional<z.ZodNumber>;
                    }, z.core.$strict>;
                    effectiveTolerance: z.ZodObject<{
                        distanceMillimetres: z.ZodOptional<z.ZodNumber>;
                        angularRadians: z.ZodOptional<z.ZodNumber>;
                    }, z.core.$strict>;
                    validation: z.ZodArray<z.ZodObject<{
                        modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                        closed: z.ZodBoolean;
                        consistentlyOriented: z.ZodBoolean;
                        boundaryEdgeCount: z.ZodNumber;
                        nonManifoldEdgeCount: z.ZodNumber;
                        degenerateTriangleCount: z.ZodNumber;
                        reasons: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
                        preconditions: z.ZodArray<z.ZodObject<{
                            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                            passed: z.ZodLiteral<true>;
                            details: z.ZodOptional<z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>>;
                        }, z.core.$strict>>;
                    }, z.core.$strict>>;
                    metrics: z.ZodArray<z.ZodObject<{
                        id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MetricId", "out">;
                        value: z.ZodNumber;
                        unit: z.ZodEnum<{
                            millimetre: "millimetre";
                            count: "count";
                            "square-millimetre": "square-millimetre";
                            "cubic-millimetre": "cubic-millimetre";
                            ratio: "ratio";
                        }>;
                    }, z.core.$strict>>;
                    regions: z.ZodArray<z.ZodObject<{
                        id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "RegionId", "out">;
                        frame: z.ZodLiteral<"comparison">;
                        category: z.ZodEnum<{
                            added: "added";
                            removed: "removed";
                            deviation: "deviation";
                        }>;
                        bounds: z.ZodObject<{
                            min: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                            max: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                        }, z.core.$strict>;
                        anchor: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                        geometry: z.ZodOptional<z.ZodObject<{
                            kind: z.ZodLiteral<"triangle-set">;
                            model: z.ZodEnum<{
                                baseline: "baseline";
                                candidate: "candidate";
                            }>;
                            triangleIndices: z.ZodArray<z.ZodNumber>;
                        }, z.core.$strict>>;
                        metricIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MetricId", "out">>;
                        warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
                    }, z.core.$strict>>;
                    orderedRegionIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "RegionId", "out">>;
                    adjustments: z.ZodArray<z.ZodObject<{
                        field: z.ZodEnum<{
                            parameters: "parameters";
                            tolerance: "tolerance";
                        }>;
                        reason: z.ZodString;
                    }, z.core.$strict>>;
                }, z.core.$strict>, z.ZodObject<{
                    state: z.ZodLiteral<"indeterminate">;
                    code: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                    reasons: z.ZodArray<z.ZodString>;
                    requestedMethod: z.ZodObject<{
                        id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MethodId", "out">;
                        version: z.ZodString;
                        parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
                    }, z.core.$strict>;
                    requestedTolerance: z.ZodObject<{
                        distanceMillimetres: z.ZodOptional<z.ZodNumber>;
                        angularRadians: z.ZodOptional<z.ZodNumber>;
                    }, z.core.$strict>;
                    validation: z.ZodArray<z.ZodObject<{
                        modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                        closed: z.ZodBoolean;
                        consistentlyOriented: z.ZodBoolean;
                        boundaryEdgeCount: z.ZodNumber;
                        nonManifoldEdgeCount: z.ZodNumber;
                        degenerateTriangleCount: z.ZodNumber;
                        reasons: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
                        preconditions: z.ZodArray<z.ZodObject<{
                            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                            passed: z.ZodLiteral<true>;
                            details: z.ZodOptional<z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>>;
                        }, z.core.$strict>>;
                    }, z.core.$strict>>;
                }, z.core.$strict>]>;
            }, z.core.$strict>;
        }, z.core.$strict>;
        models: z.ZodArray<z.ZodObject<{
            modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
            role: z.ZodEnum<{
                baseline: "baseline";
                candidate: "candidate";
            }>;
            displayName: z.ZodString;
            sourceName: z.ZodString;
            sourceMediaType: z.ZodString;
            sourcePath: z.ZodString;
            sourceDigest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
            normalizationProvenance: z.ZodObject<{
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
        markups: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
            kind: z.ZodLiteral<"callout">;
            anchor: z.ZodObject<{
                frame: z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"comparison">;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"model">;
                    modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                }, z.core.$strict>], "kind">;
                pointMillimetres: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                normal: z.ZodOptional<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
                surface: z.ZodOptional<z.ZodObject<{
                    instanceId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "InstanceId", "out">;
                    meshId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MeshId", "out">;
                    triangleIndex: z.ZodNumber;
                    barycentric: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                }, z.core.$strict>>;
            }, z.core.$strict>;
            text: z.ZodString;
            contractVersion: z.ZodLiteral<1>;
            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MarkupId", "out">;
            label: z.ZodString;
            visible: z.ZodBoolean;
            createdAt: z.ZodString;
            attribution: z.ZodDiscriminatedUnion<[z.ZodObject<{
                kind: z.ZodLiteral<"anonymous">;
            }, z.core.$strict>, z.ZodObject<{
                kind: z.ZodLiteral<"display-name">;
                displayName: z.ZodString;
            }, z.core.$strict>], "kind">;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"distance">;
            start: z.ZodObject<{
                frame: z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"comparison">;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"model">;
                    modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                }, z.core.$strict>], "kind">;
                pointMillimetres: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                normal: z.ZodOptional<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
                surface: z.ZodOptional<z.ZodObject<{
                    instanceId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "InstanceId", "out">;
                    meshId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MeshId", "out">;
                    triangleIndex: z.ZodNumber;
                    barycentric: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                }, z.core.$strict>>;
            }, z.core.$strict>;
            end: z.ZodObject<{
                frame: z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"comparison">;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"model">;
                    modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                }, z.core.$strict>], "kind">;
                pointMillimetres: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                normal: z.ZodOptional<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
                surface: z.ZodOptional<z.ZodObject<{
                    instanceId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "InstanceId", "out">;
                    meshId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MeshId", "out">;
                    triangleIndex: z.ZodNumber;
                    barycentric: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                }, z.core.$strict>>;
            }, z.core.$strict>;
            valueMillimetres: z.ZodNumber;
            contractVersion: z.ZodLiteral<1>;
            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MarkupId", "out">;
            label: z.ZodString;
            visible: z.ZodBoolean;
            createdAt: z.ZodString;
            attribution: z.ZodDiscriminatedUnion<[z.ZodObject<{
                kind: z.ZodLiteral<"anonymous">;
            }, z.core.$strict>, z.ZodObject<{
                kind: z.ZodLiteral<"display-name">;
                displayName: z.ZodString;
            }, z.core.$strict>], "kind">;
        }, z.core.$strict>], "kind">>;
        findings: z.ZodArray<z.ZodObject<{
            contractVersion: z.ZodLiteral<1>;
            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "FindingId", "out">;
            source: z.ZodDiscriminatedUnion<[z.ZodObject<{
                kind: z.ZodLiteral<"manual">;
            }, z.core.$strict>, z.ZodObject<{
                kind: z.ZodLiteral<"automatic">;
                detector: z.ZodObject<{
                    id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MethodId", "out">;
                    version: z.ZodString;
                    parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
                }, z.core.$strict>;
                analysisRequestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
            }, z.core.$strict>], "kind">;
            severity: z.ZodEnum<{
                error: "error";
                info: "info";
                warning: "warning";
            }>;
            status: z.ZodEnum<{
                open: "open";
                acknowledged: "acknowledged";
                resolved: "resolved";
                dismissed: "dismissed";
            }>;
            title: z.ZodString;
            summary: z.ZodString;
            markupIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MarkupId", "out">>;
            metricIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MetricId", "out">>;
            regionIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "RegionId", "out">>;
            savedViewIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "SavedViewId", "out">>;
            createdAt: z.ZodString;
            updatedAt: z.ZodString;
            attribution: z.ZodDiscriminatedUnion<[z.ZodObject<{
                kind: z.ZodLiteral<"anonymous">;
            }, z.core.$strict>, z.ZodObject<{
                kind: z.ZodLiteral<"display-name">;
                displayName: z.ZodString;
            }, z.core.$strict>], "kind">;
        }, z.core.$strict>>;
        savedViews: z.ZodArray<z.ZodObject<{
            contractVersion: z.ZodLiteral<1>;
            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "SavedViewId", "out">;
            name: z.ZodString;
            createdAt: z.ZodString;
            frame: z.ZodLiteral<"comparison">;
            camera: z.ZodObject<{
                position: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                target: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                up: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                projection: z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"perspective">;
                    verticalFieldOfViewDegrees: z.ZodNumber;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"orthographic">;
                    verticalSpanMillimetres: z.ZodNumber;
                }, z.core.$strict>], "kind">;
            }, z.core.$strict>;
            visibility: z.ZodArray<z.ZodObject<{
                modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                visible: z.ZodBoolean;
            }, z.core.$strict>>;
            selectedFindingIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "FindingId", "out">>;
            selectedMarkupIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MarkupId", "out">>;
            sectionPlanes: z.ZodArray<z.ZodObject<{
                frame: z.ZodLiteral<"comparison">;
                normal: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                constantMillimetres: z.ZodNumber;
            }, z.core.$strict>>;
            selectedRegionIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "RegionId", "out">>;
            displayMode: z.ZodEnum<{
                baseline: "baseline";
                candidate: "candidate";
                overlay: "overlay";
                difference: "difference";
            }>;
        }, z.core.$strict>>;
        figures: z.ZodArray<z.ZodObject<{
            contractVersion: z.ZodLiteral<1>;
            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "FigureId", "out">;
            title: z.ZodString;
            savedViewId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "SavedViewId", "out">;
            widthPixels: z.ZodNumber;
            heightPixels: z.ZodNumber;
            alternativeText: z.ZodString;
            primitives: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
                kind: z.ZodLiteral<"line">;
                from: z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>;
                to: z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>;
                color: z.ZodString;
                widthPixels: z.ZodNumber;
            }, z.core.$strict>, z.ZodObject<{
                kind: z.ZodLiteral<"label">;
                at: z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>;
                text: z.ZodString;
                color: z.ZodString;
            }, z.core.$strict>], "kind">>;
        }, z.core.$strict>>;
        review: z.ZodObject<{
            activeSavedViewId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "SavedViewId", "out">;
            notes: z.ZodString;
            status: z.ZodEnum<{
                draft: "draft";
                reviewed: "reviewed";
            }>;
        }, z.core.$strict>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type SessionBundle = z.infer<typeof sessionBundleSchema>;
export declare const sessionArchiveLimitsSchema: z.ZodObject<{
    maxArchiveBytes: z.ZodNumber;
    maxEntries: z.ZodNumber;
    maxEntryBytes: z.ZodNumber;
    maxTotalExpandedBytes: z.ZodNumber;
    maxCompressionRatio: z.ZodNumber;
    maxManifestBytes: z.ZodNumber;
    maxReportBytes: z.ZodNumber;
}, z.core.$strict>;
export type SessionArchiveLimits = z.infer<typeof sessionArchiveLimitsSchema>;
export declare const sessionArchivePreflightSchema: z.ZodObject<{
    archiveBytes: z.ZodNumber;
    entries: z.ZodArray<z.ZodObject<{
        path: z.ZodString;
        compressedBytes: z.ZodNumber;
        expandedBytes: z.ZodNumber;
        compression: z.ZodEnum<{
            stored: "stored";
            deflate: "deflate";
        }>;
        encrypted: z.ZodLiteral<false>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export declare const sessionResourceVerificationSchema: z.ZodObject<{
    path: z.ZodString;
    bytes: z.ZodNumber;
    digest: z.ZodObject<{
        algorithm: z.ZodLiteral<"sha256">;
        value: z.ZodString;
    }, z.core.$strict>;
}, z.core.$strict>;
export declare const sessionLoadRequestSchema: z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    bytes: z.ZodInstanceOf<Uint8Array<ArrayBuffer>>;
    limits: z.ZodObject<{
        maxArchiveBytes: z.ZodNumber;
        maxEntries: z.ZodNumber;
        maxEntryBytes: z.ZodNumber;
        maxTotalExpandedBytes: z.ZodNumber;
        maxCompressionRatio: z.ZodNumber;
        maxManifestBytes: z.ZodNumber;
        maxReportBytes: z.ZodNumber;
    }, z.core.$strict>;
}, z.core.$strict>;
export declare const sessionPreflightExchangeSchema: z.ZodObject<{
    limits: z.ZodObject<{
        maxArchiveBytes: z.ZodNumber;
        maxEntries: z.ZodNumber;
        maxEntryBytes: z.ZodNumber;
        maxTotalExpandedBytes: z.ZodNumber;
        maxCompressionRatio: z.ZodNumber;
        maxManifestBytes: z.ZodNumber;
        maxReportBytes: z.ZodNumber;
    }, z.core.$strict>;
    preflight: z.ZodObject<{
        archiveBytes: z.ZodNumber;
        entries: z.ZodArray<z.ZodObject<{
            path: z.ZodString;
            compressedBytes: z.ZodNumber;
            expandedBytes: z.ZodNumber;
            compression: z.ZodEnum<{
                stored: "stored";
                deflate: "deflate";
            }>;
            encrypted: z.ZodLiteral<false>;
        }, z.core.$strict>>;
    }, z.core.$strict>;
}, z.core.$strict>;
export declare const sessionArchiveExchangeSchema: z.ZodObject<{
    request: z.ZodObject<{
        contractVersion: z.ZodLiteral<1>;
        bytes: z.ZodInstanceOf<Uint8Array<ArrayBuffer>>;
        limits: z.ZodObject<{
            maxArchiveBytes: z.ZodNumber;
            maxEntries: z.ZodNumber;
            maxEntryBytes: z.ZodNumber;
            maxTotalExpandedBytes: z.ZodNumber;
            maxCompressionRatio: z.ZodNumber;
            maxManifestBytes: z.ZodNumber;
            maxReportBytes: z.ZodNumber;
        }, z.core.$strict>;
    }, z.core.$strict>;
    preflight: z.ZodObject<{
        archiveBytes: z.ZodNumber;
        entries: z.ZodArray<z.ZodObject<{
            path: z.ZodString;
            compressedBytes: z.ZodNumber;
            expandedBytes: z.ZodNumber;
            compression: z.ZodEnum<{
                stored: "stored";
                deflate: "deflate";
            }>;
            encrypted: z.ZodLiteral<false>;
        }, z.core.$strict>>;
    }, z.core.$strict>;
    bundle: z.ZodObject<{
        manifest: z.ZodObject<{
            contractVersion: z.ZodLiteral<1>;
            reportId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ReportId", "out">;
            kind: z.ZodLiteral<"voxelspy-session">;
            contentPolicy: z.ZodLiteral<"self-contained-source-models">;
            createdAt: z.ZodString;
            reportPath: z.ZodLiteral<"report.json">;
            entries: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
                role: z.ZodLiteral<"report">;
                path: z.ZodLiteral<"report.json">;
                mediaType: z.ZodLiteral<"application/json">;
                bytes: z.ZodNumber;
                digest: z.ZodObject<{
                    algorithm: z.ZodLiteral<"sha256">;
                    value: z.ZodString;
                }, z.core.$strict>;
            }, z.core.$strict>, z.ZodObject<{
                role: z.ZodLiteral<"source-model">;
                modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                modelRole: z.ZodEnum<{
                    baseline: "baseline";
                    candidate: "candidate";
                }>;
                path: z.ZodString;
                mediaType: z.ZodString;
                bytes: z.ZodNumber;
                digest: z.ZodObject<{
                    algorithm: z.ZodLiteral<"sha256">;
                    value: z.ZodString;
                }, z.core.$strict>;
            }, z.core.$strict>], "role">>;
        }, z.core.$strict>;
        manifestDigest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
        reportDigest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
        report: z.ZodObject<{
            contractVersion: z.ZodLiteral<1>;
            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ReportId", "out">;
            title: z.ZodString;
            createdAt: z.ZodString;
            generator: z.ZodObject<{
                id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                version: z.ZodString;
            }, z.core.$strict>;
            analysis: z.ZodObject<{
                request: z.ZodObject<{
                    contractVersion: z.ZodLiteral<1>;
                    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
                    baseline: z.ZodObject<{
                        modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                        modelToComparison: z.core.$ZodBranded<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>, "RigidTransform", "out">;
                    }, z.core.$strict>;
                    candidate: z.ZodObject<{
                        modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                        modelToComparison: z.core.$ZodBranded<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>, "RigidTransform", "out">;
                    }, z.core.$strict>;
                    method: z.ZodObject<{
                        id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MethodId", "out">;
                        version: z.ZodString;
                        parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
                    }, z.core.$strict>;
                    tolerance: z.ZodObject<{
                        distanceMillimetres: z.ZodOptional<z.ZodNumber>;
                        angularRadians: z.ZodOptional<z.ZodNumber>;
                    }, z.core.$strict>;
                    executionBudget: z.ZodOptional<z.ZodObject<{
                        maxWorkUnits: z.ZodNumber;
                        maxMemoryBytes: z.ZodNumber;
                    }, z.core.$strict>>;
                }, z.core.$strict>;
                result: z.ZodObject<{
                    contractVersion: z.ZodLiteral<1>;
                    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
                    baseline: z.ZodObject<{
                        modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                        modelToComparison: z.core.$ZodBranded<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>, "RigidTransform", "out">;
                    }, z.core.$strict>;
                    candidate: z.ZodObject<{
                        modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                        modelToComparison: z.core.$ZodBranded<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>, "RigidTransform", "out">;
                    }, z.core.$strict>;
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
                    outcome: z.ZodUnion<readonly [z.ZodObject<{
                        semantics: z.ZodLiteral<"approximate">;
                        uncertainty: z.ZodObject<{
                            description: z.ZodString;
                            parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
                        }, z.core.$strict>;
                        state: z.ZodLiteral<"complete">;
                        requestedMethod: z.ZodObject<{
                            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MethodId", "out">;
                            version: z.ZodString;
                            parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
                        }, z.core.$strict>;
                        effectiveMethod: z.ZodObject<{
                            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MethodId", "out">;
                            version: z.ZodString;
                            parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
                        }, z.core.$strict>;
                        requestedTolerance: z.ZodObject<{
                            distanceMillimetres: z.ZodOptional<z.ZodNumber>;
                            angularRadians: z.ZodOptional<z.ZodNumber>;
                        }, z.core.$strict>;
                        effectiveTolerance: z.ZodObject<{
                            distanceMillimetres: z.ZodOptional<z.ZodNumber>;
                            angularRadians: z.ZodOptional<z.ZodNumber>;
                        }, z.core.$strict>;
                        validation: z.ZodArray<z.ZodObject<{
                            modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                            closed: z.ZodBoolean;
                            consistentlyOriented: z.ZodBoolean;
                            boundaryEdgeCount: z.ZodNumber;
                            nonManifoldEdgeCount: z.ZodNumber;
                            degenerateTriangleCount: z.ZodNumber;
                            reasons: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
                            preconditions: z.ZodArray<z.ZodObject<{
                                id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                                passed: z.ZodLiteral<true>;
                                details: z.ZodOptional<z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>>;
                            }, z.core.$strict>>;
                        }, z.core.$strict>>;
                        metrics: z.ZodArray<z.ZodObject<{
                            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MetricId", "out">;
                            value: z.ZodNumber;
                            unit: z.ZodEnum<{
                                millimetre: "millimetre";
                                count: "count";
                                "square-millimetre": "square-millimetre";
                                "cubic-millimetre": "cubic-millimetre";
                                ratio: "ratio";
                            }>;
                        }, z.core.$strict>>;
                        regions: z.ZodArray<z.ZodObject<{
                            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "RegionId", "out">;
                            frame: z.ZodLiteral<"comparison">;
                            category: z.ZodEnum<{
                                added: "added";
                                removed: "removed";
                                deviation: "deviation";
                            }>;
                            bounds: z.ZodObject<{
                                min: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                                max: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                            }, z.core.$strict>;
                            anchor: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                            geometry: z.ZodOptional<z.ZodObject<{
                                kind: z.ZodLiteral<"triangle-set">;
                                model: z.ZodEnum<{
                                    baseline: "baseline";
                                    candidate: "candidate";
                                }>;
                                triangleIndices: z.ZodArray<z.ZodNumber>;
                            }, z.core.$strict>>;
                            metricIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MetricId", "out">>;
                            warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
                        }, z.core.$strict>>;
                        orderedRegionIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "RegionId", "out">>;
                        adjustments: z.ZodArray<z.ZodObject<{
                            field: z.ZodEnum<{
                                parameters: "parameters";
                                tolerance: "tolerance";
                            }>;
                            reason: z.ZodString;
                        }, z.core.$strict>>;
                    }, z.core.$strict>, z.ZodObject<{
                        semantics: z.ZodLiteral<"exact-within-validated-preconditions">;
                        validatedDomain: z.ZodObject<{
                            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                            description: z.ZodString;
                            preconditionIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
                        }, z.core.$strict>;
                        state: z.ZodLiteral<"complete">;
                        requestedMethod: z.ZodObject<{
                            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MethodId", "out">;
                            version: z.ZodString;
                            parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
                        }, z.core.$strict>;
                        effectiveMethod: z.ZodObject<{
                            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MethodId", "out">;
                            version: z.ZodString;
                            parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
                        }, z.core.$strict>;
                        requestedTolerance: z.ZodObject<{
                            distanceMillimetres: z.ZodOptional<z.ZodNumber>;
                            angularRadians: z.ZodOptional<z.ZodNumber>;
                        }, z.core.$strict>;
                        effectiveTolerance: z.ZodObject<{
                            distanceMillimetres: z.ZodOptional<z.ZodNumber>;
                            angularRadians: z.ZodOptional<z.ZodNumber>;
                        }, z.core.$strict>;
                        validation: z.ZodArray<z.ZodObject<{
                            modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                            closed: z.ZodBoolean;
                            consistentlyOriented: z.ZodBoolean;
                            boundaryEdgeCount: z.ZodNumber;
                            nonManifoldEdgeCount: z.ZodNumber;
                            degenerateTriangleCount: z.ZodNumber;
                            reasons: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
                            preconditions: z.ZodArray<z.ZodObject<{
                                id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                                passed: z.ZodLiteral<true>;
                                details: z.ZodOptional<z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>>;
                            }, z.core.$strict>>;
                        }, z.core.$strict>>;
                        metrics: z.ZodArray<z.ZodObject<{
                            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MetricId", "out">;
                            value: z.ZodNumber;
                            unit: z.ZodEnum<{
                                millimetre: "millimetre";
                                count: "count";
                                "square-millimetre": "square-millimetre";
                                "cubic-millimetre": "cubic-millimetre";
                                ratio: "ratio";
                            }>;
                        }, z.core.$strict>>;
                        regions: z.ZodArray<z.ZodObject<{
                            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "RegionId", "out">;
                            frame: z.ZodLiteral<"comparison">;
                            category: z.ZodEnum<{
                                added: "added";
                                removed: "removed";
                                deviation: "deviation";
                            }>;
                            bounds: z.ZodObject<{
                                min: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                                max: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                            }, z.core.$strict>;
                            anchor: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                            geometry: z.ZodOptional<z.ZodObject<{
                                kind: z.ZodLiteral<"triangle-set">;
                                model: z.ZodEnum<{
                                    baseline: "baseline";
                                    candidate: "candidate";
                                }>;
                                triangleIndices: z.ZodArray<z.ZodNumber>;
                            }, z.core.$strict>>;
                            metricIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MetricId", "out">>;
                            warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
                        }, z.core.$strict>>;
                        orderedRegionIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "RegionId", "out">>;
                        adjustments: z.ZodArray<z.ZodObject<{
                            field: z.ZodEnum<{
                                parameters: "parameters";
                                tolerance: "tolerance";
                            }>;
                            reason: z.ZodString;
                        }, z.core.$strict>>;
                    }, z.core.$strict>, z.ZodObject<{
                        state: z.ZodLiteral<"indeterminate">;
                        code: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                        reasons: z.ZodArray<z.ZodString>;
                        requestedMethod: z.ZodObject<{
                            id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MethodId", "out">;
                            version: z.ZodString;
                            parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
                        }, z.core.$strict>;
                        requestedTolerance: z.ZodObject<{
                            distanceMillimetres: z.ZodOptional<z.ZodNumber>;
                            angularRadians: z.ZodOptional<z.ZodNumber>;
                        }, z.core.$strict>;
                        validation: z.ZodArray<z.ZodObject<{
                            modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                            closed: z.ZodBoolean;
                            consistentlyOriented: z.ZodBoolean;
                            boundaryEdgeCount: z.ZodNumber;
                            nonManifoldEdgeCount: z.ZodNumber;
                            degenerateTriangleCount: z.ZodNumber;
                            reasons: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
                            preconditions: z.ZodArray<z.ZodObject<{
                                id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                                passed: z.ZodLiteral<true>;
                                details: z.ZodOptional<z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>>;
                            }, z.core.$strict>>;
                        }, z.core.$strict>>;
                    }, z.core.$strict>]>;
                }, z.core.$strict>;
            }, z.core.$strict>;
            models: z.ZodArray<z.ZodObject<{
                modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                role: z.ZodEnum<{
                    baseline: "baseline";
                    candidate: "candidate";
                }>;
                displayName: z.ZodString;
                sourceName: z.ZodString;
                sourceMediaType: z.ZodString;
                sourcePath: z.ZodString;
                sourceDigest: z.ZodObject<{
                    algorithm: z.ZodLiteral<"sha256">;
                    value: z.ZodString;
                }, z.core.$strict>;
                normalizationProvenance: z.ZodObject<{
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
            markups: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
                kind: z.ZodLiteral<"callout">;
                anchor: z.ZodObject<{
                    frame: z.ZodDiscriminatedUnion<[z.ZodObject<{
                        kind: z.ZodLiteral<"comparison">;
                    }, z.core.$strict>, z.ZodObject<{
                        kind: z.ZodLiteral<"model">;
                        modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                    }, z.core.$strict>], "kind">;
                    pointMillimetres: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                    normal: z.ZodOptional<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
                    surface: z.ZodOptional<z.ZodObject<{
                        instanceId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "InstanceId", "out">;
                        meshId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MeshId", "out">;
                        triangleIndex: z.ZodNumber;
                        barycentric: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                    }, z.core.$strict>>;
                }, z.core.$strict>;
                text: z.ZodString;
                contractVersion: z.ZodLiteral<1>;
                id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MarkupId", "out">;
                label: z.ZodString;
                visible: z.ZodBoolean;
                createdAt: z.ZodString;
                attribution: z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"anonymous">;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"display-name">;
                    displayName: z.ZodString;
                }, z.core.$strict>], "kind">;
            }, z.core.$strict>, z.ZodObject<{
                kind: z.ZodLiteral<"distance">;
                start: z.ZodObject<{
                    frame: z.ZodDiscriminatedUnion<[z.ZodObject<{
                        kind: z.ZodLiteral<"comparison">;
                    }, z.core.$strict>, z.ZodObject<{
                        kind: z.ZodLiteral<"model">;
                        modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                    }, z.core.$strict>], "kind">;
                    pointMillimetres: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                    normal: z.ZodOptional<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
                    surface: z.ZodOptional<z.ZodObject<{
                        instanceId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "InstanceId", "out">;
                        meshId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MeshId", "out">;
                        triangleIndex: z.ZodNumber;
                        barycentric: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                    }, z.core.$strict>>;
                }, z.core.$strict>;
                end: z.ZodObject<{
                    frame: z.ZodDiscriminatedUnion<[z.ZodObject<{
                        kind: z.ZodLiteral<"comparison">;
                    }, z.core.$strict>, z.ZodObject<{
                        kind: z.ZodLiteral<"model">;
                        modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                    }, z.core.$strict>], "kind">;
                    pointMillimetres: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                    normal: z.ZodOptional<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>>;
                    surface: z.ZodOptional<z.ZodObject<{
                        instanceId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "InstanceId", "out">;
                        meshId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MeshId", "out">;
                        triangleIndex: z.ZodNumber;
                        barycentric: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                    }, z.core.$strict>>;
                }, z.core.$strict>;
                valueMillimetres: z.ZodNumber;
                contractVersion: z.ZodLiteral<1>;
                id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MarkupId", "out">;
                label: z.ZodString;
                visible: z.ZodBoolean;
                createdAt: z.ZodString;
                attribution: z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"anonymous">;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"display-name">;
                    displayName: z.ZodString;
                }, z.core.$strict>], "kind">;
            }, z.core.$strict>], "kind">>;
            findings: z.ZodArray<z.ZodObject<{
                contractVersion: z.ZodLiteral<1>;
                id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "FindingId", "out">;
                source: z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"manual">;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"automatic">;
                    detector: z.ZodObject<{
                        id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MethodId", "out">;
                        version: z.ZodString;
                        parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
                    }, z.core.$strict>;
                    analysisRequestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
                }, z.core.$strict>], "kind">;
                severity: z.ZodEnum<{
                    error: "error";
                    info: "info";
                    warning: "warning";
                }>;
                status: z.ZodEnum<{
                    open: "open";
                    acknowledged: "acknowledged";
                    resolved: "resolved";
                    dismissed: "dismissed";
                }>;
                title: z.ZodString;
                summary: z.ZodString;
                markupIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MarkupId", "out">>;
                metricIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MetricId", "out">>;
                regionIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "RegionId", "out">>;
                savedViewIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "SavedViewId", "out">>;
                createdAt: z.ZodString;
                updatedAt: z.ZodString;
                attribution: z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"anonymous">;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"display-name">;
                    displayName: z.ZodString;
                }, z.core.$strict>], "kind">;
            }, z.core.$strict>>;
            savedViews: z.ZodArray<z.ZodObject<{
                contractVersion: z.ZodLiteral<1>;
                id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "SavedViewId", "out">;
                name: z.ZodString;
                createdAt: z.ZodString;
                frame: z.ZodLiteral<"comparison">;
                camera: z.ZodObject<{
                    position: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                    target: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                    up: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                    projection: z.ZodDiscriminatedUnion<[z.ZodObject<{
                        kind: z.ZodLiteral<"perspective">;
                        verticalFieldOfViewDegrees: z.ZodNumber;
                    }, z.core.$strict>, z.ZodObject<{
                        kind: z.ZodLiteral<"orthographic">;
                        verticalSpanMillimetres: z.ZodNumber;
                    }, z.core.$strict>], "kind">;
                }, z.core.$strict>;
                visibility: z.ZodArray<z.ZodObject<{
                    modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
                    visible: z.ZodBoolean;
                }, z.core.$strict>>;
                selectedFindingIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "FindingId", "out">>;
                selectedMarkupIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MarkupId", "out">>;
                sectionPlanes: z.ZodArray<z.ZodObject<{
                    frame: z.ZodLiteral<"comparison">;
                    normal: z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber], null>;
                    constantMillimetres: z.ZodNumber;
                }, z.core.$strict>>;
                selectedRegionIds: z.ZodArray<z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "RegionId", "out">>;
                displayMode: z.ZodEnum<{
                    baseline: "baseline";
                    candidate: "candidate";
                    overlay: "overlay";
                    difference: "difference";
                }>;
            }, z.core.$strict>>;
            figures: z.ZodArray<z.ZodObject<{
                contractVersion: z.ZodLiteral<1>;
                id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "FigureId", "out">;
                title: z.ZodString;
                savedViewId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "SavedViewId", "out">;
                widthPixels: z.ZodNumber;
                heightPixels: z.ZodNumber;
                alternativeText: z.ZodString;
                primitives: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"line">;
                    from: z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>;
                    to: z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>;
                    color: z.ZodString;
                    widthPixels: z.ZodNumber;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"label">;
                    at: z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>;
                    text: z.ZodString;
                    color: z.ZodString;
                }, z.core.$strict>], "kind">>;
            }, z.core.$strict>>;
            review: z.ZodObject<{
                activeSavedViewId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "SavedViewId", "out">;
                notes: z.ZodString;
                status: z.ZodEnum<{
                    draft: "draft";
                    reviewed: "reviewed";
                }>;
            }, z.core.$strict>;
        }, z.core.$strict>;
    }, z.core.$strict>;
    verifiedResources: z.ZodArray<z.ZodObject<{
        path: z.ZodString;
        bytes: z.ZodNumber;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>>;
}, z.core.$strict>;
//# sourceMappingURL=session.d.ts.map