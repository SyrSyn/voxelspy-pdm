import { importRequestSchema } from "@voxelspy/contracts";
import { importModel } from "@voxelspy/importers";
import { describe, expect, it } from "vitest";
import { revisionSourceAxis } from "./contracts";

const bytes = new TextEncoder().encode(
	"solid axis\nfacet normal 0 0 1\nouter loop\nvertex 0 0 0\nvertex 1 0 0\nvertex 0 1 0\nendloop\nendfacet\nendsolid axis\n",
);
describe("explicit source-axis declaration and correction", () => {
	it("preserves absence rather than inventing a STEP axis; rejects orphan or malformed origins", () => {
		expect(revisionSourceAxis(new Headers())).toEqual({
			axis: null,
			origin: null,
			options: {},
		});
		const invalid: Record<string, string>[] = [
			{ "x-source-axis-origin": "declared" },
			{
				"x-source-axis-origin": "embedded",
				"x-source-axis": "right-handed-z-up",
			},
			{ "x-source-axis-origin": "", "x-source-axis": "right-handed-z-up" },
		];
		for (const headers of invalid)
			expect(() => revisionSourceAxis(new Headers(headers))).toThrow();
	});
	it("records explicit declaration vs user correction in actual importer provenance with backward-compatible absent origin", async () => {
		for (const [header, expected] of [
			["declared", "declared"],
			["user", "user"],
			[null, "user"],
		] as const) {
			const headers = new Headers({ "x-source-axis": "right-handed-z-up" });
			if (header) headers.set("x-source-axis-origin", header);
			const interpretation = revisionSourceAxis(headers);
			const result = await importModel(
				importRequestSchema.parse({
					contractVersion: 1,
					targetModelId: "model.axis",
					sourceName: "axis.stl",
					format: "stl",
					bytes,
					options: {
						declaredUnit: "millimetre",
						...interpretation.options,
						limits: { inputBytes: 33554432, triangleCount: 500000 },
					},
				}),
			);
			expect(result.ok).toBe(true);
			if (!result.ok) throw Error(result.message);
			expect(result.model.provenance.sourceResolution.axis).toBe(expected);
			expect(result.model.provenance.detectedSourceAxis).toBe("unknown");
			expect(result.model.provenance.sourceAxis).toBe("right-handed-z-up");
		}
	});
});
