# Toolkit package provenance

Vendored compiled MIT-licensed VoxelSpy contracts, importers and analysis packages are a historical snapshot of commit `f520feee5d1591ce30c8a5748da2df27a3cd13e1`. A forced task-runner rebuild of unchanged package sources byte-matched every vendored compiled file. `BUILD-MANIFEST.json` records source and output SHA-256 hashes. Original README and LICENSE files are retained; consumer package manifests expose the compiled entry points.

The consumer overrides the historical Zod dependency with patched Zod 4.6.6. No runtime source download occurs. This snapshot supports STL, OBJ, self-contained glTF/GLB and the supported 3MF subset. STEP and newer toolkit capabilities are not included. Local comparison uses bounded approximate surface sampling, retains source frames and warnings, and does not align or repair geometry. Review computations remain client submitted and unverified by the server.
