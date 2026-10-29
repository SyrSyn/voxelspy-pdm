import type { Mat4, SourceAxis, SourceUnit } from "@voxelspy/contracts";
export type ResolvedSourceUnit = Exclude<SourceUnit, "unknown">;
export type ResolvedSourceAxis = Exclude<SourceAxis, "unknown">;
export declare function sourceToModelTransform(unit: ResolvedSourceUnit, axis: ResolvedSourceAxis): Mat4;
/**
 * The exact inverse of `sourceToModelTransform(unit, axis)`: converts a
 * canonical-frame model position (millimetres, right-handed Z-up) to the
 * given output unit and axis convention, for `exportModel`
 * (`src/export.ts`). Composing `modelToTargetTransform(u, a)` with
 * `sourceToModelTransform(u, a)` (in either order) is the identity, for
 * every resolved `u`/`a` -- exercised directly in
 * `test/export.test.ts`. Like `sourceToModelTransform`, this is always a
 * uniform-scale, handedness-preserving, translation-free transform (it
 * satisfies `sourceNormalizationTransformSchema`), never a guess: the
 * caller (`ExportOptions.targetUnit`/`targetAxis`) always chooses the
 * output frame explicitly.
 */
export declare function modelToTargetTransform(unit: ResolvedSourceUnit, axis: ResolvedSourceAxis): Mat4;
/**
 * Column-major 4x4 matrix multiplication (`p' = (a . b) * p`, i.e. `b` is
 * applied first, then `a`), for composing an instance's placement transform
 * with `modelToTargetTransform`'s output-frame conversion in one pass over
 * `exportModel`'s geometry. Matches the column-major layout
 * `affineTransformSchema` (`@voxelspy/contracts`) documents: index `col*4 +
 * row`.
 */
export declare function multiplyMat4(a: Mat4, b: Mat4): Mat4;
/** Applies affine `matrix` (column-major, see `multiplyMat4`) to point `(x, y, z)`. */
export declare function applyMat4(matrix: Mat4, x: number, y: number, z: number): readonly [number, number, number];
export declare function normalizePositions(source: ArrayLike<number>, unit: ResolvedSourceUnit, axis: ResolvedSourceAxis): Float64Array;
export declare function countDegenerateTriangles(positions: Float64Array, indices: Uint32Array): number;
//# sourceMappingURL=normalize.d.ts.map