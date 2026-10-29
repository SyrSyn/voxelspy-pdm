import { z } from "zod";
export declare const toleranceSchema: z.ZodObject<{
    distanceMillimetres: z.ZodOptional<z.ZodNumber>;
    angularRadians: z.ZodOptional<z.ZodNumber>;
}, z.core.$strict>;
export type Tolerance = z.infer<typeof toleranceSchema>;
export declare const methodDescriptorSchema: z.ZodObject<{
    id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MethodId", "out">;
    version: z.ZodString;
    parameters: z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>;
}, z.core.$strict>;
export type MethodDescriptor = z.infer<typeof methodDescriptorSchema>;
export declare const modelBindingSchema: z.ZodObject<{
    modelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
    modelToComparison: z.core.$ZodBranded<z.ZodTuple<[z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber, z.ZodNumber], null>, "RigidTransform", "out">;
}, z.core.$strict>;
export declare const analysisRequestSchema: z.ZodObject<{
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
export type AnalysisRequest = z.infer<typeof analysisRequestSchema>;
export declare const preconditionEvidenceSchema: z.ZodObject<{
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    passed: z.ZodLiteral<true>;
    details: z.ZodOptional<z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>>;
}, z.core.$strict>;
export declare const meshAssessmentSchema: z.ZodObject<{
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
}, z.core.$strict>;
export type MeshAssessment = z.infer<typeof meshAssessmentSchema>;
export declare const metricSchema: z.ZodObject<{
    id: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "MetricId", "out">;
    value: z.ZodNumber;
    unit: z.ZodEnum<{
        millimetre: "millimetre";
        count: "count";
        "square-millimetre": "square-millimetre";
        "cubic-millimetre": "cubic-millimetre";
        ratio: "ratio";
    }>;
}, z.core.$strict>;
export type AnalysisMetric = z.infer<typeof metricSchema>;
export declare const changeRegionSchema: z.ZodObject<{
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
}, z.core.$strict>;
export declare const analysisOutcomeSchema: z.ZodUnion<readonly [z.ZodObject<{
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
export type AnalysisOutcome = z.infer<typeof analysisOutcomeSchema>;
export declare const analysisResultSchema: z.ZodObject<{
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
export type AnalysisResult = z.infer<typeof analysisResultSchema>;
export declare const analysisExchangeSchema: z.ZodObject<{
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
/** Malformed messages and runtime failures are errors, not analysis outcomes. */
export declare const analysisErrorSchema: z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    requestId: z.ZodOptional<z.core.$ZodBranded<z.ZodString, "RequestId", "out">>;
    code: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    message: z.ZodString;
    details: z.ZodOptional<z.ZodCustom<Record<string, import("./primitives.js").PortableJsonValue>, Record<string, import("./primitives.js").PortableJsonValue>>>;
}, z.core.$strict>;
export type AnalysisError = z.infer<typeof analysisErrorSchema>;
//# sourceMappingURL=analysis.d.ts.map