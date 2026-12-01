# VoxelSpy PDM

Bring model inspection, comparison and team review into one self-hosted workspace.
Keep original uploads, revisit exact revisions, run eight geometry tools, and retain
the resulting evidence alongside comments and review history.

![Project revisions and retained evidence](docs/images/suite-project.png)

*Actual application screenshots using synthetic qualification models.*

VoxelSpy PDM is the optional team application. The [free VoxelSpy tools](https://github.com/SyrSyn/voxelspy)
remain an independent browser toolkit: no PDM account, server or upload is required.
PDM embeds the same pinned tool components and analysis engines.

## What you can do

- Keep private workspaces and projects with Owner, Editor and Viewer roles.
- Upload STL, OBJ, STEP/STP, self-contained glTF/GLB and a bounded 3MF subset;
  preserve original bytes, units, coordinate-frame provenance and immutable revisions.
- Inspect dimensions, compare revisions, check mesh health, measure and section,
  explore clearance and fit, assess printability, examine file structure, and convert formats.
- Save source-bound evidence, HTML reports, converted files and portable comparison
  sessions. Reopen sessions with annotations and named camera views.
- Discuss retained artifacts with append-only comments, inspect audit history, and
  archive projects while retaining their history.

![Shared geometry workbench inside a project](docs/images/suite-workbench.png)

## Try it locally

Use the [local evaluation guide](docs/usage/getting-started.md) for the complete
first-install sequence: private configuration, Docker build, explicit migrations,
runtime database permissions, bucket setup and captured-email sign-in.

The supplied [Compose example](compose.yaml) runs the app, worker, PostgreSQL,
private object storage and Mailpit on loopback interfaces. It builds from source;
no prebuilt application image or hosted account is required.

After setup, open [the application](http://127.0.0.1:3060/app) and
[the private captured inbox](http://127.0.0.1:3061). Create a workspace and project,
upload two revisions, open a tool, then deliberately save its staged result.
The inbox grants sign-in authority; keep it private.

## Know the boundaries

This is a **pre-release application for supervised evaluation**, not a qualified
manufacturing release authority or production system of record. Comparison uses
approximate surface sampling, STEP is tessellated, and saved computations are
marked client-submitted and unverified. There is no automatic alignment or repair,
guaranteed fit, CAD-equivalence certification, machine control or toolpath generation.

Local qualification covers concurrent replay, a queued job across worker restart,
an isolated encrypted restore, and OpenID Connect through a synthetic HTTPS
fixture. Physical-device acceptance, independent security review, facility-scale
reliability, the intended deployment, and recovery on replacement hardware
remain open. See the
[operator reference](docs/usage/operations.md) for limits and observed test evidence.

## Develop and operate

With Bun 1.4.3, Node 24 and pnpm 10.33.2:

```sh
bun install --frozen-lockfile
bun run toolkit:prepare
bun run check
```

Development also needs the configured database, object storage and captured SMTP;
see [development configuration](docs/usage/getting-started.md#development).
The toolkit is fetched and built from its reviewed source pin at build time;
application startup does not download code.

- [First install and first review](docs/usage/getting-started.md)
- [Private HTTPS pilot and sign-in configuration](docs/usage/private-https.md)
- [Backup, isolated restore, quotas and toolkit updates](docs/usage/operations.md)
- [Encrypted transfer and portable recovery](docs/usage/portable-recovery.md)
- [Concurrent workloads, worker recovery and operating signals](docs/usage/reliability.md)
- [Shared engine provenance](vendor/PROVENANCE.md)
- [Contributor guidance](AGENTS.md)

The application was generated from the
[TanStack starter](https://github.com/formless63/demo-starter-tanstack), with
PostgreSQL/Drizzle, Better Auth, jobs, private storage and audit capabilities.
