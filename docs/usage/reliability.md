# Qualify PDM on a synthetic installation

Run these checks from the Docker host against a fresh installation containing only
synthetic data. They help establish what a particular instance and workload can
handle. Keep the local production data and test data in separate installations.

Follow the [first-install guide](getting-started.md) using a distinct Compose
project, unique container, volume and network names, unused loopback ports,
and fresh credentials. Use the labels below on the fixture's services. Add them
only when creating an installation specifically for synthetic tests.

```yaml
services:
  app:
    labels:
      io.voxelspy.pdm.fixture: synthetic
  mailpit:
    labels:
      io.voxelspy.pdm.fixture: synthetic
  postgres:
    labels:
      io.voxelspy.pdm.fixture: synthetic
  storage:
    labels:
      io.voxelspy.pdm.fixture: synthetic
```

These labels mark a disposable fixture. Set the app's configured base URL to its
actual loopback origin. The tooling uses your local Unix-socket Docker context to
confirm the labels, distinct Compose project and exclusive loopback port bindings.
A loopback URL or test environment flag alone is insufficient. The normal
installation name and default app ports are refused. Docker Desktop may place
its daemon in a VM, so run the checks on a host where the fixture is directly
reachable at its published loopback addresses.

## API smoke and sustained checks

Run from the source checkout with dependencies installed using
`bun install --frozen-lockfile`. Set the ports to those of your labeled fixture.

```sh
export PDM_TEST_ALLOW_MUTATIONS=isolated-local-fixtures
export PDM_TEST_URL=http://127.0.0.1:3120
export PDM_TEST_MAILPIT_URL=http://127.0.0.1:3121
bun scripts/pdm-soak.ts
```

Each run signs in as a new synthetic owner using Mailpit, creates one workspace
and project, then sends matching revision writes and matching artifact writes
in synchronized bursts. Each burst must return one creation (HTTP 201) and
the same record for every replay (HTTP 200). Mixed waves exercise project state
queries, downloads, occasional new evidence artifacts and append-only comments.
The harness checks every download against the independently hashed submitted
bytes and verifies final revision, artifact and comment membership. The
evidence payload is synthetic and source-bound. It makes no geometry finding.

For a longer local run, choose a workload explicitly.

```sh
PDM_SOAK_CONCURRENCY=8 PDM_SOAK_WAVES=120 PDM_SOAK_PAUSE_MS=500 \
  PDM_SOAK_SOURCE_BOXES=128 PDM_SOAK_P95_LIMIT_MS=1000 \
  bun scripts/pdm-soak.ts
```

| Setting | Default | Allowed range and effect |
| --- | --- | --- |
| `PDM_SOAK_CONCURRENCY` | 4 | 2–8 requests issued together per wave |
| `PDM_SOAK_WAVES` | 12 | 1–120 waves |
| `PDM_SOAK_PAUSE_MS` | 200 | 0–1,000 milliseconds between complete waves |
| `PDM_SOAK_INCLUDE_VIEWER` | 0 | Set to 1 to add a separate Viewer session to the same bounded waves |
| `PDM_SOAK_SOURCE_BOXES` | 1 | 1–1,024 original STL box components, 12 triangles each |
| `PDM_SOAK_P95_LIMIT_MS` | 0 | 0–15,000. A positive limit checks state and both download p95 values. Choose a limit for the intended use and host. |

The program uses a request timeout and fails on an unexpected status, integrity
difference or requested latency limit. It does not retry under load. It emits
versioned JSON with operation counts, status counts, timings and the final
retained counts. Timings include client-side receipt validation and downloads
include SHA-256 verification. Treat p95 for small samples as a diagnostic. The workload uses one project, bounded wave sizes and procedural STL geometry.
With `PDM_SOAK_INCLUDE_VIEWER=1`, a separate sign-in checks denial before the
invitation, downloads during concurrent Owner reads and writes, comment denial,
and download denial after membership removal. Its timings are separate from the
Owner timings. Broader capacity testing needs more simultaneous operators and
representative assembly sizes. Input/output sizes, server and worker versions, Docker CPU and
memory limits and other traffic materially affect results. Keep run outputs
with the tested configuration for comparison. The harness never deletes
workspace data, so use a fresh fixture when retention or sign-in limits are
reached.

