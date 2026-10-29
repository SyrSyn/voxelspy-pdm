import { z } from "zod";
export declare const repositoryResourcePathSchema: z.ZodString;
export declare const documentReferenceSchema: z.ZodObject<{
    path: z.ZodString;
    digest: z.ZodObject<{
        algorithm: z.ZodLiteral<"sha256">;
        value: z.ZodString;
    }, z.core.$strict>;
}, z.core.$strict>;
export type DocumentReference = z.infer<typeof documentReferenceSchema>;
export declare const adapterReferenceSchema: z.ZodObject<{
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    version: z.ZodString;
}, z.core.$strict>;
export type AdapterReference = z.infer<typeof adapterReferenceSchema>;
export declare const adapterCapabilitiesSchema: z.ZodObject<{
    sourceUnits: z.ZodEnum<{
        embedded: "embedded";
        "declaration-required": "declaration-required";
        "user-resolution-supported": "user-resolution-supported";
    }>;
    sourceAxes: z.ZodEnum<{
        embedded: "embedded";
        "declaration-required": "declaration-required";
        "user-resolution-supported": "user-resolution-supported";
    }>;
    assemblies: z.ZodEnum<{
        preserve: "preserve";
        "flatten-with-warning": "flatten-with-warning";
        reject: "reject";
        "not-applicable": "not-applicable";
    }>;
    tessellationProvenance: z.ZodEnum<{
        preserve: "preserve";
        "not-applicable": "not-applicable";
        produce: "produce";
    }>;
    externalResources: z.ZodEnum<{
        reject: "reject";
        "embedded-only": "embedded-only";
        resolve: "resolve";
    }>;
    archiveCompression: z.ZodEnum<{
        "not-applicable": "not-applicable";
        "stored-only": "stored-only";
        "bounded-compressed-evidence-required": "bounded-compressed-evidence-required";
    }>;
    nativeStep: z.ZodEnum<{
        unavailable: "unavailable";
        "release-evidence-required": "release-evidence-required";
    }>;
}, z.core.$strict>;
export type AdapterCapabilities = z.infer<typeof adapterCapabilitiesSchema>;
export declare const importerAdapterDescriptorSchema: z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    version: z.ZodString;
    inputContractVersion: z.ZodLiteral<1>;
    inputTransport: z.ZodLiteral<"owned-byte-buffer">;
    runtimeKinds: z.ZodArray<z.ZodEnum<{
        "browser-worker": "browser-worker";
        "node-worker": "node-worker";
    }>>;
    formats: z.ZodArray<z.ZodObject<{
        formatId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        mediaTypes: z.ZodArray<z.ZodString>;
        extensions: z.ZodArray<z.ZodString>;
    }, z.core.$strict>>;
    capabilities: z.ZodObject<{
        sourceUnits: z.ZodEnum<{
            embedded: "embedded";
            "declaration-required": "declaration-required";
            "user-resolution-supported": "user-resolution-supported";
        }>;
        sourceAxes: z.ZodEnum<{
            embedded: "embedded";
            "declaration-required": "declaration-required";
            "user-resolution-supported": "user-resolution-supported";
        }>;
        assemblies: z.ZodEnum<{
            preserve: "preserve";
            "flatten-with-warning": "flatten-with-warning";
            reject: "reject";
            "not-applicable": "not-applicable";
        }>;
        tessellationProvenance: z.ZodEnum<{
            preserve: "preserve";
            "not-applicable": "not-applicable";
            produce: "produce";
        }>;
        externalResources: z.ZodEnum<{
            reject: "reject";
            "embedded-only": "embedded-only";
            resolve: "resolve";
        }>;
        archiveCompression: z.ZodEnum<{
            "not-applicable": "not-applicable";
            "stored-only": "stored-only";
            "bounded-compressed-evidence-required": "bounded-compressed-evidence-required";
        }>;
        nativeStep: z.ZodEnum<{
            unavailable: "unavailable";
            "release-evidence-required": "release-evidence-required";
        }>;
    }, z.core.$strict>;
    dependencyInventory: z.ZodObject<{
        path: z.ZodString;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type ImporterAdapterDescriptor = z.infer<typeof importerAdapterDescriptorSchema>;
export declare const importerRegistrySchema: z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    registryVersion: z.ZodString;
    adapters: z.ZodArray<z.ZodObject<{
        contractVersion: z.ZodLiteral<1>;
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        version: z.ZodString;
        inputContractVersion: z.ZodLiteral<1>;
        inputTransport: z.ZodLiteral<"owned-byte-buffer">;
        runtimeKinds: z.ZodArray<z.ZodEnum<{
            "browser-worker": "browser-worker";
            "node-worker": "node-worker";
        }>>;
        formats: z.ZodArray<z.ZodObject<{
            formatId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            mediaTypes: z.ZodArray<z.ZodString>;
            extensions: z.ZodArray<z.ZodString>;
        }, z.core.$strict>>;
        capabilities: z.ZodObject<{
            sourceUnits: z.ZodEnum<{
                embedded: "embedded";
                "declaration-required": "declaration-required";
                "user-resolution-supported": "user-resolution-supported";
            }>;
            sourceAxes: z.ZodEnum<{
                embedded: "embedded";
                "declaration-required": "declaration-required";
                "user-resolution-supported": "user-resolution-supported";
            }>;
            assemblies: z.ZodEnum<{
                preserve: "preserve";
                "flatten-with-warning": "flatten-with-warning";
                reject: "reject";
                "not-applicable": "not-applicable";
            }>;
            tessellationProvenance: z.ZodEnum<{
                preserve: "preserve";
                "not-applicable": "not-applicable";
                produce: "produce";
            }>;
            externalResources: z.ZodEnum<{
                reject: "reject";
                "embedded-only": "embedded-only";
                resolve: "resolve";
            }>;
            archiveCompression: z.ZodEnum<{
                "not-applicable": "not-applicable";
                "stored-only": "stored-only";
                "bounded-compressed-evidence-required": "bounded-compressed-evidence-required";
            }>;
            nativeStep: z.ZodEnum<{
                unavailable: "unavailable";
                "release-evidence-required": "release-evidence-required";
            }>;
        }, z.core.$strict>;
        dependencyInventory: z.ZodObject<{
            path: z.ZodString;
            digest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type ImporterRegistry = z.infer<typeof importerRegistrySchema>;
export declare const dependencyComponentSchema: z.ZodObject<{
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    name: z.ZodString;
    version: z.ZodString;
    role: z.ZodEnum<{
        runtime: "runtime";
        wasm: "wasm";
        native: "native";
    }>;
    artifactDigests: z.ZodArray<z.ZodObject<{
        algorithm: z.ZodLiteral<"sha256">;
        value: z.ZodString;
    }, z.core.$strict>>;
    licenseExpression: z.ZodString;
    licenseTextPaths: z.ZodArray<z.ZodString>;
    noticePaths: z.ZodArray<z.ZodString>;
    sourceUrl: z.ZodOptional<z.ZodPipe<z.ZodString, z.ZodURL>>;
    review: z.ZodObject<{
        status: z.ZodEnum<{
            approved: "approved";
            pending: "pending";
            blocked: "blocked";
        }>;
        reference: z.ZodString;
    }, z.core.$strict>;
}, z.core.$strict>;
export declare const dependencyInventorySchema: z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    adapter: z.ZodObject<{
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        version: z.ZodString;
    }, z.core.$strict>;
    components: z.ZodArray<z.ZodObject<{
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        name: z.ZodString;
        version: z.ZodString;
        role: z.ZodEnum<{
            runtime: "runtime";
            wasm: "wasm";
            native: "native";
        }>;
        artifactDigests: z.ZodArray<z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>>;
        licenseExpression: z.ZodString;
        licenseTextPaths: z.ZodArray<z.ZodString>;
        noticePaths: z.ZodArray<z.ZodString>;
        sourceUrl: z.ZodOptional<z.ZodPipe<z.ZodString, z.ZodURL>>;
        review: z.ZodObject<{
            status: z.ZodEnum<{
                approved: "approved";
                pending: "pending";
                blocked: "blocked";
            }>;
            reference: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type DependencyInventory = z.infer<typeof dependencyInventorySchema>;
export declare const fixtureAssetSchema: z.ZodObject<{
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    path: z.ZodString;
    formatId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    mediaType: z.ZodString;
    bytes: z.ZodNumber;
    digest: z.ZodObject<{
        algorithm: z.ZodLiteral<"sha256">;
        value: z.ZodString;
    }, z.core.$strict>;
    provenance: z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"project-generated">;
        generator: z.ZodObject<{
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            version: z.ZodString;
            parametersDigest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>;
        licensePath: z.ZodString;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"third-party">;
        sourceUrl: z.ZodPipe<z.ZodString, z.ZodURL>;
        licenseExpression: z.ZodString;
        licenseTextPaths: z.ZodArray<z.ZodString>;
        noticePaths: z.ZodArray<z.ZodString>;
        redistributionReview: z.ZodObject<{
            status: z.ZodEnum<{
                approved: "approved";
                pending: "pending";
                blocked: "blocked";
            }>;
            reference: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>], "kind">;
}, z.core.$strict>;
export declare const fixtureOutcomeSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    kind: z.ZodLiteral<"success">;
    outputDigest: z.ZodObject<{
        algorithm: z.ZodLiteral<"sha256">;
        value: z.ZodString;
    }, z.core.$strict>;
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
    warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
    meshes: z.ZodNumber;
    vertices: z.ZodNumber;
    triangles: z.ZodNumber;
    assemblyNodes: z.ZodNumber;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"failure">;
    code: z.ZodEnum<{
        "invalid-input": "invalid-input";
        "unsupported-input": "unsupported-input";
        "unsafe-archive": "unsafe-archive";
        "resource-limit": "resource-limit";
        "needs-input": "needs-input";
    }>;
    warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
}, z.core.$strict>], "kind">;
export type FixtureOutcome = z.infer<typeof fixtureOutcomeSchema>;
export declare const fixtureCaseSchema: z.ZodObject<{
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    assetId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    adapter: z.ZodObject<{
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        version: z.ZodString;
    }, z.core.$strict>;
    targetModelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
    formatId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    sourceName: z.ZodString;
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
    expectation: z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"success">;
        outputDigest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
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
        warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
        meshes: z.ZodNumber;
        vertices: z.ZodNumber;
        triangles: z.ZodNumber;
        assemblyNodes: z.ZodNumber;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"failure">;
        code: z.ZodEnum<{
            "invalid-input": "invalid-input";
            "unsupported-input": "unsupported-input";
            "unsafe-archive": "unsafe-archive";
            "resource-limit": "resource-limit";
            "needs-input": "needs-input";
        }>;
        warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
    }, z.core.$strict>], "kind">;
}, z.core.$strict>;
export declare const fixtureManifestSchema: z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    version: z.ZodString;
    assets: z.ZodArray<z.ZodObject<{
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        path: z.ZodString;
        formatId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        mediaType: z.ZodString;
        bytes: z.ZodNumber;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
        provenance: z.ZodDiscriminatedUnion<[z.ZodObject<{
            kind: z.ZodLiteral<"project-generated">;
            generator: z.ZodObject<{
                id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                version: z.ZodString;
                parametersDigest: z.ZodObject<{
                    algorithm: z.ZodLiteral<"sha256">;
                    value: z.ZodString;
                }, z.core.$strict>;
            }, z.core.$strict>;
            licensePath: z.ZodString;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"third-party">;
            sourceUrl: z.ZodPipe<z.ZodString, z.ZodURL>;
            licenseExpression: z.ZodString;
            licenseTextPaths: z.ZodArray<z.ZodString>;
            noticePaths: z.ZodArray<z.ZodString>;
            redistributionReview: z.ZodObject<{
                status: z.ZodEnum<{
                    approved: "approved";
                    pending: "pending";
                    blocked: "blocked";
                }>;
                reference: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>], "kind">;
    }, z.core.$strict>>;
    cases: z.ZodArray<z.ZodObject<{
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        assetId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        adapter: z.ZodObject<{
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            version: z.ZodString;
        }, z.core.$strict>;
        targetModelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
        formatId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        sourceName: z.ZodString;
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
        expectation: z.ZodDiscriminatedUnion<[z.ZodObject<{
            kind: z.ZodLiteral<"success">;
            outputDigest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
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
            warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
            meshes: z.ZodNumber;
            vertices: z.ZodNumber;
            triangles: z.ZodNumber;
            assemblyNodes: z.ZodNumber;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"failure">;
            code: z.ZodEnum<{
                "invalid-input": "invalid-input";
                "unsupported-input": "unsupported-input";
                "unsafe-archive": "unsafe-archive";
                "resource-limit": "resource-limit";
                "needs-input": "needs-input";
            }>;
            warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
        }, z.core.$strict>], "kind">;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type FixtureManifest = z.infer<typeof fixtureManifestSchema>;
export declare const benchmarkEnvironmentSchema: z.ZodObject<{
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    runtime: z.ZodObject<{
        kind: z.ZodEnum<{
            browser: "browser";
            node: "node";
        }>;
        name: z.ZodString;
        version: z.ZodString;
    }, z.core.$strict>;
    osFamily: z.ZodEnum<{
        linux: "linux";
        macos: "macos";
        windows: "windows";
        android: "android";
        ios: "ios";
        other: "other";
    }>;
    architecture: z.ZodEnum<{
        other: "other";
        x64: "x64";
        arm64: "arm64";
    }>;
    logicalCores: z.ZodNumber;
    memoryBytes: z.ZodNumber;
    hardwareClass: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
}, z.core.$strict>;
export declare const benchmarkMetricPolicySchema: z.ZodObject<{
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    unit: z.ZodEnum<{
        microsecond: "microsecond";
        byte: "byte";
        count: "count";
    }>;
    aggregation: z.ZodEnum<{
        max: "max";
        median: "median";
        "nearest-rank-p95": "nearest-rank-p95";
    }>;
    comparator: z.ZodEnum<{
        "less-than-or-equal": "less-than-or-equal";
        "greater-than-or-equal": "greater-than-or-equal";
    }>;
    threshold: z.ZodNumber;
}, z.core.$strict>;
export declare const benchmarkTierSchema: z.ZodObject<{
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    classification: z.ZodEnum<{
        research: "research";
        release: "release";
    }>;
    workload: z.ZodObject<{
        inputBytes: z.ZodNumber;
        expandedBytes: z.ZodOptional<z.ZodNumber>;
        meshes: z.ZodNumber;
        instances: z.ZodNumber;
        nodes: z.ZodNumber;
        vertices: z.ZodNumber;
        triangles: z.ZodNumber;
    }, z.core.$strict>;
    repetitions: z.ZodObject<{
        warmup: z.ZodNumber;
        measured: z.ZodNumber;
    }, z.core.$strict>;
    metrics: z.ZodArray<z.ZodObject<{
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        unit: z.ZodEnum<{
            microsecond: "microsecond";
            byte: "byte";
            count: "count";
        }>;
        aggregation: z.ZodEnum<{
            max: "max";
            median: "median";
            "nearest-rank-p95": "nearest-rank-p95";
        }>;
        comparator: z.ZodEnum<{
            "less-than-or-equal": "less-than-or-equal";
            "greater-than-or-equal": "greater-than-or-equal";
        }>;
        threshold: z.ZodNumber;
    }, z.core.$strict>>;
}, z.core.$strict>;
export declare const benchmarkManifestSchema: z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    version: z.ZodString;
    environments: z.ZodArray<z.ZodObject<{
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        runtime: z.ZodObject<{
            kind: z.ZodEnum<{
                browser: "browser";
                node: "node";
            }>;
            name: z.ZodString;
            version: z.ZodString;
        }, z.core.$strict>;
        osFamily: z.ZodEnum<{
            linux: "linux";
            macos: "macos";
            windows: "windows";
            android: "android";
            ios: "ios";
            other: "other";
        }>;
        architecture: z.ZodEnum<{
            other: "other";
            x64: "x64";
            arm64: "arm64";
        }>;
        logicalCores: z.ZodNumber;
        memoryBytes: z.ZodNumber;
        hardwareClass: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    }, z.core.$strict>>;
    tiers: z.ZodArray<z.ZodObject<{
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        classification: z.ZodEnum<{
            research: "research";
            release: "release";
        }>;
        workload: z.ZodObject<{
            inputBytes: z.ZodNumber;
            expandedBytes: z.ZodOptional<z.ZodNumber>;
            meshes: z.ZodNumber;
            instances: z.ZodNumber;
            nodes: z.ZodNumber;
            vertices: z.ZodNumber;
            triangles: z.ZodNumber;
        }, z.core.$strict>;
        repetitions: z.ZodObject<{
            warmup: z.ZodNumber;
            measured: z.ZodNumber;
        }, z.core.$strict>;
        metrics: z.ZodArray<z.ZodObject<{
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            unit: z.ZodEnum<{
                microsecond: "microsecond";
                byte: "byte";
                count: "count";
            }>;
            aggregation: z.ZodEnum<{
                max: "max";
                median: "median";
                "nearest-rank-p95": "nearest-rank-p95";
            }>;
            comparator: z.ZodEnum<{
                "less-than-or-equal": "less-than-or-equal";
                "greater-than-or-equal": "greater-than-or-equal";
            }>;
            threshold: z.ZodNumber;
        }, z.core.$strict>>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type BenchmarkManifest = z.infer<typeof benchmarkManifestSchema>;
export declare const releaseGateSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    kind: z.ZodLiteral<"fixture-cases">;
    caseIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    required: z.ZodBoolean;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"deterministic-replay">;
    caseId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    minimumRuns: z.ZodNumber;
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    required: z.ZodBoolean;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"capability-evidence">;
    capability: z.ZodEnum<{
        "bounded-archive-compression": "bounded-archive-compression";
        "native-step": "native-step";
        "external-resource-resolution": "external-resource-resolution";
    }>;
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    required: z.ZodBoolean;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"fixture-licenses">;
    assetIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    required: z.ZodBoolean;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"dependency-licenses">;
    componentIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    required: z.ZodBoolean;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"benchmark">;
    tierId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    environmentId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    metricId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    required: z.ZodBoolean;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"network-isolation">;
    maximumRequests: z.ZodNumber;
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    required: z.ZodBoolean;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"security-audit">;
    maximumAdvisories: z.ZodObject<{
        critical: z.ZodNumber;
        high: z.ZodNumber;
        moderate: z.ZodNumber;
        low: z.ZodNumber;
    }, z.core.$strict>;
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    required: z.ZodBoolean;
}, z.core.$strict>], "kind">;
export type ReleaseGate = z.infer<typeof releaseGateSchema>;
export declare const releasePolicySchema: z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    version: z.ZodString;
    subject: z.ZodObject<{
        adapter: z.ZodObject<{
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            version: z.ZodString;
        }, z.core.$strict>;
        artifactDigest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
    registry: z.ZodObject<{
        path: z.ZodString;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
    fixtures: z.ZodObject<{
        path: z.ZodString;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
    benchmarks: z.ZodObject<{
        path: z.ZodString;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
    dependencies: z.ZodObject<{
        path: z.ZodString;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
    gates: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"fixture-cases">;
        caseIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        required: z.ZodBoolean;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"deterministic-replay">;
        caseId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        minimumRuns: z.ZodNumber;
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        required: z.ZodBoolean;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"capability-evidence">;
        capability: z.ZodEnum<{
            "bounded-archive-compression": "bounded-archive-compression";
            "native-step": "native-step";
            "external-resource-resolution": "external-resource-resolution";
        }>;
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        required: z.ZodBoolean;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"fixture-licenses">;
        assetIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        required: z.ZodBoolean;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"dependency-licenses">;
        componentIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        required: z.ZodBoolean;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"benchmark">;
        tierId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        environmentId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        metricId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        required: z.ZodBoolean;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"network-isolation">;
        maximumRequests: z.ZodNumber;
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        required: z.ZodBoolean;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"security-audit">;
        maximumAdvisories: z.ZodObject<{
            critical: z.ZodNumber;
            high: z.ZodNumber;
            moderate: z.ZodNumber;
            low: z.ZodNumber;
        }, z.core.$strict>;
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        required: z.ZodBoolean;
    }, z.core.$strict>], "kind">>;
}, z.core.$strict>;
export type ReleasePolicy = z.infer<typeof releasePolicySchema>;
export declare const releaseObservationSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    kind: z.ZodLiteral<"fixture-cases">;
    cases: z.ZodArray<z.ZodObject<{
        caseId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        assetDigest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
        outcome: z.ZodDiscriminatedUnion<[z.ZodObject<{
            kind: z.ZodLiteral<"success">;
            outputDigest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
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
            warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
            meshes: z.ZodNumber;
            vertices: z.ZodNumber;
            triangles: z.ZodNumber;
            assemblyNodes: z.ZodNumber;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"failure">;
            code: z.ZodEnum<{
                "invalid-input": "invalid-input";
                "unsupported-input": "unsupported-input";
                "unsafe-archive": "unsafe-archive";
                "resource-limit": "resource-limit";
                "needs-input": "needs-input";
            }>;
            warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
        }, z.core.$strict>], "kind">;
    }, z.core.$strict>>;
    gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"deterministic-replay">;
    caseId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    runDigests: z.ZodArray<z.ZodObject<{
        algorithm: z.ZodLiteral<"sha256">;
        value: z.ZodString;
    }, z.core.$strict>>;
    gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"capability-evidence">;
    capability: z.ZodEnum<{
        "bounded-archive-compression": "bounded-archive-compression";
        "native-step": "native-step";
        "external-resource-resolution": "external-resource-resolution";
    }>;
    passed: z.ZodBoolean;
    evidenceDigest: z.ZodObject<{
        algorithm: z.ZodLiteral<"sha256">;
        value: z.ZodString;
    }, z.core.$strict>;
    gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"fixture-licenses">;
    reviewedAssetIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
    gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"dependency-licenses">;
    reviewedComponentIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
    gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"benchmark">;
    tierId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    environmentId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    metricId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    samples: z.ZodArray<z.ZodNumber>;
    gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"network-isolation">;
    requests: z.ZodNumber;
    gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
}, z.core.$strict>, z.ZodObject<{
    kind: z.ZodLiteral<"security-audit">;
    advisoryDatabaseDigest: z.ZodObject<{
        algorithm: z.ZodLiteral<"sha256">;
        value: z.ZodString;
    }, z.core.$strict>;
    advisories: z.ZodObject<{
        critical: z.ZodNumber;
        high: z.ZodNumber;
        moderate: z.ZodNumber;
        low: z.ZodNumber;
    }, z.core.$strict>;
    gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
}, z.core.$strict>], "kind">;
export type ReleaseObservation = z.infer<typeof releaseObservationSchema>;
export declare const releaseEvidenceSchema: z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    policy: z.ZodObject<{
        path: z.ZodString;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
    subject: z.ZodObject<{
        adapter: z.ZodObject<{
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            version: z.ZodString;
        }, z.core.$strict>;
        artifactDigest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
    registry: z.ZodObject<{
        path: z.ZodString;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
    fixtures: z.ZodObject<{
        path: z.ZodString;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
    benchmarks: z.ZodObject<{
        path: z.ZodString;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
    dependencies: z.ZodObject<{
        path: z.ZodString;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
    harness: z.ZodObject<{
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        version: z.ZodString;
        sourceRevision: z.ZodString;
    }, z.core.$strict>;
    observations: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"fixture-cases">;
        cases: z.ZodArray<z.ZodObject<{
            caseId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            assetDigest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
            outcome: z.ZodDiscriminatedUnion<[z.ZodObject<{
                kind: z.ZodLiteral<"success">;
                outputDigest: z.ZodObject<{
                    algorithm: z.ZodLiteral<"sha256">;
                    value: z.ZodString;
                }, z.core.$strict>;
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
                warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
                meshes: z.ZodNumber;
                vertices: z.ZodNumber;
                triangles: z.ZodNumber;
                assemblyNodes: z.ZodNumber;
            }, z.core.$strict>, z.ZodObject<{
                kind: z.ZodLiteral<"failure">;
                code: z.ZodEnum<{
                    "invalid-input": "invalid-input";
                    "unsupported-input": "unsupported-input";
                    "unsafe-archive": "unsafe-archive";
                    "resource-limit": "resource-limit";
                    "needs-input": "needs-input";
                }>;
                warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
            }, z.core.$strict>], "kind">;
        }, z.core.$strict>>;
        gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"deterministic-replay">;
        caseId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        runDigests: z.ZodArray<z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>>;
        gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"capability-evidence">;
        capability: z.ZodEnum<{
            "bounded-archive-compression": "bounded-archive-compression";
            "native-step": "native-step";
            "external-resource-resolution": "external-resource-resolution";
        }>;
        passed: z.ZodBoolean;
        evidenceDigest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
        gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"fixture-licenses">;
        reviewedAssetIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
        gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"dependency-licenses">;
        reviewedComponentIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
        gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"benchmark">;
        tierId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        environmentId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        metricId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        samples: z.ZodArray<z.ZodNumber>;
        gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"network-isolation">;
        requests: z.ZodNumber;
        gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    }, z.core.$strict>, z.ZodObject<{
        kind: z.ZodLiteral<"security-audit">;
        advisoryDatabaseDigest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
        advisories: z.ZodObject<{
            critical: z.ZodNumber;
            high: z.ZodNumber;
            moderate: z.ZodNumber;
            low: z.ZodNumber;
        }, z.core.$strict>;
        gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    }, z.core.$strict>], "kind">>;
}, z.core.$strict>;
export type ReleaseEvidence = z.infer<typeof releaseEvidenceSchema>;
export declare const releaseEvaluationInputSchema: z.ZodObject<{
    policyReference: z.ZodObject<{
        path: z.ZodString;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
    policy: z.ZodObject<{
        contractVersion: z.ZodLiteral<1>;
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        version: z.ZodString;
        subject: z.ZodObject<{
            adapter: z.ZodObject<{
                id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                version: z.ZodString;
            }, z.core.$strict>;
            artifactDigest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>;
        registry: z.ZodObject<{
            path: z.ZodString;
            digest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>;
        fixtures: z.ZodObject<{
            path: z.ZodString;
            digest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>;
        benchmarks: z.ZodObject<{
            path: z.ZodString;
            digest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>;
        dependencies: z.ZodObject<{
            path: z.ZodString;
            digest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>;
        gates: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
            kind: z.ZodLiteral<"fixture-cases">;
            caseIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            required: z.ZodBoolean;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"deterministic-replay">;
            caseId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            minimumRuns: z.ZodNumber;
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            required: z.ZodBoolean;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"capability-evidence">;
            capability: z.ZodEnum<{
                "bounded-archive-compression": "bounded-archive-compression";
                "native-step": "native-step";
                "external-resource-resolution": "external-resource-resolution";
            }>;
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            required: z.ZodBoolean;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"fixture-licenses">;
            assetIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            required: z.ZodBoolean;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"dependency-licenses">;
            componentIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            required: z.ZodBoolean;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"benchmark">;
            tierId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            environmentId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            metricId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            required: z.ZodBoolean;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"network-isolation">;
            maximumRequests: z.ZodNumber;
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            required: z.ZodBoolean;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"security-audit">;
            maximumAdvisories: z.ZodObject<{
                critical: z.ZodNumber;
                high: z.ZodNumber;
                moderate: z.ZodNumber;
                low: z.ZodNumber;
            }, z.core.$strict>;
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            required: z.ZodBoolean;
        }, z.core.$strict>], "kind">>;
    }, z.core.$strict>;
    evidence: z.ZodObject<{
        contractVersion: z.ZodLiteral<1>;
        policy: z.ZodObject<{
            path: z.ZodString;
            digest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>;
        subject: z.ZodObject<{
            adapter: z.ZodObject<{
                id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                version: z.ZodString;
            }, z.core.$strict>;
            artifactDigest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>;
        registry: z.ZodObject<{
            path: z.ZodString;
            digest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>;
        fixtures: z.ZodObject<{
            path: z.ZodString;
            digest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>;
        benchmarks: z.ZodObject<{
            path: z.ZodString;
            digest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>;
        dependencies: z.ZodObject<{
            path: z.ZodString;
            digest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>;
        harness: z.ZodObject<{
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            version: z.ZodString;
            sourceRevision: z.ZodString;
        }, z.core.$strict>;
        observations: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
            kind: z.ZodLiteral<"fixture-cases">;
            cases: z.ZodArray<z.ZodObject<{
                caseId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                assetDigest: z.ZodObject<{
                    algorithm: z.ZodLiteral<"sha256">;
                    value: z.ZodString;
                }, z.core.$strict>;
                outcome: z.ZodDiscriminatedUnion<[z.ZodObject<{
                    kind: z.ZodLiteral<"success">;
                    outputDigest: z.ZodObject<{
                        algorithm: z.ZodLiteral<"sha256">;
                        value: z.ZodString;
                    }, z.core.$strict>;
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
                    warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
                    meshes: z.ZodNumber;
                    vertices: z.ZodNumber;
                    triangles: z.ZodNumber;
                    assemblyNodes: z.ZodNumber;
                }, z.core.$strict>, z.ZodObject<{
                    kind: z.ZodLiteral<"failure">;
                    code: z.ZodEnum<{
                        "invalid-input": "invalid-input";
                        "unsupported-input": "unsupported-input";
                        "unsafe-archive": "unsafe-archive";
                        "resource-limit": "resource-limit";
                        "needs-input": "needs-input";
                    }>;
                    warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
                }, z.core.$strict>], "kind">;
            }, z.core.$strict>>;
            gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"deterministic-replay">;
            caseId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            runDigests: z.ZodArray<z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>>;
            gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"capability-evidence">;
            capability: z.ZodEnum<{
                "bounded-archive-compression": "bounded-archive-compression";
                "native-step": "native-step";
                "external-resource-resolution": "external-resource-resolution";
            }>;
            passed: z.ZodBoolean;
            evidenceDigest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
            gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"fixture-licenses">;
            reviewedAssetIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
            gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"dependency-licenses">;
            reviewedComponentIds: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
            gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"benchmark">;
            tierId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            environmentId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            metricId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            samples: z.ZodArray<z.ZodNumber>;
            gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"network-isolation">;
            requests: z.ZodNumber;
            gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        }, z.core.$strict>, z.ZodObject<{
            kind: z.ZodLiteral<"security-audit">;
            advisoryDatabaseDigest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
            advisories: z.ZodObject<{
                critical: z.ZodNumber;
                high: z.ZodNumber;
                moderate: z.ZodNumber;
                low: z.ZodNumber;
            }, z.core.$strict>;
            gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        }, z.core.$strict>], "kind">>;
    }, z.core.$strict>;
    registryReference: z.ZodObject<{
        path: z.ZodString;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
    registry: z.ZodObject<{
        contractVersion: z.ZodLiteral<1>;
        registryVersion: z.ZodString;
        adapters: z.ZodArray<z.ZodObject<{
            contractVersion: z.ZodLiteral<1>;
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            version: z.ZodString;
            inputContractVersion: z.ZodLiteral<1>;
            inputTransport: z.ZodLiteral<"owned-byte-buffer">;
            runtimeKinds: z.ZodArray<z.ZodEnum<{
                "browser-worker": "browser-worker";
                "node-worker": "node-worker";
            }>>;
            formats: z.ZodArray<z.ZodObject<{
                formatId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                mediaTypes: z.ZodArray<z.ZodString>;
                extensions: z.ZodArray<z.ZodString>;
            }, z.core.$strict>>;
            capabilities: z.ZodObject<{
                sourceUnits: z.ZodEnum<{
                    embedded: "embedded";
                    "declaration-required": "declaration-required";
                    "user-resolution-supported": "user-resolution-supported";
                }>;
                sourceAxes: z.ZodEnum<{
                    embedded: "embedded";
                    "declaration-required": "declaration-required";
                    "user-resolution-supported": "user-resolution-supported";
                }>;
                assemblies: z.ZodEnum<{
                    preserve: "preserve";
                    "flatten-with-warning": "flatten-with-warning";
                    reject: "reject";
                    "not-applicable": "not-applicable";
                }>;
                tessellationProvenance: z.ZodEnum<{
                    preserve: "preserve";
                    "not-applicable": "not-applicable";
                    produce: "produce";
                }>;
                externalResources: z.ZodEnum<{
                    reject: "reject";
                    "embedded-only": "embedded-only";
                    resolve: "resolve";
                }>;
                archiveCompression: z.ZodEnum<{
                    "not-applicable": "not-applicable";
                    "stored-only": "stored-only";
                    "bounded-compressed-evidence-required": "bounded-compressed-evidence-required";
                }>;
                nativeStep: z.ZodEnum<{
                    unavailable: "unavailable";
                    "release-evidence-required": "release-evidence-required";
                }>;
            }, z.core.$strict>;
            dependencyInventory: z.ZodObject<{
                path: z.ZodString;
                digest: z.ZodObject<{
                    algorithm: z.ZodLiteral<"sha256">;
                    value: z.ZodString;
                }, z.core.$strict>;
            }, z.core.$strict>;
        }, z.core.$strict>>;
    }, z.core.$strict>;
    fixtureReference: z.ZodObject<{
        path: z.ZodString;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
    fixtures: z.ZodObject<{
        contractVersion: z.ZodLiteral<1>;
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        version: z.ZodString;
        assets: z.ZodArray<z.ZodObject<{
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            path: z.ZodString;
            formatId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            mediaType: z.ZodString;
            bytes: z.ZodNumber;
            digest: z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>;
            provenance: z.ZodDiscriminatedUnion<[z.ZodObject<{
                kind: z.ZodLiteral<"project-generated">;
                generator: z.ZodObject<{
                    id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                    version: z.ZodString;
                    parametersDigest: z.ZodObject<{
                        algorithm: z.ZodLiteral<"sha256">;
                        value: z.ZodString;
                    }, z.core.$strict>;
                }, z.core.$strict>;
                licensePath: z.ZodString;
            }, z.core.$strict>, z.ZodObject<{
                kind: z.ZodLiteral<"third-party">;
                sourceUrl: z.ZodPipe<z.ZodString, z.ZodURL>;
                licenseExpression: z.ZodString;
                licenseTextPaths: z.ZodArray<z.ZodString>;
                noticePaths: z.ZodArray<z.ZodString>;
                redistributionReview: z.ZodObject<{
                    status: z.ZodEnum<{
                        approved: "approved";
                        pending: "pending";
                        blocked: "blocked";
                    }>;
                    reference: z.ZodString;
                }, z.core.$strict>;
            }, z.core.$strict>], "kind">;
        }, z.core.$strict>>;
        cases: z.ZodArray<z.ZodObject<{
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            assetId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            adapter: z.ZodObject<{
                id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                version: z.ZodString;
            }, z.core.$strict>;
            targetModelId: z.core.$ZodBranded<z.core.$ZodBranded<z.ZodString, "EntityId", "out">, "ModelId", "out">;
            formatId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            sourceName: z.ZodString;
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
            expectation: z.ZodDiscriminatedUnion<[z.ZodObject<{
                kind: z.ZodLiteral<"success">;
                outputDigest: z.ZodObject<{
                    algorithm: z.ZodLiteral<"sha256">;
                    value: z.ZodString;
                }, z.core.$strict>;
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
                warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
                meshes: z.ZodNumber;
                vertices: z.ZodNumber;
                triangles: z.ZodNumber;
                assemblyNodes: z.ZodNumber;
            }, z.core.$strict>, z.ZodObject<{
                kind: z.ZodLiteral<"failure">;
                code: z.ZodEnum<{
                    "invalid-input": "invalid-input";
                    "unsupported-input": "unsupported-input";
                    "unsafe-archive": "unsafe-archive";
                    "resource-limit": "resource-limit";
                    "needs-input": "needs-input";
                }>;
                warningCodes: z.ZodArray<z.core.$ZodBranded<z.ZodString, "EntityId", "out">>;
            }, z.core.$strict>], "kind">;
        }, z.core.$strict>>;
    }, z.core.$strict>;
    benchmarkReference: z.ZodObject<{
        path: z.ZodString;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
    benchmarks: z.ZodObject<{
        contractVersion: z.ZodLiteral<1>;
        id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        version: z.ZodString;
        environments: z.ZodArray<z.ZodObject<{
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            runtime: z.ZodObject<{
                kind: z.ZodEnum<{
                    browser: "browser";
                    node: "node";
                }>;
                name: z.ZodString;
                version: z.ZodString;
            }, z.core.$strict>;
            osFamily: z.ZodEnum<{
                linux: "linux";
                macos: "macos";
                windows: "windows";
                android: "android";
                ios: "ios";
                other: "other";
            }>;
            architecture: z.ZodEnum<{
                other: "other";
                x64: "x64";
                arm64: "arm64";
            }>;
            logicalCores: z.ZodNumber;
            memoryBytes: z.ZodNumber;
            hardwareClass: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        }, z.core.$strict>>;
        tiers: z.ZodArray<z.ZodObject<{
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            classification: z.ZodEnum<{
                research: "research";
                release: "release";
            }>;
            workload: z.ZodObject<{
                inputBytes: z.ZodNumber;
                expandedBytes: z.ZodOptional<z.ZodNumber>;
                meshes: z.ZodNumber;
                instances: z.ZodNumber;
                nodes: z.ZodNumber;
                vertices: z.ZodNumber;
                triangles: z.ZodNumber;
            }, z.core.$strict>;
            repetitions: z.ZodObject<{
                warmup: z.ZodNumber;
                measured: z.ZodNumber;
            }, z.core.$strict>;
            metrics: z.ZodArray<z.ZodObject<{
                id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
                unit: z.ZodEnum<{
                    microsecond: "microsecond";
                    byte: "byte";
                    count: "count";
                }>;
                aggregation: z.ZodEnum<{
                    max: "max";
                    median: "median";
                    "nearest-rank-p95": "nearest-rank-p95";
                }>;
                comparator: z.ZodEnum<{
                    "less-than-or-equal": "less-than-or-equal";
                    "greater-than-or-equal": "greater-than-or-equal";
                }>;
                threshold: z.ZodNumber;
            }, z.core.$strict>>;
        }, z.core.$strict>>;
    }, z.core.$strict>;
    dependencyReference: z.ZodObject<{
        path: z.ZodString;
        digest: z.ZodObject<{
            algorithm: z.ZodLiteral<"sha256">;
            value: z.ZodString;
        }, z.core.$strict>;
    }, z.core.$strict>;
    dependencies: z.ZodObject<{
        contractVersion: z.ZodLiteral<1>;
        adapter: z.ZodObject<{
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            version: z.ZodString;
        }, z.core.$strict>;
        components: z.ZodArray<z.ZodObject<{
            id: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
            name: z.ZodString;
            version: z.ZodString;
            role: z.ZodEnum<{
                runtime: "runtime";
                wasm: "wasm";
                native: "native";
            }>;
            artifactDigests: z.ZodArray<z.ZodObject<{
                algorithm: z.ZodLiteral<"sha256">;
                value: z.ZodString;
            }, z.core.$strict>>;
            licenseExpression: z.ZodString;
            licenseTextPaths: z.ZodArray<z.ZodString>;
            noticePaths: z.ZodArray<z.ZodString>;
            sourceUrl: z.ZodOptional<z.ZodPipe<z.ZodString, z.ZodURL>>;
            review: z.ZodObject<{
                status: z.ZodEnum<{
                    approved: "approved";
                    pending: "pending";
                    blocked: "blocked";
                }>;
                reference: z.ZodString;
            }, z.core.$strict>;
        }, z.core.$strict>>;
    }, z.core.$strict>;
}, z.core.$strict>;
export type ReleaseEvaluationInput = z.infer<typeof releaseEvaluationInputSchema>;
export declare const releaseGateResultSchema: z.ZodObject<{
    gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
    required: z.ZodBoolean;
    passed: z.ZodBoolean;
    reasons: z.ZodArray<z.ZodString>;
}, z.core.$strict>;
export type ReleaseGateResult = z.infer<typeof releaseGateResultSchema>;
export declare const releaseEvaluationSchema: z.ZodObject<{
    contractVersion: z.ZodLiteral<1>;
    status: z.ZodEnum<{
        pass: "pass";
        fail: "fail";
    }>;
    inputReasons: z.ZodArray<z.ZodString>;
    gateResults: z.ZodArray<z.ZodObject<{
        gateId: z.core.$ZodBranded<z.ZodString, "EntityId", "out">;
        required: z.ZodBoolean;
        passed: z.ZodBoolean;
        reasons: z.ZodArray<z.ZodString>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type ReleaseEvaluation = z.infer<typeof releaseEvaluationSchema>;
/** Derives a stable verdict; malformed or stale evidence always fails closed. */
export declare function evaluateRelease(value: unknown): ReleaseEvaluation;
//# sourceMappingURL=adapter-evidence.d.ts.map