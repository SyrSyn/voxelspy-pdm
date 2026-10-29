import type { ContractWarning, GeometryProvenance } from "@voxelspy/contracts";
import { sql } from "drizzle-orm";
import {
	type AnyPgColumn,
	check,
	index,
	integer,
	jsonb,
	pgTable,
	text,
	timestamp,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";
import { organization } from "#/integrations/organizations/schema";

export const projects = pgTable(
	"pdm_project",
	{
		id: uuid("id").primaryKey(),
		workspaceId: text("workspace_id")
			.notNull()
			.references(() => organization.id),
		name: text("name").notNull(),
		version: integer("version").notNull().default(1),
		createdBy: text("created_by").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
		archivedAt: timestamp("archived_at", { withTimezone: true }),
	},
	(t) => [
		index("pdm_project_workspace_idx").on(t.workspaceId, t.createdAt, t.id),
	],
);
export const revisions = pgTable(
	"pdm_revision",
	{
		id: uuid("id").primaryKey(),
		projectId: uuid("project_id")
			.notNull()
			.references(() => projects.id),
		parentId: uuid("parent_id").references((): AnyPgColumn => revisions.id),
		requestKey: uuid("request_key").notNull(),
		sourceName: text("source_name").notNull(),
		sizeBytes: integer("size_bytes").notNull(),
		digest: text("digest").notNull(),
		format: text("format").notNull(),
		provenance: jsonb("provenance").$type<GeometryProvenance>().notNull(),
		warnings: jsonb("warnings")
			.$type<ContractWarning[]>()
			.notNull()
			.default([]),
		objectKey: text("object_key").notNull().unique(),
		createdBy: text("created_by").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(t) => [
		uniqueIndex("pdm_revision_request_idx").on(t.projectId, t.requestKey),
		index("pdm_revision_project_idx").on(t.projectId, t.createdAt, t.id),
		check(
			"pdm_revision_size_check",
			sql`${t.sizeBytes} > 0 AND ${t.sizeBytes} <= 33554432`,
		),
		check("pdm_revision_digest_check", sql`${t.digest} ~ '^[a-f0-9]{64}$'`),
	],
);
export const reviews = pgTable(
	"pdm_review",
	{
		id: uuid("id").primaryKey(),
		projectId: uuid("project_id")
			.notNull()
			.references(() => projects.id),
		baselineId: uuid("baseline_id")
			.notNull()
			.references(() => revisions.id),
		candidateId: uuid("candidate_id")
			.notNull()
			.references(() => revisions.id),
		digest: text("digest").notNull(),
		schemaVersion: integer("schema_version").notNull(),
		evidence: jsonb("evidence").notNull(),
		createdBy: text("created_by").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(t) => [
		index("pdm_review_project_idx").on(t.projectId, t.createdAt, t.id),
		check("pdm_review_version_check", sql`${t.schemaVersion}=1`),
	],
);
export const comments = pgTable(
	"pdm_comment",
	{
		id: uuid("id").primaryKey(),
		reviewId: uuid("review_id")
			.notNull()
			.references(() => reviews.id),
		text: text("text").notNull(),
		createdBy: text("created_by").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(t) => [index("pdm_comment_review_idx").on(t.reviewId, t.createdAt, t.id)],
);

export const artifacts = pgTable(
	"pdm_artifact",
	{
		id: uuid("id").primaryKey(),
		projectId: uuid("project_id")
			.notNull()
			.references(() => projects.id),
		requestKey: uuid("request_key").notNull(),
		revisionIds: jsonb("revision_ids").$type<string[]>().notNull(),
		kind: text("kind").notNull(),
		tool: text("tool").notNull(),
		schemaVersion: integer("schema_version").notNull(),
		name: text("name").notNull(),
		mime: text("mime").notNull(),
		sizeBytes: integer("size_bytes").notNull(),
		digest: text("digest").notNull(),
		metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull(),
		trust: jsonb("trust").notNull(),
		objectKey: text("object_key").notNull().unique(),
		createdBy: text("created_by").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(t) => [
		uniqueIndex("pdm_artifact_request_idx").on(t.projectId, t.requestKey),
		index("pdm_artifact_project_idx").on(t.projectId, t.createdAt, t.id),
		check(
			"pdm_artifact_size_check",
			sql`${t.sizeBytes} > 0 AND ${t.sizeBytes} <= 201326592`,
		),
		check("pdm_artifact_version_check", sql`${t.schemaVersion}=1`),
		check("pdm_artifact_digest_check", sql`${t.digest} ~ '^[a-f0-9]{64}$'`),
	],
);
export const artifactComments = pgTable(
	"pdm_artifact_comment",
	{
		id: uuid("id").primaryKey(),
		artifactId: uuid("artifact_id")
			.notNull()
			.references(() => artifacts.id),
		text: text("text").notNull(),
		createdBy: text("created_by").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(t) => [
		index("pdm_artifact_comment_idx").on(t.artifactId, t.createdAt, t.id),
	],
);
