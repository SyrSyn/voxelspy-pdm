# Operator and implementation reference

Start with the [local evaluation guide](getting-started.md) for first installation,
private configuration, runtime database grants and your first review. Commands
in this reference run from the source checkout unless a stack directory is named.

A self-hosted project workspace that integrates the same eight tools as the independent free VoxelSpy toolkit. Built from the TanStack starter with nine selected capabilities: jobs, object storage, email, audit log, organizations, authorization, file UI, data table and operator administration. Workspace roles are Owner, Editor and Viewer. Projects retain immutable source revisions, exact revision-pair evidence, comments and audit history. Owners can archive and restore projects without removing retained history.

Uploading is deliberate and private to the installation. The server computes the source digest and imports the declared source frame before accepting a revision. STL/OBJ default to explicitly declared millimeters and Z-up; controls allow a user override. Embedded glTF/GLB/3MF frames remain embedded. Supported formats are STL, OBJ, STEP/STP, self-contained glTF/GLB and a bounded 3MF subset. STEP uses the separately bounded local kernel adapter with embedded unit and explicit axis provenance. See [vendor provenance](../../vendor/PROVENANCE.md) for the qualified package snapshot.

Comparison explicitly downloads the selected private sources into a browser worker. It uses approximate surface sampling with no automatic alignment, repair or certification. Stored reports carry server-owned client-submitted/unverified computation disclosures and bind exact source digests, provenance and warnings. Reports contain analysis evidence, not raw geometry. This is a local prototype, not a qualified manufacturing, compliance or production service.

## Development and checks

Use Bun 1.4.3, Node 24 and pnpm 10.33.2. Copy example configuration to private environment files outside version control.

```sh
bun install --frozen-lockfile
bun run toolkit:prepare
bun run check
bun run dev
```

`check` validates the portable project/profile, generated theme, selected capabilities, dependency audit, lint, strict TypeScript, unit tests and production build. Browser tests require an explicitly marked disposable fixture installation, captured SMTP and operator credentials; they refuse to mutate an unmarked target. The Playwright configuration verifies labeled loopback bindings for the app, Mailpit, object store, and database in the same synthetic Compose project. Supply explicit fixture-only values for `PDM_TEST_URL`, `PDM_TEST_MAILPIT_URL`, `STORAGE_ENDPOINT`, `PDM_OPERATOR_DATABASE_URL`, and `DATABASE_URL`. Run the test runner on the Docker host so it can verify those bindings. The quota journey requires an isolated fixture allowance of at most 64 revisions (the full suite uses 32); restore the normal allowance after qualification. Test credentials and operator access belong outside the checkout. Native selected-capability checks are documented in their retained skills and evaluation files. Never point a mutating suite at retained real data.

`toolkit.lock.json` pins the shared source revision. Preparation fetches only that
public checkout at build time, verifies vendored package hashes and builds the
optional workbench from the same source. The application serves those generated
assets through an authenticated, manifest-verified route; they are not public
static files. `bun run suite:build` prepares the workbench and builds the host.
The Docker build performs both steps and includes the STEP runtime's licenses
and corresponding sources. No runtime code or source download is needed.

Revision API callers must provide `x-source-axis` for STEP. The optional
`x-source-axis-origin` is `declared` for an explicit declaration or `user` for
a correction; omitting the origin preserves the existing user-override
interpretation. An origin without an axis is refused, and replay identity
includes the interpretation. The browser transmits its visible STEP choice.

For a deliberate toolkit update, change the lock to a reviewed commit, run
`node scripts/toolkit.mjs vendor --source CLEAN_PINNED_CHECKOUT`, refresh the Bun
lockfile, prepare the workbench, and repeat the full acceptance checks. Commit
the package manifest and vendor hash record together. Never update one engine
copy while leaving the other on a different source revision.

## Local installation

[`compose.yaml`](../../compose.yaml) is the example. Copy it to a distinct running stack directory and set its build context to this checkout. The deployment `.env` supplies image, ports and infrastructure/migration credentials; `.runtime.env` supplies only app/worker credentials. Keep both private (0600) and the stack private directory 0700. Generate independent random values, never use the example placeholders.

Run explicit additive application and job migrations using the one-shot `migrate` and `jobs-migrate` services before app startup. Provision a separate non-owner `voxelspy_pdm_app` database role, grant only runtime table/sequence access, revoke schema creation and UPDATE/DELETE on immutable domain histories and audit events. Migration credentials must never enter the app environment. Bootstrap the private object bucket deliberately using the storage helper. The worker runs only registered local jobs.

The five-service local topology publishes loopback app 3060, capture inbox 3061, private S3 API 3062, capture SMTP 3063 and PostgreSQL 55440. No public route is configured. Magic-link email is captured locally; inbox access grants login authority and must remain private. HTTPS hosting, external identity, mail delivery and public routing require separate qualification.

