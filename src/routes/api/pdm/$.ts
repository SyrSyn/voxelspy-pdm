import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { handlePdm } from "#/features/pdm/http.server";
export const Route = createFileRoute("/api/pdm/$")({
	server: {
		handlers: {
			GET: ({ request }) => handlePdm(request),
			POST: ({ request }) => handlePdm(request),
		},
	},
});
