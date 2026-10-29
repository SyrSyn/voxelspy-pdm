import { type ContractWarning, type Mat4, type NormalizedModel, type Sha256Digest } from "@voxelspy/contracts";
import { type ResolvedSourceAxis, type ResolvedSourceUnit } from "./normalize.js";
export type ExportFormat = "stl-binary" | "stl-ascii" | "obj" | "gltf" | "glb" | "3mf";
export interface ExportOptions {
    readonly targetFormat: ExportFormat;
    /**
     * The unit `exportModel` converts canonical-frame (millimetre)
     * coordinates into before writing them. Required, never defaulted:
     * glTF/GLB require metre and Y-up; 3MF requires Z-up and declares this
     * chosen length unit. Neither STL nor OBJ can declare a unit (see
     * `ExportResult.warnings`'s `export.unit-not-declared` entry for those
     * legacy formats), so silently picking one on the caller's behalf would let a
     * consumer of the file believe a unit that was never actually chosen.
     */
    readonly targetUnit: ResolvedSourceUnit;
    /** The up-axis convention `exportModel` converts into. Required for the same reason as `targetUnit`. */
    readonly targetAxis: ResolvedSourceAxis;
}
export interface ExportGeometryCounts {
    readonly triangleCount: number;
    readonly vertexCount: number;
}
export interface ExportResult {
    readonly format: ExportFormat;
    readonly bytes: Uint8Array;
    readonly targetUnit: ResolvedSourceUnit;
    readonly targetAxis: ResolvedSourceAxis;
    /**
     * The exact transform applied to every emitted coordinate, converting
     * canonical-frame (millimetre, right-handed Z-up) positions to
     * `targetUnit`/`targetAxis` -- `modelToTargetTransform(targetUnit,
     * targetAxis)` from `src/normalize.ts`, the precise inverse of the
     * transform an import of this same file, declaring the same unit/axis,
     * would apply back (`sourceToModelTransform`).
     */
    readonly appliedModelToTarget: Mat4;
    /** Triangle and vertex counts of the geometry actually written, after flattening every mesh instance into one triangle soup. */
    readonly geometry: ExportGeometryCounts;
    /** SHA-256 digest of `bytes`, computed the same way `@voxelspy/importers`'s import path digests source bytes. */
    readonly digest: Sha256Digest;
    /** Everything this export could not represent honestly by writing bytes alone -- see the module doc comment below for the fixed set this function can emit. */
    readonly warnings: readonly ContractWarning[];
    /** Informational, non-warning context about how the bytes were produced (e.g. how facet normals were computed). */
    readonly notes: readonly string[];
}
/**
 * Safety ceiling on the FLATTENED (post-instancing) geometry `exportModel`
 * will write, checked by cheap arithmetic over each mesh's already-known
 * `positions.length`/`indices.length` -- before any output buffer is
 * allocated. Deliberately the same numbers as `IMPORTER_SAFETY_LIMITS`
 * (`src/index.ts`) -- kept as a literal, not an import, solely to avoid a
 * circular module dependency (`index.ts` imports `exportModel` from this
 * file) -- because a file this package's own importer would refuse on the
 * way in is not a file this package should produce on the way out.
 * `test/export.test.ts` pins both constants equal.
 */
