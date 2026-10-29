import { and, eq } from "drizzle-orm";
import { defineAuthorization } from "#/integrations/authorization/authorization.server";
import { member } from "#/integrations/organizations/schema";

const actions = [
	"project.read",
	"project.write",
	"project.archive",
	"revision.read",
	"revision.write",
	"review.read",
	"review.write",
	"artifact.read",
	"artifact.write",
];
export const pdmPolicy = defineAuthorization(
	{
		actions: actions.map((id) => ({ id })),
		roles: [
			{ id: "owner", actions },
			{
				id: "editor",
				actions: actions.filter((id) => id !== "project.archive"),
			},
			{ id: "viewer", actions: actions.filter((id) => id.endsWith(".read")) },
		],
	},
	{
		tenantMembership: async (userId, tenantId, tx) =>
			Boolean(
				(
					await tx
						.select()
						.from(member)
						.where(
							and(
								eq(member.organizationId, tenantId),
								eq(member.userId, userId),
							),
						)
						.limit(1)
						.for("share")
				)[0],
			),
		mappedRoles: async (context, tx) => {
			const row = (
				await tx
					.select()
					.from(member)
					.where(
						and(
							eq(member.organizationId, context.scope.id),
							eq(member.userId, context.userId ?? ""),
						),
					)
					.limit(1)
					.for("share")
			)[0];
			return row
				? [
						row.role === "owner"
							? "owner"
							: row.role === "admin"
								? "editor"
								: "viewer",
					]
				: [];
		},
	},
);
