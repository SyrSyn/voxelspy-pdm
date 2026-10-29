import { describe, expect, it } from "vitest";
import {
	canonicalJson,
	modelFormat,
	projectRetentionLimits,
	reimportFrame,
	sourceNameSchema,
} from "./contracts";

describe("private revision input and retained history bounds", () => {
	it("accepts supported mesh subsets and rejects executable or path-like source names", () => {
		for (const name of [
			"part.stl",
			"part.OBJ",
			"part.gltf",
			"part.glb",
			"part.3mf",
			"part.step",
			"part.stp",
		])
			expect(modelFormat(name)).toBeTruthy();
		for (const name of ["run.js", "source.zip"])
			expect(() => modelFormat(name)).toThrow();
		for (const name of [
			"../part.stl",
			"folder/part.stl",
			"C:\\part.stl",
			"bad\u0000.stl",
		])
			expect(sourceNameSchema.safeParse(name).success).toBe(false);
	});
	it("keeps default quotas explicit and permits only lower operator allowances", () => {
		expect(projectRetentionLimits({})).toEqual({
			revisionCount: 1000,
			bytes: 1024 * 1024 * 1024,
		});
		expect(
			projectRetentionLimits({
				PDM_PROJECT_REVISION_LIMIT: "2",
				PDM_PROJECT_BYTE_LIMIT: "1024",
			}),
		).toEqual({ revisionCount: 2, bytes: 1024 });
		for (const value of ["0", "-1", "NaN", "1.5", "1001", "1e2", " 2"])
			expect(() =>
				projectRetentionLimits({ PDM_PROJECT_REVISION_LIMIT: value }),
			).toThrow();
	});
	it("hashes the same canonical evidence before and after PostgreSQL JSONB key ordering", () => {
		expect(canonicalJson({ z: [{ z: 1, a: 2 }], a: { y: 3, x: 4 } })).toBe(
			canonicalJson({ a: { x: 4, y: 3 }, z: [{ a: 2, z: 1 }] }),
		);
	});
});

it("keeps embedded source frames embedded and reconstructs only explicit declarations/overrides", () => {
	const base = {
		sourceUnit: "metre",
		sourceAxis: "right-handed-y-up",
	} as const;
	expect(
		reimportFrame({
			...base,
			sourceResolution: { unit: "embedded", axis: "embedded" },
		} as Parameters<typeof reimportFrame>[0]),
	).toEqual({});
	expect(
		reimportFrame({
			...base,
			sourceResolution: { unit: "declared", axis: "user" },
		} as Parameters<typeof reimportFrame>[0]),
	).toEqual({ declaredUnit: "metre", userAxis: "right-handed-y-up" });
});
