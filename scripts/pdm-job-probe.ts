// Producer-only probe for the worker shipped in a marked synthetic installation.
import { randomUUID } from "node:crypto";
import { open } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { PgBoss } from "pg-boss";
import { z } from "zod";
import { jobsRoleOptions, jobsSchema } from "../src/integrations/jobs/boss.server";
import { jobRegistry } from "../src/integrations/jobs/registry";
import { requirePdmFixtureTarget } from "./lib/pdm-fixture-target";

const queue = "starter.echo";
const echoMessage = z.string().regex(/^fixture-probe-[\da-f-]{36}$/u);
const receiptSchema = z.object({
	schemaVersion: z.literal(1),
	fixtureProject: z.string().min(1),
	id: z.uuid(),
	message: echoMessage,
	state: z.literal("submitted"),
});
class ProbeError extends Error {}

async function readReceipt(path: string) {
	const file = await open(path, "r");
	try {
		const stat = await file.stat();
		if (!stat.isFile() || stat.size > 4096)
			throw new ProbeError("Invalid fixture receipt file.");
		const buffer = Buffer.alloc(4097);
		const { bytesRead } = await file.read(buffer, 0, buffer.length, 0);
		if (bytesRead > 4096) throw new ProbeError("Invalid fixture receipt file.");
		return receiptSchema.parse(JSON.parse(buffer.toString("utf8", 0, bytesRead)));
	} finally {
		await file.close();
	}
}

async function probe() {
	const [command, path, extra] = process.argv.slice(2);
	if (
		extra !== undefined ||
		!["enqueue", "pending", "wait"].includes(command) ||
		(command === "enqueue" ? path !== undefined : !path)
	)
		throw new ProbeError(
			"Usage: bun scripts/pdm-job-probe.ts enqueue | pending RECEIPT | wait RECEIPT",
		);

	const target = requirePdmFixtureTarget();
	const connectionString = process.env.PDM_TEST_JOBS_DATABASE_URL;
	if (!connectionString)
		throw new ProbeError(
			"Supply PDM_TEST_JOBS_DATABASE_URL from a private fixture environment file.",
		);
	const db = new URL(connectionString);
	if (
		!["postgres:", "postgresql:"].includes(db.protocol) ||
		db.hostname !== "127.0.0.1" ||
		!db.port ||
		db.port === "55440" ||
		db.username !== "voxelspy_pdm_app" ||
		!db.password ||
		db.pathname !== "/voxelspy_pdm" ||
		db.search ||
		db.hash
	)
		throw new ProbeError(
			"Require the non-owner PDM role and isolated loopback PostgreSQL port without connection overrides.",
		);
	target.requirePublishedPort(new URL(`http://127.0.0.1:${db.port}`), "5432/tcp");

	const receipt = command === "enqueue" ? undefined : await readReceipt(path);
	if (receipt && receipt.fixtureProject !== target.project)
		throw new ProbeError("The receipt belongs to a different fixture project.");

	const boss = new PgBoss({
		connectionString,
		schema: jobsSchema(),
		connectionTimeoutMillis: 3000,
		options: "-c statement_timeout=5000",
		max: 1,
		...jobsRoleOptions("producer"),
	});
	// Defer provider error details to private container logs.
	boss.on("error", () => {});
	try {
		await boss.start();
		if (!receipt) {
			const message = `fixture-probe-${randomUUID()}`;
			const id = await boss.send(queue, { message }, jobRegistry[queue].queue);
			if (!id) throw new ProbeError("The queue did not accept the synthetic echo.");
			return receiptSchema.parse({
				schemaVersion: 1,
				fixtureProject: target.project,
				id,
				message,
				state: "submitted",
			});
		}
		const deadline = Date.now() + 20_000;
		do {
			const [job] = await boss.findJobs<{ message: string }>(queue, {
				id: receipt.id,
			});
			if (!job || job.data.message !== receipt.message)
				throw new ProbeError(
					"The exact synthetic echo receipt is absent or does not match.",
				);
			if (command === "pending") {
				if (job.state !== "created")
					throw new ProbeError(
						"Expected the echo to remain created while the fixture worker is stopped.",
					);
				return { id: job.id, state: job.state };
			}
			if (job.state === "completed") {
				const result = z.object({ echoed: echoMessage }).safeParse(job.output);
				if (!result.success || result.data.echoed !== receipt.message)
					throw new ProbeError(
						"The worker completed the echo with unexpected output.",
					);
				return { id: job.id, state: job.state, verifiedEcho: true };
			}
			if (job.state === "failed" || job.state === "cancelled")
				throw new ProbeError(`The fixture echo reached ${job.state}.`);
			await delay(250);
		} while (Date.now() < deadline);
		throw new ProbeError(
			"The installed fixture worker did not complete the echo within 20 seconds.",
		);
	} finally {
		await boss.stop({ graceful: true, timeout: 5000 });
	}
}

try {
	console.log(JSON.stringify(await probe()));
} catch (error) {
	console.error(
		error instanceof ProbeError
			? error.message
			: "Could not verify the fixture or its job queue. Check private configuration and worker logs.",
	);
	process.exitCode = 1;
}
