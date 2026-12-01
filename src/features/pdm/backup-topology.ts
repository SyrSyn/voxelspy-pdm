export function isLocalBackupStack(name: string): boolean {
	return /^voxelspy-pdm(?:-restore-[a-z0-9-]+|-(?:suite|roadmap)-check)?$/u.test(
		name,
	);
}

/** Endpoint checks complement the backup operator's container, volume and network fences. */
export function validateBackupEndpoints(
	name: string,
	runtime: Record<string, string>,
): void {
	const refuse = (): never => {
		throw new Error(
			"Backup supports only the approved isolated local database, private storage and captured SMTP topology.",
		);
	};
	if (!isLocalBackupStack(name)) refuse();
	let database: URL | undefined;
	try {
		database = new URL(runtime.DATABASE_URL ?? "");
	} catch {
		refuse();
	}
	if (
		!database ||
		database.protocol !== "postgresql:" ||
		!["postgres", `${name}-postgres`].includes(database.hostname) ||
		database.port !== "5432" ||
		database.pathname !== "/voxelspy_pdm" ||
		database.username !== "voxelspy_pdm_app" ||
		database.search !== "" ||
		database.hash !== "" ||
		!["http://storage:9000", `http://${name}-storage:9000`].includes(
			runtime.STORAGE_ENDPOINT ?? "",
		) ||
		!["mailpit", `${name}-mailpit`].includes(runtime.SMTP_HOST ?? "") ||
		runtime.SMTP_PORT !== "1025" ||
		runtime.STORAGE_REGION !== "us-east-1"
	)
		refuse();
}
