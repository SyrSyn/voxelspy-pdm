import {
	IconCube,
	IconGitBranch,
	IconHistory,
	IconLock,
	IconLogout,
	IconUpload,
} from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";
import { ThemeSelector } from "#/components/theme-selector";
import { authClient } from "#/lib/auth-client";
import { compareRevisions } from "./compare-client";
import {
	canonicalJson,
	MAX_MODEL_BYTES,
	modelFormat,
	type ReviewEvidence,
	type StateView,
	sourceNameSchema,
} from "./contracts";
import type { SignInOptions } from "./sign-in.functions";
import { ToolWorkspace } from "./ToolWorkspace";

async function api<T>(path: string, value?: unknown): Promise<T> {
	const response = await fetch(`/api/pdm/${path}`, {
		cache: "no-store",
		...(value === undefined
			? {}
			: {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify(value),
				}),
	});
	const data = (await response.json()) as { message?: string } & T;
	if (!response.ok)
		throw new Error(
			data.message ?? "The operation is unavailable to your current account.",
		);
	return data;
}
const date = (value: string) => new Date(value).toLocaleString();
const roleName = (role: string) =>
	role === "owner" ? "Owner" : role === "admin" ? "Editor" : "Viewer";
function shortId(id: string | null) {
	return id ? id.slice(0, 8) : "None";
}
function downloadEvidence(evidence: ReviewEvidence) {
	const url = URL.createObjectURL(
		new Blob([canonicalJson(evidence)], { type: "application/json" }),
	);
	const link = document.createElement("a");
	link.href = url;
	link.download = "voxelspy-revision-review.json";
	document.body.append(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function signInCallback() {
	const invite = new URLSearchParams(location.search).get("invite");
	return invite ? `/app?${new URLSearchParams({ invite })}` : "/app";
}

export function PdmApp({ signIn }: { signIn: SignInOptions }) {
	const [state, setState] = useState<StateView | null>(null);
	const [workspaceId, setWorkspaceId] = useState("");
	const [projectId, setProjectId] = useState("");
	const [email, setEmail] = useState("");
	const [workspaceName, setWorkspaceName] = useState("");
	const [workspaceSlug, setWorkspaceSlug] = useState("");
	const [projectName, setProjectName] = useState("");
	const [inviteEmail, setInviteEmail] = useState("");
	const [inviteRole, setInviteRole] = useState<"admin" | "member">("member");
	const [inviteLink, setInviteLink] = useState("");
	const [selectedFile, setSelectedFile] = useState<{
		file: File;
		digest: string;
		key: string;
	} | null>(null);
	const [sourceUnit, setSourceUnit] = useState("millimetre");
	const [sourceAxis, setSourceAxis] = useState("right-handed-z-up");
	const [unitOverride, setUnitOverride] = useState(false);
	const [axisOverride, setAxisOverride] = useState(false);
	const [parentId, setParentId] = useState("");
	const [baselineId, setBaselineId] = useState("");
	const [candidateId, setCandidateId] = useState("");
	const [tolerance, setTolerance] = useState("0.1");
	const [evidence, setEvidence] = useState<ReviewEvidence | null>(null);
	const [commentText, setCommentText] = useState<Record<string, string>>({});
	const [status, setStatus] = useState("Loading your private workspace…");
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false);
	const [sessionChecked, setSessionChecked] = useState(false);
	const [inviteId, setInviteId] = useState("");
	const [toolEpoch, setToolEpoch] = useState(0);
	const comparison = useRef<AbortController | null>(null);
	const selectionGeneration = useRef(0);
	const refreshGeneration = useRef(0);
	const fileInput = useRef<HTMLInputElement>(null);

	async function refresh(nextWorkspace = workspaceId, nextProject = projectId) {
		const generation = ++refreshGeneration.current;
		const params = new URLSearchParams();
		if (nextWorkspace) params.set("workspaceId", nextWorkspace);
		if (nextProject) params.set("projectId", nextProject);
		const result = await api<StateView>(`state?${params}`);
		if (generation !== refreshGeneration.current) return result;
		setState(result);
		setWorkspaceId(result.workspaceId ?? "");
		setProjectId(result.selectedProject?.id ?? "");
		setStatus("Workspace is up to date.");
		return result;
	}
	useEffect(() => {
		let mounted = true;
		void authClient
			.getSession()
			.then(async (result) => {
				if (!mounted) return;
				setSessionChecked(true);
				if (result.data) {
					const initial = await api<StateView>("state");
					if (!mounted) return;
					setState(initial);
					setWorkspaceId(initial.workspaceId ?? "");
					setProjectId(initial.selectedProject?.id ?? "");
					setStatus("Workspace is up to date.");
					setInviteId(new URLSearchParams(location.search).get("invite") ?? "");
				} else setStatus("Sign in to your private workspace.");
			})
			.catch(() => {
				if (mounted) {
					setSessionChecked(true);
					setError("Sign-in service is unavailable.");
				}
			});
		return () => {
			mounted = false;
			comparison.current?.abort();
		};
	}, []);
	async function action(run: () => Promise<void>) {
		setBusy(true);
		setError("");
		try {
			await run();
		} catch (reason) {
			setToolEpoch((current) => current + 1);
			if (!(reason instanceof DOMException && reason.name === "AbortError"))
				setError(
					reason instanceof Error
						? reason.message
						: "The operation failed safely.",
				);
		} finally {
			setBusy(false);
		}
	}
	function clearSelection() {
		refreshGeneration.current++;
		setToolEpoch((current) => current + 1);
		comparison.current?.abort();
		comparison.current = null;
		selectionGeneration.current++;
		setSelectedFile(null);
		setSourceUnit("millimetre");
		setSourceAxis("right-handed-z-up");
		setUnitOverride(false);
		setAxisOverride(false);
		setParentId("");
		setBaselineId("");
		setCandidateId("");
		setEvidence(null);
		setInviteLink("");
		if (fileInput.current) fileInput.current.value = "";
	}
	const workspace = state?.workspaces.find((w) => w.id === workspaceId);
	const owner = workspace?.role === "owner";
	const editor = owner || workspace?.role === "admin";
	const project = state?.selectedProject;
	const editable = editor && !project?.archivedAt;

	async function selectFile(file: File | undefined) {
		const generation = ++selectionGeneration.current;
		setSelectedFile(null);
		setSourceUnit("millimetre");
		setSourceAxis("right-handed-z-up");
		setUnitOverride(false);
		setAxisOverride(false);
		setError("");
		if (!file) return;
		try {
			sourceNameSchema.parse(file.name);
			modelFormat(file.name);
			if (!file.size || file.size > MAX_MODEL_BYTES)
				throw new Error("Choose a nonempty model up to 32 MiB.");
			setStatus("Computing the selected file digest locally…");
			const bytes = await file.arrayBuffer();
			const digest = Array.from(
				new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
			)
				.map((value) => value.toString(16).padStart(2, "0"))
				.join("");
			if (selectionGeneration.current !== generation) return;
			setSelectedFile({ file, digest, key: crypto.randomUUID() });
			setStatus(
				"Review the destination and digest, then explicitly upload this revision.",
			);
		} catch (reason) {
			if (selectionGeneration.current === generation)
				setError(
					reason instanceof Error ? reason.message : "File selection failed.",
				);
		}
	}
	async function upload() {
		if (!selectedFile || !project) return;
		const params = new URLSearchParams({ projectId: project.id });
		if (parentId) params.set("parentId", parentId);
		const response = await fetch(`/api/pdm/revisions?${params}`, {
			method: "POST",
			headers: {
				"content-type": "application/octet-stream",
				"x-model-name": encodeURIComponent(selectedFile.file.name),
				"x-request-key": selectedFile.key,
				"x-expected-digest": selectedFile.digest,
				...(["stl", "obj"].includes(modelFormat(selectedFile.file.name)) &&
				unitOverride
					? { "x-source-unit": sourceUnit }
					: {}),
				...(["stl", "obj"].includes(modelFormat(selectedFile.file.name)) &&
				axisOverride
					? { "x-source-axis": sourceAxis }
					: {}),
				...(modelFormat(selectedFile.file.name) === "step"
					? {
							"x-source-axis": sourceAxis,
							"x-source-axis-origin": axisOverride ? "user" : "declared",
						}
					: {}),
			},
			body: selectedFile.file,
		});
		const result = (await response.json()) as {
			message?: string;
			digest?: string;
		};
		if (!response.ok) throw new Error(result.message ?? "Upload was refused.");
		if (result.digest !== selectedFile.digest)
			throw new Error(
				"Server digest differs from the selected file. Review the retained revision before continuing.",
			);
		setSelectedFile(null);
		if (fileInput.current) fileInput.current.value = "";
		await refresh();
		setStatus(
			"Immutable revision created. The server independently verified its bytes and digest.",
		);
	}
	async function compare() {
		const baseline = state?.revisions.find((r) => r.id === baselineId);
		const candidate = state?.revisions.find((r) => r.id === candidateId);
		if (!baseline || !candidate || baseline.id === candidate.id)
			throw new Error("Select two different exact revisions.");
		const controller = new AbortController();
		comparison.current = controller;
		setEvidence(null);
		const result = await compareRevisions(
			baseline,
			candidate,
			Number(tolerance),
			controller.signal,
			setStatus,
		);
		if (comparison.current !== controller || controller.signal.aborted) return;
		setEvidence(result);
		setStatus(
			"Comparison complete in this browser. Evidence is not saved until you attach it explicitly.",
		);
	}

	return (
		<div className="pdm-shell">
			<header className="pdm-header">
				<a href="/" className="pdm-brand">
					<IconCube aria-hidden="true" size={28} />
					<span>
						VoxelSpy <small>PDM · Private review</small>
					</span>
				</a>
				<div className="pdm-header-actions">
					<ThemeSelector />
					{state && (
						<button
							type="button"
							disabled={busy}
							onClick={() =>
								void action(async () => {
									clearSelection();
									await authClient.signOut();
									setState(null);
									setStatus("Signed out.");
								})
							}
						>
							<IconLogout size={16} aria-hidden="true" /> Sign out
						</button>
					)}
				</div>
			</header>
			<main id="main-content" tabIndex={-1}>
				<div className="pdm-intro">
					<div>
						<span className="eyebrow">
							<IconLock size={14} aria-hidden="true" /> Private team service
						</span>
						<h1>Revisions with a record.</h1>
						<p>
							Upload deliberately. Compare locally. Keep the evidence with the
							exact models.
						</p>
					</div>
					{state && (
						<p className="identity">
							{state.user.name || state.user.email}
							<br />
							<small>
								{workspace
									? `${workspace.name} · ${roleName(workspace.role)}`
									: "No workspace selected"}
							</small>
						</p>
					)}
				</div>
				<output aria-live="polite" className="status">
					{status}
				</output>
				{error && (
					<p role="alert" className="error">
						{error}
					</p>
				)}
				{!state ? (
					<section className="panel login-panel">
						<h2>Passwordless sign-in</h2>
						{signIn.magicLink && (
							<>
								<p>
									{signIn.capturedEmail
										? "Open your sign-in link in the private local inbox."
										: "Enter your email address to request a sign-in link."}
								</p>
								<form
									onSubmit={(event) => {
										event.preventDefault();
										void action(async () => {
											const result = await authClient.signIn.magicLink({
												email,
												callbackURL: signInCallback(),
											});
											if (result.error)
												throw new Error(
													result.error.message ||
														"Sign-in or workspace operation was refused. Please wait and try again.",
												);
											setStatus(
												signIn.capturedEmail
													? "Sign-in link captured in the private inbox. Open it to continue."
													: "Check your email for the sign-in link.",
											);
										});
									}}
								>
									<label>
										Email address
										<input
											name="email"
											autoComplete="email"
											type="email"
											value={email}
											onChange={(event) => setEmail(event.target.value)}
											required
										/>
									</label>
									<button
										className="primary"
										type="submit"
										disabled={busy || !sessionChecked}
									>
										Send sign-in link
									</button>
								</form>
							</>
						)}
						{(["oidc", "github"] as const).map((provider) =>
							signIn[provider] ? (
								<button
									key={provider}
									type="button"
									disabled={busy || !sessionChecked}
									onClick={() => {
										void action(async () => {
											const result = await authClient.signIn.social({
												provider,
												callbackURL: signInCallback(),
											});
											if (result.error)
												throw new Error(
													"Sign-in could not start. Try again or contact your administrator.",
												);
										});
									}}
								>
									{provider === "oidc"
										? "Continue with your identity provider"
										: "Continue with GitHub"}
								</button>
							) : null,
						)}
						{!signIn.magicLink && !signIn.oidc && !signIn.github && (
							<p>Ask your administrator to configure a sign-in method.</p>
						)}
					</section>
				) : (
					<>
						{inviteId && (
							<section className="panel">
								<h2>Workspace invitation</h2>
								<p>
									Accept only if this is the private workspace you expected.
									Admission requires the signed-in verified email to match.
								</p>
								<button
									type="button"
									disabled={busy}
									onClick={() =>
										void action(async () => {
											const result =
												await authClient.organization.acceptInvitation({
													invitationId: inviteId,
												});
											if (result.error)
												throw new Error(
													result.error.message ||
														"Sign-in or workspace operation was refused. Please wait and try again.",
												);
											setInviteId("");
											history.replaceState(null, "", "/app");
											clearSelection();
											await refresh("", "");
										})
									}
								>
									Accept invitation
								</button>
							</section>
						)}
						<section className="panel">
							<div className="section-heading">
								<h2>Workspace</h2>
								{workspace && (
									<span className="badge">{roleName(workspace.role)}</span>
								)}
							</div>
							<div className="workspace-toolbar">
								<label>
									Current workspace
									<select
										value={workspaceId}
										disabled={busy}
										onChange={(event) => {
											clearSelection();
											const value = event.target.value;
											void action(async () => {
												await refresh(value, "");
											});
										}}
									>
										<option value="" disabled>
											Select a workspace
										</option>
										{state.workspaces.map((item) => (
											<option key={item.id} value={item.id}>
												{item.name}
											</option>
										))}
									</select>
								</label>
								<details>
									<summary>Create a private workspace</summary>
									<form
										onSubmit={(event) => {
											event.preventDefault();
											void action(async () => {
												const result = await authClient.organization.create({
													name: workspaceName,
													slug: workspaceSlug,
												});
												if (result.error || !result.data)
													throw new Error(
														result.error?.message ??
															"Workspace creation failed.",
													);
												setWorkspaceName("");
												setWorkspaceSlug("");
												clearSelection();
												await refresh(result.data.id, "");
											});
										}}
									>
										<label>
											Workspace name
											<input
												value={workspaceName}
												maxLength={100}
												required
												onChange={(event) =>
													setWorkspaceName(event.target.value)
												}
											/>
										</label>
										<label>
											Workspace slug
											<input
												value={workspaceSlug}
												pattern="[a-z0-9]+(-[a-z0-9]+)*"
												minLength={3}
												maxLength={63}
												required
												onChange={(event) =>
													setWorkspaceSlug(event.target.value)
												}
											/>
										</label>
										<button type="submit" disabled={busy}>
											Create workspace
										</button>
									</form>
								</details>
							</div>
							{workspace && (
								<details>
									<summary>
										Members and invitations ({state.members.length})
									</summary>
									<ul className="member-list">
										{state.members.map((item) => (
											<li key={item.id}>
												<span>
													{item.name} · {roleName(item.role)}
												</span>
												{owner && item.role !== "owner" && (
													<button
														type="button"
														disabled={busy}
														onClick={() =>
															void action(async () => {
																const result =
																	await authClient.organization.removeMember({
																		organizationId: workspaceId,
																		memberIdOrEmail: item.id,
																	});
																if (result.error)
																	throw new Error(
																		result.error.message ||
																			"Sign-in or workspace operation was refused. Please wait and try again.",
																	);
																await refresh();
															})
														}
													>
														Remove member
													</button>
												)}
											</li>
										))}
									</ul>
									{owner && (
										<form
											onSubmit={(event) => {
												event.preventDefault();
												void action(async () => {
													const result =
														await authClient.organization.inviteMember({
															organizationId: workspaceId,
															email: inviteEmail,
															role: inviteRole,
														});
													if (result.error || !result.data)
														throw new Error(
															result.error?.message ?? "Invitation failed.",
														);
													setInviteLink(
														`${location.origin}/app?invite=${encodeURIComponent(result.data.id)}`,
													);
													setInviteEmail("");
													setStatus(
														"Invitation created. Copy the private acceptance link for the intended recipient; it has not been emailed.",
													);
												});
											}}
										>
											<label>
												Invite email
												<input
													type="email"
													value={inviteEmail}
													required
													onChange={(event) =>
														setInviteEmail(event.target.value)
													}
												/>
											</label>
											<label>
												Access
												<select
													value={inviteRole}
													onChange={(event) =>
														setInviteRole(
															event.target.value as "admin" | "member",
														)
													}
												>
													<option value="member">Viewer</option>
													<option value="admin">Editor</option>
												</select>
											</label>
											<button disabled={busy} type="submit">
												Create invitation
											</button>
										</form>
									)}
									{inviteLink && (
										<label>
											Private invitation link
											<input
												readOnly
												value={inviteLink}
												onFocus={(event) => event.target.select()}
											/>
										</label>
									)}
								</details>
							)}
						</section>
						{workspace && (
							<div className="pdm-grid">
								<aside className="panel project-list">
									<h2>Projects</h2>
									<p className="muted">History stays with its workspace.</p>
									<ul>
										{state.projects.map((item) => (
											<li key={item.id}>
												<button
													type="button"
													aria-current={
														item.id === projectId ? "page" : undefined
													}
													disabled={busy}
													onClick={() => {
														clearSelection();
														void action(async () => {
															await refresh(workspaceId, item.id);
														});
													}}
												>
													<IconCube size={18} aria-hidden="true" />
													<span>
														{item.name}
														<small>
															{item.archivedAt
																? "Archived · history retained"
																: "Active project"}
														</small>
													</span>
												</button>
											</li>
										))}
									</ul>
									{state.projects.length === 0 && <p>No projects yet.</p>}
									{editor && (
										<form
											onSubmit={(event) => {
												event.preventDefault();
												void action(async () => {
													const result = await api<{ id: string }>("projects", {
														workspaceId,
														name: projectName,
													});
													setProjectName("");
													clearSelection();
													await refresh(workspaceId, result.id);
												});
											}}
										>
											<label>
												New project name
												<input
													value={projectName}
													maxLength={100}
													required
													onChange={(event) =>
														setProjectName(event.target.value)
													}
												/>
											</label>
											<button type="submit" disabled={busy}>
												Create project
											</button>
										</form>
									)}
								</aside>
								<div className="project-content">
									{project ? (
										<>
											<section className="panel">
												<div className="section-heading">
													<div>
														<span className="eyebrow">Project</span>
														<h2>{project.name}</h2>
														<p>
															{project.archivedAt
																? "Archived: existing revisions, evidence and downloads are retained. Restore to add more."
																: "Immutable revisions with explicit ancestry and server-verified digests."}
														</p>
													</div>
													{owner && (
														<button
															type="button"
															disabled={busy}
															onClick={() =>
																void action(async () => {
																	await api("archive", {
																		projectId,
																		archived: !project.archivedAt,
																		expectedVersion: project.version,
																	});
																	await refresh();
																})
															}
														>
															{project.archivedAt
																? "Restore project"
																: "Archive project"}
														</button>
													)}
												</div>
												{editable && (
													<details>
														<summary>
															<IconUpload size={17} aria-hidden="true" /> Add an
															immutable revision
														</summary>
														<p>
															Destination:{" "}
															<strong>
																{workspace.name} / {project.name}
															</strong>
															. Supported model subsets: STL, OBJ, STEP/STP,
															glTF, GLB and 3MF; up to 32 MiB / 500,000
															triangles. Source interpretation follows the
															importer and stays attached to the revision.
														</p>
														<label>
															Local model file
															<input
																ref={fileInput}
																type="file"
																accept=".stl,.obj,.step,.stp,.gltf,.glb,.3mf"
																disabled={busy}
																onChange={(event) =>
																	void selectFile(event.target.files?.[0])
																}
															/>
														</label>
														{selectedFile &&
															["stl", "obj", "step"].includes(
																modelFormat(selectedFile.file.name),
															) && (
																<div className="actions">
																	<p className="source-declaration">
																		{modelFormat(selectedFile.file.name) ===
																		"step"
																			? "STEP retains embedded units. Its unknown source up-axis defaults to an explicit right-handed Z-up declaration. Changing up-axis records a user override."
																			: "STL and OBJ have no embedded frame. This upload declares millimeters and right-handed Z-up unless you change a control below to record a user override."}
																	</p>
																	<label>
																		{modelFormat(selectedFile.file.name) ===
																		"step"
																			? "Unit (embedded in STEP)"
																			: "Source unit"}
																		<select
																			value={
																				modelFormat(selectedFile.file.name) ===
																				"step"
																					? "embedded"
																					: sourceUnit
																			}
																			disabled={
																				busy ||
																				modelFormat(selectedFile.file.name) ===
																					"step"
																			}
																			onChange={(event) => {
																				setSourceUnit(event.target.value);
																				setUnitOverride(true);
																			}}
																		>
																			{modelFormat(selectedFile.file.name) ===
																				"step" && (
																				<option value="embedded">
																					Read from file during upload
																				</option>
																			)}
																			{[
																				"micrometre",
																				"millimetre",
																				"centimetre",
																				"metre",
																				"inch",
																				"foot",
																			].map((unit) => (
																				<option key={unit} value={unit}>
																					{unit}
																				</option>
																			))}
																		</select>
																	</label>
																	<label>
																		Source up-axis
																		<select
																			value={sourceAxis}
																			disabled={busy}
																			onChange={(event) => {
																				setSourceAxis(event.target.value);
																				setAxisOverride(true);
																			}}
																		>
																			<option value="right-handed-z-up">
																				Right-handed Z-up
																			</option>
																			<option value="right-handed-y-up">
																				Right-handed Y-up
																			</option>
																		</select>
																	</label>
																</div>
															)}
														<label>
															Parent revision
															<select
																value={parentId}
																disabled={busy}
																onChange={(event) =>
																	setParentId(event.target.value)
																}
															>
																<option value="">
																	No parent (initial or independent revision)
																</option>
																{state.revisions.map((item) => (
																	<option key={item.id} value={item.id}>
																		{shortId(item.id)} · {item.sourceName}
																	</option>
																))}
															</select>
														</label>
														{selectedFile && (
															<div className="upload-review">
																<h3>Review upload</h3>
																<p>
																	{selectedFile.file.name} ·{" "}
																	{selectedFile.file.size.toLocaleString()}{" "}
																	bytes
																</p>
																<p>
																	SHA-256 <code>{selectedFile.digest}</code>
																</p>
																<p>
																	Destination: {workspace.name} / {project.name}
																	. This action sends these model bytes to the
																	private service and creates a retained
																	revision.
																</p>
																<button
																	type="button"
																	className="primary"
																	disabled={busy}
																	onClick={() => void action(upload)}
																>
																	Upload and create revision
																</button>
															</div>
														)}
													</details>
												)}
												<p className="muted">
													Retained model-revision allowance:{" "}
													{state.limits.revisionCount.toLocaleString()}{" "}
													revisions /{" "}
													{(state.limits.bytes / 1024 / 1024).toLocaleString()}{" "}
													MiB. Reaching an allowance never deletes earlier
													history.
												</p>
												<div className="table-scroll">
													<table>
														<caption>
															<IconGitBranch size={16} aria-hidden="true" />{" "}
															Revision history · newest first (up to 200)
														</caption>
														<thead>
															<tr>
																<th>Revision / source</th>
																<th>Parent</th>
																<th>Digest / size</th>
																<th>Baseline</th>
																<th>Candidate</th>
																<th>Download</th>
															</tr>
														</thead>
														<tbody>
															{state.revisions.map((item) => (
																<tr key={item.id}>
																	<th scope="row">
																		<code>{shortId(item.id)}</code>
																		<span className="block">
																			{item.sourceName}
																		</span>
																		<small>
																			{date(item.createdAt)} ·{" "}
																			{shortId(item.createdBy)}
																		</small>
																	</th>
																	<td>
																		<code>{shortId(item.parentId)}</code>
																	</td>
																	<td>
																		<code title={item.digest}>
																			{item.digest.slice(0, 12)}…
																		</code>
																		<small className="block">
																			{item.sizeBytes.toLocaleString()} bytes
																		</small>
																		<details>
																			<summary>Source provenance</summary>
																			<pre>
																				{JSON.stringify(
																					{
																						provenance: item.provenance,
																						warnings: item.warnings,
																					},
																					null,
																					2,
																				)}
																			</pre>
																		</details>
																	</td>
																	<td>
																		<input
																			aria-label={`Baseline ${item.sourceName} ${shortId(item.id)}`}
																			type="radio"
																			name="baseline"
																			checked={baselineId === item.id}
																			disabled={busy}
																			onChange={() => {
																				setEvidence(null);
																				setBaselineId(item.id);
																			}}
																		/>
																	</td>
																	<td>
																		<input
																			aria-label={`Candidate ${item.sourceName} ${shortId(item.id)}`}
																			type="radio"
																			name="candidate"
																			checked={candidateId === item.id}
																			disabled={busy}
																			onChange={() => {
																				setEvidence(null);
																				setCandidateId(item.id);
																			}}
																		/>
																	</td>
																	<td>
																		<a
																			href={`/api/pdm/revisions/${item.id}/download`}
																		>
																			Download model
																		</a>
																	</td>
																</tr>
															))}
														</tbody>
													</table>
												</div>
												{state.revisions.length === 0 && (
													<p>
														No revisions yet. An Editor or Owner can add the
														first model.
													</p>
												)}
											</section>
											<ToolWorkspace
												key={`${workspaceId}:${projectId}:${workspace?.role}:${project?.archivedAt ?? "active"}:${toolEpoch}`}
												state={state}
												editable={editable}
												onRefresh={() => refresh()}
												onFailure={(message) => {
													setError(message);
													setToolEpoch((current) => current + 1);
												}}
											/>
											<details className="panel legacy-comparison">
												<summary>Legacy review comparison</summary>
												<h2>Compare exact revisions locally</h2>
												<p>
													The button deliberately downloads the selected
													authorized model bytes into this browser. Surface
													analysis runs in a worker here; nothing is analyzed on
													the server. Results are approximate and retain
													warnings and uncertainty.
												</p>
												<div className="comparison-controls">
													<label>
														Tolerance (mm)
														<input
															type="number"
															min="0.000001"
															step="any"
															value={tolerance}
															disabled={busy}
															onChange={(event) => {
																setEvidence(null);
																setTolerance(event.target.value);
															}}
														/>
													</label>
													<button
														type="button"
														className="primary"
														disabled={
															busy ||
															!baselineId ||
															!candidateId ||
															baselineId === candidateId
														}
														onClick={() => void action(compare)}
													>
														Download pair and compare locally
													</button>
													{busy && comparison.current && (
														<button
															type="button"
															onClick={() => {
																comparison.current?.abort();
																comparison.current = null;
																setStatus("Comparison cancelled.");
															}}
														>
															Cancel comparison
														</button>
													)}
												</div>
												{evidence && (
													<div className="comparison-result">
														<h3>Local comparison evidence</h3>
														<p>
															Baseline{" "}
															<code>
																{shortId(evidence.baseline.revisionId)}
															</code>{" "}
															→ Candidate{" "}
															<code>
																{shortId(evidence.candidate.revisionId)}
															</code>
														</p>
														<p>
															Outcome:{" "}
															<strong>{evidence.analysis.outcome.state}</strong>
														</p>
														{evidence.limitations.map((text) => (
															<p key={text}>{text}</p>
														))}
														{evidence.analysis.warnings.map((warning) => (
															<p
																key={`${warning.code}-${warning.message}`}
																className="warning"
															>
																{warning.code}: {warning.message}
															</p>
														))}
														{evidence.analysis.outcome.state === "complete" ? (
															<>
																<p>
																	{
																		evidence.analysis.outcome.orderedRegionIds
																			.length
																	}{" "}
																	reported changed regions.
																</p>
																<ul>
																	{evidence.analysis.outcome.metrics.map(
																		(metric) => (
																			<li key={metric.id}>
																				<strong>{metric.id}</strong>:{" "}
																				{metric.value} {metric.unit}
																			</li>
																		),
																	)}
																</ul>
																<ol>
																	{evidence.analysis.outcome.regions.map(
																		(region) => (
																			<li key={region.id}>
																				{region.category} · anchor{" "}
																				{region.anchor.join(", ")} mm ·{" "}
																				{region.geometry?.triangleIndices
																					.length ?? 0}{" "}
																				triangles
																			</li>
																		),
																	)}
																</ol>
															</>
														) : (
															<p>
																{evidence.analysis.outcome.reasons.join(" ")}
															</p>
														)}
														<details>
															<summary>
																Full versioned analysis and warnings
															</summary>
															<pre>{JSON.stringify(evidence, null, 2)}</pre>
														</details>
														<div className="actions">
															<button
																type="button"
																onClick={() => downloadEvidence(evidence)}
															>
																Download review JSON
															</button>
															{editable && (
																<button
																	type="button"
																	className="primary"
																	disabled={busy}
																	onClick={() =>
																		void action(async () => {
																			await api(
																				`reviews?projectId=${projectId}`,
																				evidence,
																			);
																			await refresh();
																			setStatus(
																				"Review evidence attached immutably to this exact revision pair.",
																			);
																		})
																	}
																>
																	Attach review evidence
																</button>
															)}
														</div>
														<p className="muted">
															Attachment uploads the evidence and provenance,
															not the model geometry. It is attributed to your
															account; the server validates source bindings but
															does not certify the browser analysis.
														</p>
													</div>
												)}
											</details>
											<section className="panel">
												<h2>Review history</h2>
												<p>
													Corrections append a new review or comment; earlier
													evidence stays unchanged (up to 100 reviews and 500
													comments).
												</p>
												{state.reviews.map((review) => (
													<article key={review.id} className="review-card">
														<h3>Review {shortId(review.id)}</h3>
														<p>
															{shortId(review.baselineId)} →{" "}
															{shortId(review.candidateId)} ·{" "}
															{date(review.createdAt)} · author{" "}
															{shortId(review.createdBy)}
														</p>
														<p>
															SHA-256 <code>{review.digest}</code>
														</p>
														<a href={`/api/pdm/reviews/${review.id}/download`}>
															Download attached evidence
														</a>
														<ul>
															{state.comments
																.filter(
																	(comment) => comment.reviewId === review.id,
																)
																.map((comment) => (
																	<li key={comment.id}>
																		<p>{comment.text}</p>
																		<small>
																			{date(comment.createdAt)} ·{" "}
																			{shortId(comment.createdBy)}
																		</small>
																	</li>
																))}
														</ul>
														{editable && (
															<form
																onSubmit={(event) => {
																	event.preventDefault();
																	void action(async () => {
																		await api("comments", {
																			reviewId: review.id,
																			text: commentText[review.id] ?? "",
																		});
																		setCommentText((current) => ({
																			...current,
																			[review.id]: "",
																		}));
																		await refresh();
																	});
																}}
															>
																<label>
																	Append comment to review {shortId(review.id)}
																	<textarea
																		value={commentText[review.id] ?? ""}
																		maxLength={8000}
																		required
																		onChange={(event) =>
																			setCommentText((current) => ({
																				...current,
																				[review.id]: event.target.value,
																			}))
																		}
																	/>
																</label>
																<button type="submit" disabled={busy}>
																	Append comment
																</button>
															</form>
														)}
													</article>
												))}
												{state.reviews.length === 0 && (
													<p>No review evidence attached yet.</p>
												)}
											</section>
										</>
									) : (
										<section className="panel">
											<h2>Select a project</h2>
											<p>
												Create or select a project to review its retained models
												and evidence.
											</p>
										</section>
									)}
								</div>
							</div>
						)}
						{workspace && (
							<details className="panel">
								<summary>
									<IconHistory size={17} aria-hidden="true" /> Workspace audit
									history (latest 100)
								</summary>
								<ul>
									{state.audit.map((event) => (
										<li key={event.id}>
											{date(event.createdAt)} · {event.action} · actor{" "}
											{shortId(event.actorId)}
										</li>
									))}
								</ul>
							</details>
						)}
					</>
				)}
			</main>
			<footer>
				VoxelSpy PDM · Local private review installation. Model uploads are
				explicit; the standalone browser toolkit remains independent.
			</footer>
		</div>
	);
}
