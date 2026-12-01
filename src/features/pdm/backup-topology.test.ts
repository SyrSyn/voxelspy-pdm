import { describe, expect, it } from "vitest";
import { validateBackupEndpoints } from "./backup-topology";

const name = "voxelspy-pdm-suite-check";
const aliases = {
	DATABASE_URL:
		"postgresql://voxelspy_pdm_app:fixture@postgres:5432/voxelspy_pdm",
	STORAGE_ENDPOINT: "http://storage:9000",
	SMTP_HOST: "mailpit",
	SMTP_PORT: "1025",
	STORAGE_REGION: "us-east-1",
};

describe("backup local endpoint topology", () => {
	it("accepts only service aliases or the exact validated installation's container names", () => {
		for (const installation of [
			"voxelspy-pdm",
			name,
			"voxelspy-pdm-roadmap-check",
			"voxelspy-pdm-restore-check",
		]) {
			// Mixed aliases are valid on the same already-validated private network.
			for (const database of ["postgres", `${installation}-postgres`])
				for (const storage of ["storage", `${installation}-storage`])
					for (const smtp of ["mailpit", `${installation}-mailpit`])
						expect(() =>
							validateBackupEndpoints(installation, {
								...aliases,
								DATABASE_URL: `postgresql://voxelspy_pdm_app:fixture@${database}:5432/voxelspy_pdm`,
								STORAGE_ENDPOINT: `http://${storage}:9000`,
								SMTP_HOST: smtp,
							}),
						).not.toThrow();
		}
	});
	it("rejects foreign endpoints, protocols, users, paths, ports and redirects before operator work", () => {
		for (const database of [
			"postgresql://voxelspy_pdm_app:fixture@voxelspy-pdm-postgres:5432/voxelspy_pdm",
			"postgresql://voxelspy_pdm_app:fixture@127.0.0.1:5432/voxelspy_pdm",
			"postgresql://voxelspy_pdm_app:fixture@postgres.example:5432/voxelspy_pdm",
			"https://voxelspy_pdm_app:fixture@postgres:5432/voxelspy_pdm",
			"postgresql://voxelspy_pdm:fixture@postgres:5432/voxelspy_pdm",
			"postgresql://voxelspy_pdm_app:fixture@postgres:5433/voxelspy_pdm",
			"postgresql://voxelspy_pdm_app:fixture@postgres:5432/other",
			"postgresql://voxelspy_pdm_app:fixture@postgres:5432/voxelspy_pdm?host=foreign",
			"postgresql://voxelspy_pdm_app:fixture@postgres:5432/voxelspy_pdm#fragment",
			"invalid",
		])
			expect(() =>
				validateBackupEndpoints(name, { ...aliases, DATABASE_URL: database }),
			).toThrow();
		for (const endpoint of [
			"http://voxelspy-pdm-storage:9000",
			"http://localhost:9000",
			"https://storage:9000",
			"http://storage:9001",
			"http://storage:9000/bucket",
			"http://user:pass@storage:9000",
		])
			expect(() =>
				validateBackupEndpoints(name, {
					...aliases,
					STORAGE_ENDPOINT: endpoint,
				}),
			).toThrow();
		for (const host of ["voxelspy-pdm-mailpit", "localhost", "mailpit.example"])
			expect(() =>
				validateBackupEndpoints(name, { ...aliases, SMTP_HOST: host }),
			).toThrow();
		expect(() =>
			validateBackupEndpoints(name, { ...aliases, SMTP_PORT: "25" }),
		).toThrow();
		expect(() =>
			validateBackupEndpoints(name, { ...aliases, STORAGE_REGION: "other" }),
		).toThrow();
		expect(() => validateBackupEndpoints("foreign", aliases)).toThrow();
	});
});
