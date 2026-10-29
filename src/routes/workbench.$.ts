import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { serveToolkitAsset } from "#/features/pdm/toolkit-assets.server";

export const Route = createFileRoute("/workbench/$")({
	server: { handlers: { GET: ({ request }) => serveToolkitAsset(request) } },
});
