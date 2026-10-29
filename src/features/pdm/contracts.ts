import {
	type AnalysisResult,
	analysisResultSchema,
	type ContractWarning,
	type GeometryProvenance,
	geometryProvenanceSchema,
	warningSchema,
} from "@voxelspy/contracts";
import {
	HOSTED_LIMITS,
	hostedExportSchema,
	hostedToolSchema,
} from "@voxelspy/contracts/hosted";
import { z } from "zod";

export const MAX_MODEL_BYTES = 32 * 1024 * 1024;
export const MAX_REVIEW_BYTES = 2 * 1024 * 1024;
export const modelFormat = (name: string) => {
	const extension = name.toLowerCase().split(".").at(-1);
	if (
		extension === "stl" ||
		extension === "obj" ||
		extension === "gltf" ||
		extension === "glb" ||
		extension === "3mf" ||
		extension === "step" ||
		extension === "stp"
	)
		return extension === "stp" ? "step" : extension;
	throw new Error("Choose an STL, OBJ, glTF, GLB, 3MF or STEP model.");
};
/** A header declaration is caller-provided interpretation, never file-embedded metadata. */
export function revisionSourceAxis(headers: Headers) {
	const value = z
		.object({
			axis: z.enum(["right-handed-z-up", "right-handed-y-up"]).nullable(),
			origin: z.enum(["declared", "user"]).nullable(),
		})
		.superRefine((value, ctx) => {
			if (value.origin !== null && value.axis === null)
				ctx.addIssue({
					code: "custom",
					message: "Source axis origin requires an explicit source axis.",
				});
		})
		.parse({
			axis: headers.get("x-source-axis"),
			origin: headers.get("x-source-axis-origin"),
		});
	if (value.axis === null)
		return { axis: null, origin: null, options: {} } as const;
	const origin = value.origin ?? "user";
	return {
		axis: value.axis,
		origin,
		options:
			origin === "declared"
				? { declaredAxis: value.axis }
				: { userAxis: value.axis },
	};
}
export const sourceNameSchema = z
	.string()
	.trim()
	.min(1)
	.max(255)
	.refine(
		// biome-ignore lint/suspicious/noControlCharactersInRegex: Source names must refuse path and control characters.
		(value) => !/[\x00-\x1f\x7f/\\]/u.test(value),
		"Use a plain file name without paths or control characters.",
	);
export const projectInput = z
	.object({
		workspaceId: z.string().min(1).max(128),
		name: z.string().trim().min(1).max(100),
	})
	.strict();
export const archiveInput = z
	.object({
		projectId: z.uuid(),
		archived: z.boolean(),
		expectedVersion: z.number().int().positive(),
	})
	.strict();
export const commentInput = z
	.object({ reviewId: z.uuid(), text: z.string().trim().min(1).max(8000) })
	.strict();
export const revisionIdentity = z
	.object({
		revisionId: z.uuid(),
		digest: z.string().regex(/^[a-f0-9]{64}$/u),
		sourceName: sourceNameSchema,
		provenance: z.custom<GeometryProvenance>(
			(value) => geometryProvenanceSchema.safeParse(value).success,
		),
		warnings: z
			.array(
				z.custom<ContractWarning>(
					(value) => warningSchema.safeParse(value).success,
				),
			)
			.max(10000),
	})
	.strict();
export const reviewEvidenceSchema = z
	.object({
		schemaVersion: z.literal(1),
		kind: z.literal("revision-comparison"),
		baseline: revisionIdentity,
		candidate: revisionIdentity,
		trust: z
			.object({
				kind: z.literal("client-submitted"),
				computationVerified: z.literal(false),
				sourceBindingsVerified: z.literal(true),
			})
			.strict()
			.default({
				kind: "client-submitted",
				computationVerified: false,
				sourceBindingsVerified: true,
			}),
		analysis: z.custom<AnalysisResult>(
			(value) => analysisResultSchema.safeParse(value).success,
		),
		limitations: z.array(z.string().min(1).max(1000)).min(1).max(16),
	})
	.strict();
export type ReviewEvidence = z.infer<typeof reviewEvidenceSchema>;
export interface WorkspaceView {
	id: string;
	name: string;
	role: "owner" | "admin" | "member";
}
export interface RevisionView {
	id: string;
	parentId: string | null;
	sourceName: string;
	sizeBytes: number;
	digest: string;
	format: string;
	createdAt: string;
	createdBy: string;
	provenance: GeometryProvenance;
	warnings: ContractWarning[];
}
export interface ProjectView {
	version: number;
	id: string;
	name: string;
	workspaceId: string;
	archivedAt: string | null;
	createdAt: string;
}
export interface ReviewView {
	id: string;
	baselineId: string;
	candidateId: string;
	digest: string;
	createdBy: string;
	createdAt: string;
}
export interface CommentView {
	id: string;
	reviewId: string;
	text: string;
	createdBy: string;
	createdAt: string;
}
export interface StateView {
	limits: {
		revisionCount: number;
		bytes: number;
		artifactCount: number;
		artifactBytes: number;
		artifactFileBytes: number;
	};
	user: { id: string; name: string; email: string };
	workspaces: WorkspaceView[];
	workspaceId: string | null;
	projects: ProjectView[];
	selectedProject: ProjectView | null;
	revisions: RevisionView[];
	reviews: ReviewView[];
	comments: CommentView[];
	artifacts: ArtifactView[];
	artifactComments: ArtifactCommentView[];
	members: { id: string; userId: string; role: string; name: string }[];
	audit: {
		id: string;
		action: string;
		actorId: string | null;
		createdAt: string;
		subjectId: string | null;
	}[];
}

