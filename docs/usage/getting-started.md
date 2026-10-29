# Run a local evaluation and review your first model

This guide uses a fresh, isolated installation on a machine with Docker Engine
and Compose v2 or newer. The application image is built locally. Bun 1.4.3,
Node 24 and pnpm 10.33.2 are needed for development and the backup CLI, but not
for building and running the supplied containers.

Use synthetic or redistributable models for your first evaluation. The app
retains history and does not offer a delete/reset workflow. Choose an unused
installation directory and unused ports; the example has fixed resource names
and supports one primary installation per Docker host.

## Prepare private configuration

Clone this repository, then work from a separate stack directory whose basename
is `voxelspy-pdm`. Keep source and installation state separate. In a shell at the
repository root:

```sh
set -eu
PDM_SOURCE_DIR="$PWD"
PDM_STACK_DIR="$HOME/stacks/voxelspy-pdm"
umask 077
if [ -e "$PDM_STACK_DIR" ]; then
  echo "Choose a new installation directory; refusing to overwrite existing state." >&2
  exit 1
fi
mkdir -p "$PDM_STACK_DIR/private/reconciliation"
cp compose.yaml "$PDM_STACK_DIR/compose.yaml"
cp .env.example "$PDM_STACK_DIR/.env"
cp .runtime.env.example "$PDM_STACK_DIR/.runtime.env"
chmod 700 "$PDM_STACK_DIR/private"
chmod 600 "$PDM_STACK_DIR/.env" "$PDM_STACK_DIR/.runtime.env"
cd "$PDM_STACK_DIR"
```

These commands are for a **new** installation. Do not copy over existing private
configuration. Edit the copied `compose.yaml`: replace `build.context: .` with
an absolute path to your source checkout (the value of `PDM_SOURCE_DIR`). Do not
change container, volume or network names if using the supplied backup operator.

Edit `.env` and `.runtime.env` privately. Replace every `REPLACE_*` value:

| Setting | What to use |
| --- | --- |
| `POSTGRES_PASSWORD` and password in `MIGRATION_DATABASE_URL` | One random 48-character hex password, matching in both places |
| Password in both copies of `DATABASE_URL` | A different random 48-character hex password for `voxelspy_pdm_app` |
| `BETTER_AUTH_SECRET` | An independent random secret of at least 32 characters |
| Storage access key and secret, in both files | Matching independently generated credentials |
| `PDM_INSTALLATION_ID` | A new UUID, also used in the marker below |

For each database password, `openssl rand -hex 24` generates 48 hex characters.
Use a fresh result for each password. `openssl rand -hex 32` is suitable for the
auth secret. Do not put migration credentials in `.runtime.env`, commit either
private file, or paste the output of `docker compose config` into a public issue.

Keep internal endpoints as supplied: `postgres:5432`, `storage:9000` and
`mailpit:1025`. Leave all port bindings on `127.0.0.1`. If changing `APP_PORT`,
change `APP_BASE_URL` to match; the walkthrough assumes the defaults.

Create `installation.json` privately, replacing the UUID with exactly the
`PDM_INSTALLATION_ID` from `.runtime.env`:

```json
{
  "schemaVersion": 1,
  "id": "REPLACE_WITH_INSTALLATION_UUID",
  "name": "voxelspy-pdm"
}
```

Set `chmod 600 installation.json` after saving it.

The marker identifies this installation for the backup operator. It does not
make an arbitrary existing database safe to overwrite.

## Build, migrate and grant runtime permissions

From the stack directory:

```sh
docker compose config --quiet
docker compose build app
docker compose up -d postgres storage mailpit
docker compose exec postgres pg_isready -h 127.0.0.1 -U voxelspy_pdm -d voxelspy_pdm
docker compose --profile tools run --rm migrate
docker compose --profile tools run --rm jobs-migrate
```

Wait for PostgreSQL's TCP readiness check to succeed before migrations. Review
migration output and stop on errors. Migrations are explicit operator actions;
app startup does not apply them.

Open an interactive database session:

```sh
docker compose exec postgres psql -U voxelspy_pdm -d voxelspy_pdm
```

For the first installation only, run the following SQL. `\password` prompts
privately: enter the runtime password already set in both `DATABASE_URL` values.
Do not use the migration password.

```sql
CREATE ROLE voxelspy_pdm_app LOGIN;
\password voxelspy_pdm_app
GRANT CONNECT ON DATABASE voxelspy_pdm TO voxelspy_pdm_app;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public, pgboss TO voxelspy_pdm_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public, pgboss
  TO voxelspy_pdm_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public, pgboss
  TO voxelspy_pdm_app;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public, pgboss
  TO voxelspy_pdm_app;
REVOKE UPDATE, DELETE ON pdm_revision, pdm_review, pdm_comment, audit_event,
  pdm_artifact, pdm_artifact_comment FROM voxelspy_pdm_app;
\quit
```

