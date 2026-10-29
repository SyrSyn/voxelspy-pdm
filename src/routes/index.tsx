import { createFileRoute } from "@tanstack/react-router";
import { PdmApp } from "#/features/pdm/PdmApp";
export const Route = createFileRoute("/")({ component: PdmApp });