export declare const EXPORTER_SAFETY_LIMITS: Readonly<{
    triangleCount: 500000;
    vertexCount: 1500000;
}>;
/**
 * Serializes `model` (a `NormalizedModel` in the canonical millimetre,
 * right-handed-Z-up frame) to bytes for `options.targetFormat`, one of
 * `"stl-binary"`, `"stl-ascii"`, `"obj"`, `"gltf"`, `"glb"` or `"3mf"`.
 * glTF/GLB require metre/Y-up and write float32 positions; 3MF declares
 * the requested length unit and requires Z-up. All write the exact subset
 * `src/stl.ts`/`src/obj.ts` read back, so a round trip through this
 * package (`exportModel` then `importModel`) is closed: nothing is ever
 * written that this package's own importer would refuse.
 *
 * **Frame handling.** `options.targetUnit`/`targetAxis` are required, never
 * defaulted or inferred: this function never emits canonical-frame
 * (millimetre, Z-up) numbers under a different, unrequested label, and
 * never guesses a target frame the caller did not ask for. Every emitted
 * coordinate is converted by `modelToTargetTransform(targetUnit,
 * targetAxis)` (`src/normalize.ts`), reported back verbatim as
 * `appliedModelToTarget`. Because neither STL nor OBJ has any field for
 * unit or axis metadata, that choice does not survive inside the file
 * bytes themselves -- `ExportResult.warnings` always includes an
 * `export.unit-not-declared` entry for STL/OBJ saying so; a caller re-importing those
 * file must supply the same `targetUnit`/`targetAxis` again (as
 * `userUnit`/`userAxis`) to recover the original geometry.
 *
 * **Flattening.** Every placement instance (flat `meshToModel`, or
 * hierarchy `meshToNode` composed with each ancestor node's
 * `localToParent`, computed here independently of `@voxelspy/analysis`)
 * is resolved to one world transform, composed with the output-frame
 * conversion, and applied directly to that instance's mesh geometry.
 * STL and OBJ have no representation for multiple meshes or multiple
 * instances of one mesh, so every instance's triangles are written into a
 * single triangle soup (OBJ: one `v`/`f` vertex-index block, all instances
 * concatenated, each instance re-emitting its own mesh's full vertex list
 * rather than sharing vertices across instances -- geometrically correct
 * since two instances of the same mesh are not necessarily coincident, and
 * consistent with this package's "never silently dedupe geometry"
 * convention). Whenever `model` has more than one mesh or more than one
 * instance, `export.instances-flattened` is added, naming the counts.
 * glTF/GLB and 3MF deliberately flatten the same placed geometry to one
 * mesh, disclosing discarded source hierarchy and identity.
 *
 * **Determinism.** Every coordinate is formatted by `formatNumber`
 * (`toString()`'s ECMA-262-specified shortest round-trip decimal --
 * see that function's doc comment for why this is exact and
 * locale-independent), triangles are visited in a fixed order (mesh
 * instance array order, then each mesh's own index order -- never a `Map`
 * or `Set` iteration whose order depends on insertion history beyond what
 * the language guarantees), and no timestamp, random value, or
 * machine-specific data is ever written (the binary STL header is 84 fixed
 * bytes: a constant ASCII label, zero-padded). Two calls with a
 * deeply-equal `model` and `options` always produce byte-identical `bytes`
 * and an identical `digest`.
 *
 * **Round-trip exactness.** `formatNumber`'s text round trip is exact for
 * every value it writes: `Number(formatNumber(v)) === v` always holds (see
 * that function's doc comment), for ASCII STL and OBJ alike -- neither
 * format's own text representation ever loses precision. What can still
 * differ after `exportModel` then `importModel` is the ARITHMETIC of the
 * unit conversion itself, which is ordinary IEEE-754 floating point, not
 * this module's choice: converting a millimetre value to a non-millimetre
 * unit divides it by that unit's scale factor (`UNIT_SCALE_MILLIMETRES`,
 * `src/normalize.ts`; none of `micrometre`/`centimetre`/`metre`/`inch`/
 * `foot` is a power of two), and re-importing multiplies it back --
 * division then multiplication by the same non-power-of-two factor is not
 * guaranteed to be an exact inverse in floating point, independent of
 * serialization. Concretely: round-tripping through ASCII STL or OBJ is
 * BIT-EXACT whenever `targetUnit` is `"millimetre"` (matching the
 * canonical frame, so the unit conversion is multiplication by exactly
 * `1`) -- true for any `targetAxis`, since the Z-up/Y-up conversion is
 * only a sign flip and a coordinate permutation, never a multiply. For any
 * other `targetUnit`, expect equality only to ordinary double-precision
 * tolerance (a handful of ULPs, i.e. a relative error on the order of
 * `1e-15`) -- see `test/export.test.ts`'s unit-conversion round-trip test
 * for the exact tolerance used. Binary STL is lossier still: it stores
 * each coordinate as an IEEE-754 float32 (`DataView.setFloat32`), so its
 * round trip is bounded by float32's much coarser relative precision
 * (`2^-23`, roughly `1.2e-7`) regardless of `targetUnit` -- see
 * `test/export.test.ts`'s `float32Tolerance` helper.
 *
 * **Bounds.** `model` is validated against `normalizedModelSchema`
 * (throwing whatever `ZodError` that raises, unchanged, for a structurally
 * invalid model) before any geometry is touched. Flattened triangle and
 * vertex counts are checked against `EXPORTER_SAFETY_LIMITS` by cheap
 * arithmetic over existing typed-array lengths -- before any output buffer
 * is allocated -- and `ExportResourceLimitError` is thrown if either is
 * exceeded. Encoded output also cannot exceed the importer's 32 MiB input
 * ceiling: binary output is checked before allocation; text is charged
 * line by line before joining or encoding the output. Binary STL rejects
 * finite coordinates that would overflow its float32 representation.
 * An unrecognized `targetFormat` throws
 * `ExportUnsupportedTargetError`; an invalid `targetUnit`/`targetAxis`, or
 * geometry that flattens to zero triangles, throws `ExportInputError`.
 */
export declare function exportModel(model: NormalizedModel, options: ExportOptions): Promise<ExportResult>;
/**
 * Canonical number formatting rule for every coordinate this module emits:
 * `value.toString()`, ECMA-262's `Number::toString` -- the shortest decimal
 * string that reads back, via `Number(...)`, to the exact same IEEE-754
 * double. This is not an implementation convenience; it is the specific
 * property `test/export.test.ts` exercises: for every finite `Float64`
 * coordinate this exporter can ever be asked to write,
 * `Number(value.toString()) === value` holds by specification, so
 * `parseFiniteDecimal` (`src/parse.ts`, which accepts exactly the decimal
 * and exponential forms `Number::toString` can produce -- including
 * `-0.5`, `1e-7`, and `1.5e+21`) recovers the identical double on
 * re-import. It is also locale-independent (unlike
 * `toLocaleString`/`Intl.NumberFormat`) and carries no hidden precision:
 * unlike `toFixed`, it never truncates a value that needs more digits, and
 * never pads one that needs fewer.
 *
 * `-0` is not special-cased: `(-0).toString() === "0"` is itself part of
 * the `Number::toString` specification, so it is unreachable in emitted
 * text without extra code, not merely made unlikely by it.
 */
export declare function formatNumber(value: number): string;
//# sourceMappingURL=export.d.ts.map