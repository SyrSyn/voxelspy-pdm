import { createFileRoute } from "@tanstack/react-router";
import { PdmApp } from "#/features/pdm/PdmApp";
import { loadSignInOptions } from "#/features/pdm/sign-in.functions";

export const Route = createFileRoute("/")({
	loader: () => loadSignInOptions(),
	component: Workspace,
});

function Workspace() {
	return <PdmApp signIn={Route.useLoaderData()} />;
}