export function canonicalJson(value: unknown): string {
	if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
	if (value && typeof value === "object")
		return `{${Object.keys(value)
			.sort()
			.map(
				(key) =>
					`${JSON.stringify(key)}:${canonicalJson((value as Record<string, unknown>)[key])}`,
			)
			.join(",")}}`;
	return JSON.stringify(value);
}

/** Operators may lower, never raise, the retained-project safety ceilings. */
export function projectRetentionLimits(
	source: Record<string, string | undefined>,
) {
	const integer = (name: string, fallback: number) => {
		const value = source[name];
		if (value === undefined || value === "") return fallback;
		if (
			!/^[1-9]\d*$/u.test(value) ||
			!Number.isSafeInteger(Number(value)) ||
			Number(value) > fallback
		)
			throw new Error("The project retention allowance is invalid.");
		return Number(value);
	};
	return {
		revisionCount: integer("PDM_PROJECT_REVISION_LIMIT", 1000),
		bytes: integer("PDM_PROJECT_BYTE_LIMIT", 1024 * 1024 * 1024),
	};
}

/** Embedded declarations must remain embedded when exact stored bytes are reimported. */
export function reimportFrame(provenance: GeometryProvenance) {
	return {
		...(provenance.sourceResolution.unit === "user"
			? { userUnit: provenance.sourceUnit }
			: provenance.sourceResolution.unit === "declared"
				? { declaredUnit: provenance.sourceUnit }
				: {}),
		...(provenance.sourceResolution.axis === "user"
			? { userAxis: provenance.sourceAxis }
			: provenance.sourceResolution.axis === "declared"
				? { declaredAxis: provenance.sourceAxis }
				: {}),
	};
}

export const REVIEW_LIMITATIONS = [
	"This is client-submitted browser analysis. The service verified the source revision bindings and stored digest, but did not recompute or certify the geometry claims.",
	"Surface distance is sampled and approximate. Read sampling bounds, source and analysis warnings, tolerance and indeterminate outcomes. No changed regions does not prove identity.",
	"Immutable revisions preserve source interpretation and explicit identity placements. No automatic alignment, recentering or scaling was performed.",
] as const;
export const REVIEW_RETENTION = {
	count: 1000,
	bytes: 64 * 1024 * 1024,
	commentCount: 5000,
	commentBytes: 8 * 1024 * 1024,
} as const;

/** Retained derivatives never become source revisions implicitly. */
export const artifactKindSchema = z.enum([
	"evidence-json",
	"comparison-session",
	"report-html",
	"converted-model",
]);
export const artifactToolSchema = hostedToolSchema;
export const artifactMetadataSchema = z
	.object({ export: hostedExportSchema })
	.strict();
export const artifactInputSchema = z
	.object({
		requestKey: z.uuid(),
		expectedDigest: z.string().regex(/^[a-f0-9]{64}$/u),
		name: sourceNameSchema,
		kind: artifactKindSchema,
		tool: artifactToolSchema,
		revisionIds: z
			.array(z.uuid())
			.min(1)
			.max(2)
			.refine((ids) => new Set(ids).size === ids.length),
		metadata: artifactMetadataSchema.optional(),
	})
	.strict()
	.superRefine((value, ctx) => {
		const pair = value.tool === "compare" || value.tool === "clearance-fit";
		if (value.revisionIds.length !== (pair ? 2 : 1))
			ctx.addIssue({
				code: "custom",
				message: "The tool requires its exact ordered source revision set.",
			});
		if (
			(value.kind === "converted-model") !== (value.metadata !== undefined) ||
			(value.kind === "converted-model" && value.tool !== "convert") ||
			((value.kind === "comparison-session" || value.kind === "report-html") &&
				value.tool !== "compare")
		)
			ctx.addIssue({
				code: "custom",
				message: "Artifact kind, tool and explicit export metadata disagree.",
			});
	});
export type ArtifactInput = z.infer<typeof artifactInputSchema>;
export const ARTIFACT_FILE_LIMITS = {
	"evidence-json": HOSTED_LIMITS.evidenceBytes,
	"report-html": HOSTED_LIMITS.reportBytes,
	"converted-model": HOSTED_LIMITS.convertedBytes,
	"comparison-session": HOSTED_LIMITS.sessionBytes,
} as const;
export const ARTIFACT_RETENTION = {
	count: 1000,
	bytes: 1024 * 1024 * 1024,
	commentCount: 5000,
	commentBytes: 8 * 1024 * 1024,
} as const;
export const ARTIFACT_TRUST = {
	kind: "client-submitted",
	computationVerified: false,
	sourceBindingsVerified: true,
} as const;
export const artifactCommentInput = z
	.object({ artifactId: z.uuid(), text: z.string().trim().min(1).max(8000) })
	.strict();
export interface ArtifactView {
	id: string;
	projectId: string;
	requestKey: string;
	revisionIds: string[];
	kind: z.infer<typeof artifactKindSchema>;
	tool: z.infer<typeof artifactToolSchema>;
	schemaVersion: 1;
	name: string;
	mime: string;
	sizeBytes: number;
	digest: string;
	metadata: Record<string, unknown>;
	trust: typeof ARTIFACT_TRUST;
	createdBy: string;
	createdAt: string;
}
export interface ArtifactCommentView {
	id: string;
	artifactId: string;
	text: string;
	createdBy: string;
	createdAt: string;
}