## Verify the installed worker across a stop and start

`jobs:smoke` runs its own worker. Use the producer-only probe when the test must
exercise the worker container from the installation. The only registered job
in this build is `starter.echo`, so the probe can verify that a queued job
survives while the worker is stopped. The job is intentionally short. This
check gives no evidence about interrupting an in-progress computation.

Set the URL flags from the previous section. In a private mode 0600 fixture
environment file, set `PDM_TEST_JOBS_DATABASE_URL` to the fixture
`voxelspy_pdm_app` PostgreSQL URL using its published loopback port. The probe
requires the non-owner role and the same labeled Compose project's PostgreSQL
port. Use the fixture's private app password and no connection URL query
options. If the stack uses a custom Jobs schema, also set `PGBOSS_SCHEMA` to
that schema.

Stop **only the synthetic fixture worker**, from its stack directory:

```sh
docker compose stop worker
```

From the source checkout, set `PDM_PROBE_ENV` to the private fixture env-file
path and record the submitted ID.

```sh
umask 077
PDM_PROBE_RECEIPT=$(mktemp)
bun --env-file="$PDM_PROBE_ENV" scripts/pdm-job-probe.ts enqueue > "$PDM_PROBE_RECEIPT"
bun --env-file="$PDM_PROBE_ENV" scripts/pdm-job-probe.ts pending "$PDM_PROBE_RECEIPT"
```

From the same fixture stack directory, run `docker compose start worker`.
Then use the same receipt from the source checkout:

```sh
bun --env-file="$PDM_PROBE_ENV" scripts/pdm-job-probe.ts wait "$PDM_PROBE_RECEIPT"
```

Success requires the exact job ID to progress from `created` to `completed`
and the installed worker to return the submitted synthetic value. Restart the
fixture worker even if the pending check fails. The receipt contains only
synthetic identifiers and the echo value.

## Operating signals

- `GET /api/health` checks application reachability and a database round trip.
  Monitor 503s and timeouts on your private network, with a timeout at the probe
  client. Mail delivery, object access and worker progress need separate checks.
- Run `docker compose ps` in the installation directory for container state and
  `docker compose exec -T worker node .output/jobs-doctor.mjs` for Jobs schema
  version and drift. The latter is a database check, not a queue-latency probe.
- Review structured worker signals such as `worker.ready`, `jobs.error`,
  `job.started`, `job.completed` and `job.failed`. Repeated failed jobs,
  unexpected restarts, sustained queue growth and escalating p95 latency are
  signals to inspect the host, database and object store. Keep logs private.
- Source and artifact round trips in the synthetic probe exercise actual object
  storage. A 503 during a digest-checked download calls for inspecting storage
  availability and recorded integrity errors. Inspect the configured private
  reconciliation directory after failed writes before changing any data.
- The access-controlled `/api/ops/summary` capability is separate from health.
  This application currently registers no service adapters. Its response
  cannot establish database, storage, SMTP or worker health.

Run the smoke check before and after an isolated upgrade and compare status,
integrity and latency. Use [the operator reference](operations.md) to plan and
verify recovery separately.

## Observed fixture result

A loopback run with the documented longer settings completed 120 waves of up
to eight concurrent requests in 69 seconds. The source had 1,536 triangles
and 147,231 bytes. All 853 source and artifact downloads matched their
independent SHA-256 digests. The project retained one revision, 13 artifacts,
and 12 comments. Each eight-request burst returned one HTTP 201 and seven
HTTP 200 responses. The observed p95 values were 96 ms for project state,
126 ms for source downloads, and 124 ms for artifact downloads.

The producer-only worker check observed the same echo job ID in `created`
while the worker was stopped and in `completed` after restart, with an exact
output match. This covers an unclaimed queued job on the synthetic fixture.


A separate two-session run passed 60 waves of eight requests against a
12,288-triangle, 1,207,785-byte STL. The Viewer verified 60 source and 61
artifact downloads by SHA-256 during the run. The Viewer was denied before
invitation, could not append a comment as a member, and received HTTP 403 on
the first download after removal. Viewer p95 was 104 ms for source downloads
and 103 ms for artifacts on the same loopback fixture.
