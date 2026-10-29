import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const developmentSecret = "development-only-secret-change-me-now";
const errors = [];

if (!process.env.DATABASE_URL) {
	errors.push("DATABASE_URL is required");
} else {
	try {
		const database = new URL(process.env.DATABASE_URL);
		if (!["postgres:", "postgresql:"].includes(database.protocol)) {
			errors.push("DATABASE_URL must use PostgreSQL");
		}
		if (
			process.env.DATABASE_URL ===
			"postgresql://starter:starter@localhost:5432/starter"
		) {
			errors.push("DATABASE_URL must not use the development default");
		}
	} catch {
		errors.push("DATABASE_URL must be a valid URL");
	}
}
if (!process.env.BETTER_AUTH_SECRET) {
	errors.push("BETTER_AUTH_SECRET is required");
} else if (
	process.env.BETTER_AUTH_SECRET.length < 32 ||
	process.env.BETTER_AUTH_SECRET === developmentSecret
) {
	errors.push("BETTER_AUTH_SECRET must be 32+ characters and non-default");
}
if (!process.env.APP_BASE_URL) {
	errors.push("APP_BASE_URL is required");
} else {
	try {
		if (new URL(process.env.APP_BASE_URL).hostname === "localhost") {
			errors.push("APP_BASE_URL must not use localhost");
		}
	} catch {
		errors.push("APP_BASE_URL must be a valid URL");
	}
}

if (errors.length > 0) {
	console.error(`Invalid production environment:\n- ${errors.join("\n- ")}`);
	process.exit(1);
}

const toolkitDirectory = resolve(process.env.PDM_TOOLKIT_DIRECTORY ?? ".output/toolkit");
const toolkit = JSON.parse(await readFile(resolve(toolkitDirectory, "manifest.json"), "utf8"));
if (toolkit.schemaVersion !== 1 || !/^[a-f0-9]{40}$/.test(toolkit.toolkitCommit) ||
    (process.env.PDM_TOOLKIT_COMMIT && process.env.PDM_TOOLKIT_COMMIT !== toolkit.toolkitCommit)) {
	throw new Error("The prepared toolkit does not match the installation's engine pin.");
}
process.env.PDM_TOOLKIT_DIRECTORY = toolkitDirectory;
process.env.PDM_TOOLKIT_COMMIT = toolkit.toolkitCommit;
await import("../.output/server/index.mjs");
