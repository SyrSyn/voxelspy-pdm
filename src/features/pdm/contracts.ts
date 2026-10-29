import {
	type AnalysisResult,
	analysisResultSchema,
	type ContractWarning,
	type GeometryProvenance,
	geometryProvenanceSchema,
	warningSchema,
} from "@voxelspy/contracts";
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
		extension === "3mf"
	)
		return extension;
	throw new Error("Choose an STL, OBJ, glTF, GLB or 3MF model.");
};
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
	limits: { revisionCount: number; bytes: number };
	user: { id: string; name: string; email: string };
	workspaces: WorkspaceView[];
	workspaceId: string | null;
	projects: ProjectView[];
	selectedProject: ProjectView | null;
	revisions: RevisionView[];
	reviews: ReviewView[];
	comments: CommentView[];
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
