import { spawnSync } from "node:child_process";
import { z } from "zod";

const fixtureLabel = "io.voxelspy.pdm.fixture";
const needFixture =
	"Use a freshly provisioned synthetic loopback Compose fixture; see docs/usage/reliability.md.";
const inspectSchema = z.object({
	running: z.boolean(),
	labels: z.record(z.string(), z.string()),
	ports: z.record(
		z.string(),
		z.array(z.object({ HostIp: z.string(), HostPort: z.string() })).nullable(),
	),
});

export type PdmFixtureTarget = {
	app: URL;
	inbox: URL;
	project: string;
	requirePublishedPort(url: URL, containerPort: string): void;
};

function origin(name: string, forbiddenPort: string): URL {
	const value = process.env[name] ?? "";
	if (!/^http:\/\/127\.0\.0\.1:[1-9]\d{0,4}$/u.test(value))
		throw new Error(
			`${name} must be an explicit IPv4 loopback origin. ${needFixture}`,
		);
	const parsed = new URL(value);
	if (!parsed.port || parsed.port === forbiddenPort)
		throw new Error(
			`${name} must not use the default installation port. ${needFixture}`,
		);
	return parsed;
}

// Inspect only selected Docker fields. Environment values and full container
// inspection data are never requested or printed.
function docker(args: string[], env = process.env): string {
	const result = spawnSync("docker", args, {
		env,
		encoding: "utf8",
		stdio: ["ignore", "pipe", "ignore"],
		timeout: 5000,
	});
	if (result.status !== 0)
		throw new Error(`Could not verify the Docker fixture. ${needFixture}`);
	return result.stdout.trim();
}

export function requirePdmFixtureTarget(): PdmFixtureTarget {
	if (process.env.PDM_TEST_ALLOW_MUTATIONS !== "isolated-local-fixtures")
		throw new Error(needFixture);
	const app = origin("PDM_TEST_URL", "3060");
	const inbox = origin("PDM_TEST_MAILPIT_URL", "3061");
	if (app.origin === inbox.origin) throw new Error(needFixture);

	const daemon = docker([
		"context",
		"inspect",
		"--format",
		"{{.Endpoints.docker.Host}}",
	]);
	if (
		!daemon.startsWith("unix:///") ||
		(process.env.DOCKER_HOST && process.env.DOCKER_HOST !== daemon)
	)
		throw new Error(
			"The fixture guard requires Docker on the same host via a Unix socket.",
		);
	const dockerEnv = { ...process.env };
	delete dockerEnv.DOCKER_CONTEXT;
	delete dockerEnv.DOCKER_HOST;
	const localDocker = (args: string[]) =>
		docker(["--host", daemon, ...args], dockerEnv);
	const ids = localDocker([
		"ps",
		"--filter",
		`label=${fixtureLabel}=synthetic`,
		"--format",
		"{{.ID}}",
	])
		.split(/\s+/u)
		.filter(Boolean);
	const bindings = ids.map((id) =>
		inspectSchema.parse(
			JSON.parse(
				localDocker([
					"inspect",
					"--format",
					'{"running":{{json .State.Running}},"labels":{{json .Config.Labels}},"ports":{{json .NetworkSettings.Ports}}}',
					id,
				]),
			),
		),
	);

	function projectFor(url: URL, containerPort: string): string {
		if (
			url.protocol !== "http:" ||
			url.hostname !== "127.0.0.1" ||
			!url.port ||
			url.username ||
			url.password ||
			url.pathname !== "/" ||
			url.search ||
			url.hash
		)
			throw new Error(`Expected an explicit IPv4 loopback origin. ${needFixture}`);
		const matches = bindings.filter(({ running, labels, ports }) => {
			const published = ports[containerPort];
			return (
				running &&
				labels[fixtureLabel] === "synthetic" &&
				published?.length === 1 &&
				published[0].HostIp === "127.0.0.1" &&
				published[0].HostPort === url.port
			);
		});
		if (matches.length !== 1)
			throw new Error(
				`Target is not an exclusively loopback, labeled synthetic fixture. ${needFixture}`,
			);
		const project = matches[0].labels["com.docker.compose.project"];
		if (!project || project === "voxelspy-pdm")
			throw new Error(`Target is not an isolated Compose project. ${needFixture}`);
		return project;
	}

	const project = projectFor(app, "3000/tcp");
	function requirePublishedPort(url: URL, containerPort: string) {
		if (projectFor(url, containerPort) !== project)
			throw new Error(
				"The app and dependent service must belong to the same synthetic Compose project.",
			);
	}
	requirePublishedPort(inbox, "8025/tcp");
	return { app, inbox, project, requirePublishedPort };
}
