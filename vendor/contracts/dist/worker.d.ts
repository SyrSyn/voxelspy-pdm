import { z } from "zod";
import { type RequestId } from "./primitives.js";
export declare const WORKER_PROTOCOL_VERSION: 1;
export declare const workerOperationSchema: z.ZodEnum<{
    analysis: "analysis";
    import: "import";
}>;
export declare const workerReadyMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"ready">;
    transport: z.ZodLiteral<"array-buffer-transfer">;
    operations: z.ZodTuple<[z.ZodLiteral<"import">, z.ZodLiteral<"analysis">], null>;
    maxActiveOperations: z.ZodLiteral<1>;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>;
export declare const workerInitializeMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"initialize">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>;
export declare const workerInitializedMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"initialized">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>;
export declare const workerExecuteImportMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"execute">;
    operation: z.ZodLiteral<"import">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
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
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>;
export declare const workerExecuteAnalysisMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"execute">;
    operation: z.ZodLiteral<"analysis">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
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
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>;
export declare const workerExecuteMessageSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    type: z.ZodLiteral<"execute">;
    operation: z.ZodLiteral<"import">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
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
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"execute">;
    operation: z.ZodLiteral<"analysis">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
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
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>], "operation">;
export declare const workerProgressMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"progress">;
    operation: z.ZodEnum<{
        analysis: "analysis";
        import: "import";
    }>;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    completedWorkUnits: z.ZodNumber;
    totalWorkUnits: z.ZodNumber;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>;
export declare const workerImportResultMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"result">;
    operation: z.ZodLiteral<"import">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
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
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>;
export declare const workerAnalysisResultMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"result">;
    operation: z.ZodLiteral<"analysis">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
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
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>;
export declare const workerResultMessageSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    type: z.ZodLiteral<"result">;
    operation: z.ZodLiteral<"import">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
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
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"result">;
    operation: z.ZodLiteral<"analysis">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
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
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>], "operation">;
export declare const workerCancelMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"cancel">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    targetRequestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>;
export declare const workerCancelAcknowledgedMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"cancel-acknowledged">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    targetRequestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    outcome: z.ZodEnum<{
        accepted: "accepted";
        "already-completed": "already-completed";
    }>;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>;
