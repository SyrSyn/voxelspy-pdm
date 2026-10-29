import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { sql } from "drizzle-orm";
import { db } from "#/db";
export const Route = createFileRoute("/api/health")({
	server: {
		handlers: {
			GET: async () => {
				try {
					await db.execute(sql`SELECT 1`);
					return Response.json(
						{ status: "ok" },
						{ headers: { "cache-control": "no-store" } },
					);
				} catch {
					return Response.json(
						{ status: "unavailable" },
						{ status: 503, headers: { "cache-control": "no-store" } },
					);
				}
			},
		},
	},
});
