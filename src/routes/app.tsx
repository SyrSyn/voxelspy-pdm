import { createFileRoute } from "@tanstack/react-router";
import { PdmApp } from "#/features/pdm/PdmApp";
export const Route = createFileRoute("/app")({ component: PdmApp });
