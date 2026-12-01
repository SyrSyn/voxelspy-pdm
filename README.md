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

## Review your first revision pair

1. **Sign in.** Open the app and choose **Send sign-in link**. On the local
   Compose setup, open the message in Mailpit and follow the link in the same
   browser. Keep Mailpit private because its messages grant sign-in access.
   [Local app](http://127.0.0.1:3060/app) · [Local Mailpit](http://127.0.0.1:3061)
2. **Create a project.** Expand **Create a private workspace**, enter a name
   and slug, and select **Create workspace**. In **Projects**, name your project
   and select **Create project**.
3. **Upload two revisions of the same part.** Expand **Add an immutable
   revision** and choose the original model. Check the source units and up-axis
   when prompted. STEP requires an explicit up-axis choice. Check the destination
   and select **Upload and create revision**. Repeat with the changed model and
   select the original as its **Parent revision**. Both files stay in revision
   history, where you can check their provenance and download them again.
4. **Compare the revisions.** In **Project tools**, choose **Compare**, select
   the original as the first source and the changed model as the second, then
   select **Open tool with selected revisions**. In the workbench, choose
   **Validate and compare**, then review the changes and warnings. To check one
   model's dimensions, choose **Inspect** with a single revision and select
   **Validate and inspect**.
5. **Keep and discuss the result.** In Compare, select **Save session** to
   download a copy and stage it for the project. Check the staged name and source
   revisions, then select **Save artifact to project**. Under **Saved tool
   artifacts**, an Owner or Editor can use **Append artifact comment**. Choose
   **Reopen comparison session** to bring back its exact revision pair,
   annotations, and named views. A downloaded session includes the original
   model files, so share it only with people authorized to receive them.

### Invite a teammate

As the workspace Owner, open **Members and invitations**, enter your teammate's
email, and choose **Viewer** for read-only project access or **Editor** to let
them upload revisions, save artifacts, and comment. Select **Create invitation**
and send the **Private invitation link** to your teammate. They open it, sign in
with the invited email, and select **Accept invitation**. For a loopback install,
invitees need access to the app on the installation machine. For remote team
access, see the [private HTTPS setup guide](docs/usage/private-https.md).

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

## License

VoxelSpy PDM is available under the [MIT License](LICENSE). Vendored toolkit
packages retain their own notices. See [toolkit provenance](vendor/PROVENANCE.md)
for the terms and source materials that accompany the embedded STEP runtime.