Reconcile these grants after future migrations add tables. Preserve immutable
history restrictions. Do not grant the app ownership or migration authority.

Give the image's non-root user access to the new reconciliation directory.
The following one-shot command runs against this new installation directory
only and uses the user identity shipped in the image:

```sh
docker compose run --rm --no-deps --user root \
  --entrypoint sh app -c \
  'chown node:node /app/private/reconciliation && chmod 700 /app/private/reconciliation'
```

Bootstrap only the new development bucket, then start the application:

```sh
docker compose run --rm --no-deps \
  -e STORAGE_DEV_BOOTSTRAP=true \
  -e STORAGE_DEV_APP_ORIGIN=http://127.0.0.1:3060 \
  app node .output/storage-bootstrap.mjs
docker compose up -d app worker
docker compose ps
curl --fail http://127.0.0.1:3060/api/health
docker compose exec worker node .output/jobs-doctor.mjs
```

Wait for storage readiness and repeat bucket bootstrap if it reports a connection
failure. The helper creates a private development bucket with loopback-origin
CORS; do not use it as a production storage policy. Do not make the installation world writable.

## Sign in and make your first review

1. Open [the application](http://127.0.0.1:3060/app). Enter an email address and
   select **Send sign-in link**.
2. Open [Mailpit](http://127.0.0.1:3061), open the captured message and follow its
   link in the same browser. No external email is sent. Anyone who can read this
   inbox can use captured sign-in links, so never expose it publicly.
3. Expand **Create a private workspace**, create the workspace, then create a
   project. Its creator is the Owner.
4. Add an original model and choose the visible units and up-axis deliberately.
   Upload a second revision if comparing a change. STEP requires an explicit
   axis choice; embedded format units remain preserved.
5. In the project tools workspace, choose a tool and exact source revisions,
   then select **Open tool with selected revisions**. Selecting a tool alone
   does not download the models.
6. Use the tool normally. Its download button produces a local file and stages
   an optional artifact. Review the staged name and bindings, then select
   **Save artifact to project** to retain it.
7. Add a comment to the retained artifact. In Compare, save annotations and a
   named view in a session, then use **Reopen comparison session** to revisit
   the exact revision pair.

| Tool | Useful first task |
| --- | --- |
| Compare | Review differences between two exact revisions |
| Inspect | Check dimensions and source-frame information |
| Mesh Health | Inspect degeneracy and other mesh findings |
| Measure & Section | Measure distances and inspect cross-sections |
| Clearance & Fit | Explore sampled proximity between two models |
| Printability | Inspect orientation-dependent printing findings |
| File Forensics | Examine supported file structure and metadata |
| Convert | Export supported mesh formats with explicit interpretation |

Owners manage membership and archive/restore projects. Editors can add revisions,
artifacts and comments. Viewers can inspect permitted history and run local tools,
but cannot retain changes. Recheck permissions when testing team workflows.

A portable session includes original model bytes. Treat it as a model disclosure
when downloading or sharing it. HTML reports download as attachments rather than
running inside the application. Converted artifacts do not automatically become
source revisions.

## Keep evaluation data safe

Use the [backup and isolated restore commands](operations.md#backup-and-isolated-restore)
before an upgrade. They require Bun and Docker access on the host, private
configuration and the installation marker. Backup briefly stops this stack's
app, worker and storage, then resumes services that were running.

The bundle includes secrets and model bytes. Keep it private. The matching app
image must remain available locally: image bytes are not in the bundle. Test
restore into a new `voxelspy-pdm-restore-*` directory and unused ports; verify
history, source/artifact digests and authorization before trusting recovery.
This is same-host/same-version recovery, not a host-loss disaster-recovery solution.

`docker compose stop` stops services while retaining data. Do not remove volumes
or run generic mutating browser suites against an installation containing data
you intend to keep.

## Development

Use a separate isolated fixture installation and private host environment.
Install dependencies with `bun install --frozen-lockfile`, run
`bun run toolkit:prepare`, then `bun run check`. Run `bun run dev` with
`DATABASE_URL`, storage and SMTP endpoints changed to the loopback ports published
by that fixture; container service names do not resolve from the host. Keep
`APP_BASE_URL` equal to the development browser origin.

The production and development defaults both use port 3060. Stop only your
own evaluation app or choose a separate Vite port and update `APP_BASE_URL`
before running them side by side. Never reuse production credentials or data.
See the [operator reference](operations.md) for toolkit updates, API interpretation,
quotas, browser-fixture guards and the exact scope of observed qualification.

## Moving beyond evaluation

The example intentionally uses loopback HTTP and captured SMTP. It does not
provide qualified public HTTPS, external identity/mail delivery, independent
security review, off-host backups, load testing, monitoring, or manufacturing
process validation. Those need an explicit deployment and acceptance plan.
Geometry evidence is assistive, sampled and unverified; it is not a manufacturing
approval or tolerance certificate.