export declare const workerCancelledMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"cancelled">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    cancellationRequestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>;
export declare const workerDisposeMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"dispose">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>;
export declare const workerDisposedMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"disposed">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>;
export declare const workerErrorCodeSchema: z.ZodEnum<{
    "resource-limit": "resource-limit";
    "invalid-message": "invalid-message";
    "unsupported-version": "unsupported-version";
    "initialization-failed": "initialization-failed";
    "import-failed": "import-failed";
    "analysis-failed": "analysis-failed";
    "cancellation-failed": "cancellation-failed";
    "disposal-failed": "disposal-failed";
    "internal-failure": "internal-failure";
}>;
export declare const workerErrorStageSchema: z.ZodEnum<{
    analysis: "analysis";
    import: "import";
    protocol: "protocol";
    initialization: "initialization";
    cancellation: "cancellation";
    disposal: "disposal";
}>;
export declare const workerErrorMessageSchema: z.ZodObject<{
    type: z.ZodLiteral<"error">;
    requestId: z.ZodOptional<z.core.$ZodBranded<z.ZodString, "RequestId", "out">>;
    error: z.ZodObject<{
        code: z.ZodEnum<{
            "resource-limit": "resource-limit";
            "invalid-message": "invalid-message";
            "unsupported-version": "unsupported-version";
            "initialization-failed": "initialization-failed";
            "import-failed": "import-failed";
            "analysis-failed": "analysis-failed";
            "cancellation-failed": "cancellation-failed";
            "disposal-failed": "disposal-failed";
            "internal-failure": "internal-failure";
        }>;
        stage: z.ZodEnum<{
            analysis: "analysis";
            import: "import";
            protocol: "protocol";
            initialization: "initialization";
            cancellation: "cancellation";
            disposal: "disposal";
        }>;
        message: z.ZodString;
        retryable: z.ZodBoolean;
    }, z.core.$strict>;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>;
export declare const workerInboundMessageSchema: z.ZodUnion<readonly [z.ZodObject<{
    type: z.ZodLiteral<"initialize">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodDiscriminatedUnion<[z.ZodObject<{
    type: z.ZodLiteral<"execute">;
    operation: z.ZodLiteral<"import">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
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
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"execute">;
    operation: z.ZodLiteral<"analysis">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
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
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>], "operation">, z.ZodObject<{
    type: z.ZodLiteral<"cancel">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    targetRequestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"dispose">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>]>;
export declare const workerOutboundMessageSchema: z.ZodUnion<readonly [z.ZodObject<{
    type: z.ZodLiteral<"ready">;
    transport: z.ZodLiteral<"array-buffer-transfer">;
    operations: z.ZodTuple<[z.ZodLiteral<"import">, z.ZodLiteral<"analysis">], null>;
    maxActiveOperations: z.ZodLiteral<1>;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"initialized">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"progress">;
    operation: z.ZodEnum<{
        analysis: "analysis";
        import: "import";
    }>;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    completedWorkUnits: z.ZodNumber;
    totalWorkUnits: z.ZodNumber;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodDiscriminatedUnion<[z.ZodObject<{
    type: z.ZodLiteral<"result">;
    operation: z.ZodLiteral<"import">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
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
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"result">;
    operation: z.ZodLiteral<"analysis">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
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
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>], "operation">, z.ZodObject<{
    type: z.ZodLiteral<"cancel-acknowledged">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    targetRequestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    outcome: z.ZodEnum<{
        accepted: "accepted";
        "already-completed": "already-completed";
    }>;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"cancelled">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    cancellationRequestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"disposed">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"error">;
    requestId: z.ZodOptional<z.core.$ZodBranded<z.ZodString, "RequestId", "out">>;
    error: z.ZodObject<{
        code: z.ZodEnum<{
            "resource-limit": "resource-limit";
            "invalid-message": "invalid-message";
            "unsupported-version": "unsupported-version";
            "initialization-failed": "initialization-failed";
            "import-failed": "import-failed";
            "analysis-failed": "analysis-failed";
            "cancellation-failed": "cancellation-failed";
            "disposal-failed": "disposal-failed";
            "internal-failure": "internal-failure";
        }>;
        stage: z.ZodEnum<{
            analysis: "analysis";
            import: "import";
            protocol: "protocol";
            initialization: "initialization";
            cancellation: "cancellation";
            disposal: "disposal";
        }>;
        message: z.ZodString;
        retryable: z.ZodBoolean;
    }, z.core.$strict>;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>]>;
export declare const workerWireMessageSchema: z.ZodUnion<readonly [z.ZodUnion<readonly [z.ZodObject<{
    type: z.ZodLiteral<"initialize">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodDiscriminatedUnion<[z.ZodObject<{
    type: z.ZodLiteral<"execute">;
    operation: z.ZodLiteral<"import">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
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
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"execute">;
    operation: z.ZodLiteral<"analysis">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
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
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>], "operation">, z.ZodObject<{
    type: z.ZodLiteral<"cancel">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    targetRequestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"dispose">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>]>, z.ZodUnion<readonly [z.ZodObject<{
    type: z.ZodLiteral<"ready">;
    transport: z.ZodLiteral<"array-buffer-transfer">;
    operations: z.ZodTuple<[z.ZodLiteral<"import">, z.ZodLiteral<"analysis">], null>;
    maxActiveOperations: z.ZodLiteral<1>;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"initialized">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"progress">;
    operation: z.ZodEnum<{
        analysis: "analysis";
        import: "import";
    }>;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    completedWorkUnits: z.ZodNumber;
    totalWorkUnits: z.ZodNumber;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodDiscriminatedUnion<[z.ZodObject<{
    type: z.ZodLiteral<"result">;
    operation: z.ZodLiteral<"import">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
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
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"result">;
    operation: z.ZodLiteral<"analysis">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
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
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>], "operation">, z.ZodObject<{
    type: z.ZodLiteral<"cancel-acknowledged">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    targetRequestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    outcome: z.ZodEnum<{
        accepted: "accepted";
        "already-completed": "already-completed";
    }>;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"cancelled">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    cancellationRequestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"disposed">;
    requestId: z.core.$ZodBranded<z.ZodString, "RequestId", "out">;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>, z.ZodObject<{
    type: z.ZodLiteral<"error">;
    requestId: z.ZodOptional<z.core.$ZodBranded<z.ZodString, "RequestId", "out">>;
    error: z.ZodObject<{
        code: z.ZodEnum<{
            "resource-limit": "resource-limit";
            "invalid-message": "invalid-message";
            "unsupported-version": "unsupported-version";
            "initialization-failed": "initialization-failed";
            "import-failed": "import-failed";
            "analysis-failed": "analysis-failed";
            "cancellation-failed": "cancellation-failed";
            "disposal-failed": "disposal-failed";
            "internal-failure": "internal-failure";
        }>;
        stage: z.ZodEnum<{
            analysis: "analysis";
            import: "import";
            protocol: "protocol";
            initialization: "initialization";
            cancellation: "cancellation";
            disposal: "disposal";
        }>;
        message: z.ZodString;
        retryable: z.ZodBoolean;
    }, z.core.$strict>;
    protocolVersion: z.ZodLiteral<1>;
}, z.core.$strict>]>]>;
export type WorkerReadyMessage = z.infer<typeof workerReadyMessageSchema>;
export type WorkerOperation = z.infer<typeof workerOperationSchema>;
export type WorkerInitializeMessage = z.infer<typeof workerInitializeMessageSchema>;
export type WorkerInitializedMessage = z.infer<typeof workerInitializedMessageSchema>;
export type WorkerExecuteImportMessage = z.infer<typeof workerExecuteImportMessageSchema>;
export type WorkerExecuteAnalysisMessage = z.infer<typeof workerExecuteAnalysisMessageSchema>;
export type WorkerExecuteMessage = z.infer<typeof workerExecuteMessageSchema>;
export type WorkerProgressMessage = z.infer<typeof workerProgressMessageSchema>;
export type WorkerImportResultMessage = z.infer<typeof workerImportResultMessageSchema>;
export type WorkerAnalysisResultMessage = z.infer<typeof workerAnalysisResultMessageSchema>;
export type WorkerResultMessage = z.infer<typeof workerResultMessageSchema>;
export type WorkerCancelMessage = z.infer<typeof workerCancelMessageSchema>;
export type WorkerCancelAcknowledgedMessage = z.infer<typeof workerCancelAcknowledgedMessageSchema>;
export type WorkerCancelledMessage = z.infer<typeof workerCancelledMessageSchema>;
export type WorkerDisposeMessage = z.infer<typeof workerDisposeMessageSchema>;
export type WorkerDisposedMessage = z.infer<typeof workerDisposedMessageSchema>;
export type WorkerErrorMessage = z.infer<typeof workerErrorMessageSchema>;
export type WorkerErrorCode = z.infer<typeof workerErrorCodeSchema>;
export type WorkerErrorStage = z.infer<typeof workerErrorStageSchema>;
export type WorkerInboundMessage = z.infer<typeof workerInboundMessageSchema>;
export type WorkerOutboundMessage = z.infer<typeof workerOutboundMessageSchema>;
export type WorkerWireMessage = z.infer<typeof workerWireMessageSchema>;
/**
 * Returns the complete, deterministic transfer list for one validated V1
 * message. The caller relinquishes every listed buffer when posting it.
 */
export declare function getWorkerMessageTransferList(message: WorkerWireMessage): ArrayBuffer[];
/** Checks transfer-list identity, order, and cardinality without copying. */
export declare function hasExactWorkerMessageTransferList(message: WorkerWireMessage, transferList: readonly ArrayBuffer[]): boolean;
export type WorkerProtocolTracePhase = "awaiting-ready" | "awaiting-initialize" | "initializing" | "idle" | "executing" | "cancelling" | "disposing" | "disposed";
export type WorkerProtocolTraceValidation = {
    valid: true;
    phase: WorkerProtocolTracePhase;
    seenRequestIds: readonly RequestId[];
} | {
    valid: false;
    index: number;
    code: "invalid-message" | "invalid-transition" | "request-id-reused" | "correlation-failed" | "progress-regressed";
    message: string;
};
/**
 * Validates a complete ordered host/worker trace without I/O or retained state.
 * Request identifiers are unique for the whole trace, including completed work.
 */
export declare function validateWorkerProtocolTrace(values: readonly unknown[]): WorkerProtocolTraceValidation;
//# sourceMappingURL=worker.d.ts.map