Source limits are 32 MiB per revision, 500,000 imported triangles, at most 1,000 revisions and 1 GiB retained source bytes per project. Operators may lower source quotas. Legacy review evidence is separately bounded to 1,000 records/64 MiB per project and comments to 5,000/8 MiB; each legacy review accepts at most 2 MiB. Project tool artifacts have a separate 1,000-record/1 GiB allowance, lowered by configured project quotas, and append-only comments are bounded to 5,000/8 MiB. Individual evidence JSON is bounded to 8 MiB, HTML and converted models to 32 MiB, and portable comparison sessions to 192 MiB. History is immutable and no deletion/reset workflow is provided. Pending cleanup receipts require operator reconciliation; inspect the private reconciliation directory after storage/transaction faults.

## Backup and isolated restore

For encrypted transfer and preserving the exact application image independently
of the source host, see [portable recovery](portable-recovery.md).

```sh
bun scripts/pdm-backup.ts create STACK PRIVATE_BUNDLE
bun scripts/pdm-backup.ts verify PRIVATE_BUNDLE
bun scripts/pdm-backup.ts restore PRIVATE_BUNDLE NEW_RESTORE_STACK APP_PORT DB_PORT STORAGE_PORT INBOX_PORT SMTP_PORT
```

The operator supports only the validated isolated local PostgreSQL/private S3/captured SMTP topology. It stops the marked app/worker, dumps PostgreSQL, stops and archives only that stack's storage, records checksums and resumes each previously running service independently. Bundles include secrets and source bytes and are created exclusively with mode 0600. Retain them privately with an appropriate external backup policy. The exact application image is tagged and retained locally; image bytes are not included in the bundle, so this is a same-host/same-version recovery tool, not a portable off-host image backup.

Restore requires a new named `voxelspy-pdm-restore-*` directory and fresh owned resources. It validates all payload hashes and archive members before creating the target, rewrites database/storage/SMTP endpoints to target-local services, preserves immutable source/report history, and leaves the target worker stopped. Verify full table fingerprints, source/report download digests, authorization and resource isolation before accepting recovery. Do not use restore to overwrite an existing installation. Automatic failover, remote backups, active-job recovery and physical-device acceptance remain outside this prototype's qualification.

If Docker's automatic address pools are exhausted, the operator may supply
`PDM_RESTORE_SUBNET` with a private IPv4 /24 to /28 network ending in `.0` after
checking it against existing Docker networks and host routes. This changes only
the new restore target's IPAM. The tool never prunes networks or changes daemon
address pools.

## Project tool workspace

Project tools open the same Compare, Inspect, Mesh Health, Measure & Section, Clearance & Fit, Printability, File Forensics and Convert components used in the free toolkit. Choose exact stored source revisions, then explicitly open a tool. The host reauthorizes and checks source bytes before loading its same-origin workbench; no model download begins merely from selecting a tool. Changing source, project, workspace or tool clears the iframe and staged artifacts.

Tool download buttons keep their local behavior and stage an optional project artifact. Save artifact to project is a separate action. Saved evidence, sessions, HTML reports and converted models retain exact source bindings, authorship, byte digest and unverified-computation disclosures, plus append-only comments. HTML downloads as an attachment and is never rendered inside the host. Converted models do not become revisions automatically. A comparison session contains original model bytes; saving or sharing it saves or shares those source models as well. Reopen comparison session reauthorizes its exact stored pair and restores annotations and named views. Viewers can use local tools and permitted downloads; saving and commenting require current Editor or Owner access. Existing legacy reviews remain readable.

## Observed local qualification

The qualified runtime integrates toolkit source `8f79ca4` through the consumer's
`99a62ae` pin. Later operator fixes preserve that application runtime. The full
consumer check passes 51 unit tests, type checking, lint, dependency audit and
production build. Ten desktop/emulated-phone journeys pass without skips or
retries, including all eight tools, frame-aware conversion oracles, annotated
session reopening, STEP declaration/correction and current Viewer revocation.
A separate API matrix exercises binding tampering, replay, quotas, archived
history, corrupt storage and permission denials.

A maintained fresh restore of synthetic qualification data matches all 15
public tables / 3,259 rows and all 1,005 revision/artifact objects, including
sizes, SHA-256 and database bindings. Authenticated legacy history/downloads,
unauthorized denials and actual reopening of a session with annotations and a
named camera view pass without changing those fingerprints. A corrupt bundle
refuses before target creation. The backup operator accepts only service
aliases or exact owned container names and waits for PostgreSQL's final TCP
listener before restoring. Restore workers remain absent; target data is
retained with services stopped.

The existing local installation was upgraded after those gates. Its 13 original
table fingerprints matched before the intentional sign-in check, all 24 source
objects retained their digests, and the two new history tables started empty.
These observations qualify the local workflows; physical devices, public
hosting, production acceptance and host-loss/off-host recovery remain untested.
