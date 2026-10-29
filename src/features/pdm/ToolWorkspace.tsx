import {
	HOSTED_LIMITS,
	type HostedArtifact,
	type HostedTool,
} from "@voxelspy/contracts/hosted";
import { useCallback, useEffect, useRef, useState } from "react";
import { canonicalJson, type RevisionView, type StateView } from "./contracts";
import {
	type ActiveTool,
	acceptedArtifact,
	copiedLoad,
	digestBytes,
	downloadLocal,
	fetchVerifiedBytes,
	loadRevision,
	readyMessage,
	TOOL_OPTIONS,
	trustedMessage,
} from "./host-client";

interface Props {
	state: StateView;
	editable: boolean;
	onRefresh: () => Promise<unknown>;
	onFailure: (message: string) => void;
}

type SavedArtifact = StateView["artifacts"][number];

async function checkedJson<T>(response: Response): Promise<T> {
	const result = (await response.json()) as T & { message?: string };
	if (!response.ok)
		throw new Error(result.message ?? "Current project access was refused.");
	return result;
}

export function ToolWorkspace({
	state,
	editable,
	onRefresh,
	onFailure,
}: Props) {
	const [tool, setTool] = useState<HostedTool>("compare");
	const [firstId, setFirstId] = useState("");
	const [secondId, setSecondId] = useState("");
	const [active, setActive] = useState<ActiveTool | null>(null);
	const [stage, setStage] = useState<HostedArtifact | null>(null);
	const [savedStage, setSavedStage] = useState("");
	const [pending, setPending] = useState(false);
	const [message, setMessage] = useState(
		"Select a tool and exact source revisions. Model bytes load only when you open the tool.",
	);
	const [comments, setComments] = useState<Record<string, string>>({});
	const frame = useRef<HTMLIFrameElement>(null);
	const generation = useRef(0);
	const operation = useRef<AbortController | null>(null);
	const activeRef = useRef<ActiveTool | null>(null);
	const sent = useRef(false);
	const saveKey = useRef("");
	const toolDefinition = TOOL_OPTIONS.find((item) => item.id === tool);
	const twoSources = toolDefinition?.sources === 2;
	const projectId = state.selectedProject?.id;
	const artifacts = state.artifacts ?? [];
	const artifactComments = state.artifactComments ?? [];

	const clear = useCallback(() => {
		generation.current++;
		operation.current?.abort();
		operation.current = null;
		activeRef.current = null;
		sent.current = false;
		saveKey.current = "";
		setActive(null);
		setStage(null);
		setSavedStage("");
		setPending(false);
	}, []);

	useEffect(() => {
		return () => {
			generation.current++;
			operation.current?.abort();
			activeRef.current = null;
		};
	}, []);

	useEffect(() => {
		if (!active) return;
		const current = active;
		const receive = (event: MessageEvent<unknown>) => {
			if (
				!trustedMessage(
					event,
					frame.current?.contentWindow ?? null,
					window.location.origin,
				) ||
				activeRef.current !== current
			)
				return;
			if (readyMessage(event.data)) {
				if (sent.current) return;
				try {
					const payload = copiedLoad(current);
					const transfers = payload.sources.map((source) => source.bytes);
					if (payload.session) transfers.push(payload.session);
					frame.current?.contentWindow?.postMessage(
						payload,
						window.location.origin,
						transfers,
					);
					sent.current = true;
				} catch {
					clear();
					onFailure("The exact source bindings could not be loaded safely.");
					return;
				}
				setMessage(
					"Exact sources loaded into the local tool. Its downloads stay local; save a staged artifact explicitly to retain it in this project.",
				);
				return;
			}
			if (!sent.current) return;
			const artifact = acceptedArtifact(event.data, current);
			if (!artifact) return;
			// Own the staged bytes independently of any subsequent message object.
			setStage({ ...artifact, bytes: artifact.bytes.slice(0) });
			saveKey.current = crypto.randomUUID();
			setSavedStage("");
			setMessage(
				"Artifact staged locally. Review its name and source bindings, then choose Save artifact to project.",
			);
		};
		window.addEventListener("message", receive);
		return () => window.removeEventListener("message", receive);
	}, [active, clear, onFailure]);

	async function run(action: (signal: AbortSignal) => Promise<void>) {
		const current = generation.current;
		const controller = new AbortController();
		operation.current?.abort();
		operation.current = controller;
		setPending(true);
		try {
			await action(controller.signal);
		} catch (reason) {
			if (controller.signal.aborted || current !== generation.current) return;
			clear();
			const text =
				reason instanceof Error ? reason.message : "Tool access failed safely.";
			setMessage(text);
			onFailure(text);
		} finally {
			if (current === generation.current) setPending(false);
		}
	}

	async function sourceRevision(id: string, signal: AbortSignal) {
		const revision = await checkedJson<RevisionView>(
			await fetch(`/api/pdm/revisions/${encodeURIComponent(id)}`, {
				cache: "no-store",
				signal,
			}),
		);
		if (revision.id !== id)
			throw new Error("The authorized revision identity changed.");
		return revision;
	}

	async function openTool(
		selectedTool: HostedTool,
		ids: string[],
		sessionArtifact?: SavedArtifact,
	) {
		clear();
		const current = generation.current;
		setTool(selectedTool);
		setFirstId(ids[0] ?? "");
		setSecondId(ids[1] ?? "");
		setMessage("Authorizing and checking the exact source downloads…");
		await run(async (signal) => {
			const revisions = await Promise.all(
				ids.map((id) => sourceRevision(id, signal)),
			);
			const sources = await Promise.all(
				revisions.map((revision) => loadRevision(revision, signal)),
			);
			const session = sessionArtifact
				? await fetchVerifiedBytes(
						`/api/pdm/artifacts/${sessionArtifact.id}/download`,
						sessionArtifact,
						HOSTED_LIMITS.sessionBytes,
						signal,
					)
				: undefined;
			signal.throwIfAborted();
			if (current !== generation.current) return;
			const next: ActiveTool = {
				requestId: crypto.randomUUID(),
				tool: selectedTool,
				sources,
				...(session ? { session } : {}),
			};
			activeRef.current = next;
			setActive(next);
			setMessage("Opening the local tool workspace…");
		});
	}

	async function saveArtifact() {
		if (!stage || !active || !projectId || !editable) return;
		const artifact = stage;
		const requestKey = saveKey.current;
		const current = generation.current;
		await run(async (signal) => {
			const digest = await digestBytes(artifact.bytes);
			signal.throwIfAborted();
			const saved = await checkedJson<{ digest: string }>(
				await fetch(`/api/pdm/artifacts?projectId=${projectId}`, {
					method: "POST",
					signal,
					headers: {
						"content-type": "application/octet-stream",
						"x-request-key": requestKey,
						"x-expected-digest": digest,
						"x-artifact-name": encodeURIComponent(artifact.name),
						"x-artifact-kind": artifact.kind,
						"x-artifact-tool": artifact.tool,
						"x-revision-ids": JSON.stringify(artifact.revisionIds),
						...(artifact.metadata
							? {
									"x-artifact-metadata": encodeURIComponent(
										canonicalJson(artifact.metadata),
									),
								}
							: {}),
					},
					body: artifact.bytes.slice(0),
				}),
			);
			if (saved.digest !== digest)
				throw new Error(
					"The stored artifact digest differs from its local bytes.",
				);
			if (current !== generation.current) return;
			await onRefresh();
			if (current !== generation.current) return;
			setSavedStage(artifact.artifactId);
			setMessage("Artifact saved immutably with its exact source revisions.");
		});
	}

	async function downloadSaved(artifact: SavedArtifact) {
		await run(async (signal) => {
			const bytes = await fetchVerifiedBytes(
				`/api/pdm/artifacts/${artifact.id}/download`,
				artifact,
				artifact.kind === "comparison-session"
					? HOSTED_LIMITS.sessionBytes
					: artifact.kind === "evidence-json"
						? HOSTED_LIMITS.evidenceBytes
						: artifact.kind === "report-html"
							? HOSTED_LIMITS.reportBytes
							: HOSTED_LIMITS.convertedBytes,
				signal,
			);
			downloadLocal({ ...artifact, bytes, mime: "application/octet-stream" });
			setMessage("Authorized attachment downloaded and its digest verified.");
		});
	}

	return (
		<section
			className="panel tool-workspace"
			aria-labelledby="tool-workspace-title"
		>
			<h2 id="tool-workspace-title">Project tools</h2>
			<p>
				Use the same local VoxelSpy tools with exact project revisions. Opening
				a tool deliberately downloads its authorized sources into this browser.
				Nothing is saved until you choose Save artifact to project.
			</p>
			<div className="tool-selectors">
				<label>
					Tool
					<select
						value={tool}
						onChange={(event) => {
							clear();
							setTool(event.target.value as HostedTool);
						}}
					>
						{TOOL_OPTIONS.map((item) => (
							<option key={item.id} value={item.id}>
								{item.label}
							</option>
						))}
					</select>
				</label>
				<label>
					{twoSources ? "First tool source revision" : "Tool source revision"}
					<select
						value={firstId}
						onChange={(event) => {
							clear();
							setFirstId(event.target.value);
						}}
					>
						<option value="">Select an exact revision</option>
						{state.revisions.map((revision) => (
							<option key={revision.id} value={revision.id}>
								{revision.sourceName} · {revision.id.slice(0, 8)}
							</option>
						))}
					</select>
				</label>
				{twoSources && (
					<label>
						Second tool source revision
						<select
							value={secondId}
							onChange={(event) => {
								clear();
								setSecondId(event.target.value);
							}}
						>
							<option value="">Select another exact revision</option>
							{state.revisions.map((revision) => (
								<option key={revision.id} value={revision.id}>
									{revision.sourceName} · {revision.id.slice(0, 8)}
								</option>
							))}
						</select>
					</label>
				)}
			</div>
			<div className="actions">
				<button
					type="button"
					className="primary"
					disabled={
						pending ||
						!firstId ||
						(twoSources && (!secondId || firstId === secondId))
					}
					onClick={() =>
						void openTool(tool, twoSources ? [firstId, secondId] : [firstId])
					}
				>
					Open tool with selected revisions
				</button>
				{(active || pending || stage) && (
					<button
						type="button"
						onClick={() => {
							clear();
							setMessage("Tool closed and local artifact staging cleared.");
						}}
					>
						Close tool and clear staging
					</button>
				)}
			</div>
			<p aria-live="polite" className="tool-status">
				{message}
			</p>
			{active && (
				<>
					<section
						className="tool-bindings"
						aria-label="Exact tool source bindings"
					>
						{active.sources.map((source, index) => (
							<p key={source.revisionId}>
								<strong>
									{index === 0 ? "First source" : "Second source"}:{" "}
									{source.name}
								</strong>
								<br />
								Revision <code>{source.revisionId}</code>
								<br />
								SHA-256 <code>{source.digest}</code>
								<br />
								<span className="muted">
									{source.provenance.sourceUnit} ·{" "}
									{source.provenance.sourceAxis} · original source
									interpretation retained
								</span>
							</p>
						))}
					</section>
					<iframe
						key={active.requestId}
						ref={frame}
						title={`${TOOL_OPTIONS.find((item) => item.id === active.tool)?.label ?? "VoxelSpy"} project tool`}
						className="tool-frame"
						src={`/workbench/embed.html?tool=${active.tool}`}
						referrerPolicy="same-origin"
					/>
				</>
			)}
			{stage && (
				<article className="staged-artifact" aria-label="Staged local artifact">
					<h3>Staged artifact: {stage.name}</h3>
					<p>
						{stage.kind} · {stage.bytes.byteLength.toLocaleString()} bytes ·{" "}
						{stage.tool}
					</p>
					<p>
						Exact revisions:{" "}
						{stage.revisionIds.map((id) => (
							<code key={id}>{id} </code>
						))}
					</p>
					{stage.metadata && (
						<pre>{JSON.stringify(stage.metadata, null, 2)}</pre>
					)}
					<p className="warning">
						Client-submitted tool output. Saving verifies source bindings and
						stored bytes; the service does not certify analysis or manufacturing
						suitability. Converted models are attachments and do not create
						revisions automatically.
					</p>
					<div className="actions">
						<button
							type="button"
							onClick={() =>
								downloadLocal({ ...stage, mime: "application/octet-stream" })
							}
						>
							Download staged artifact
						</button>
						<button
							type="button"
							className="primary"
							disabled={!editable || pending || savedStage === stage.artifactId}
							onClick={() => void saveArtifact()}
						>
							{savedStage === stage.artifactId
								? "Artifact saved"
								: "Save artifact to project"}
						</button>
					</div>
					{!editable && (
						<p className="muted">
							Saving artifacts and comments requires current Editor or Owner
							access to an active project. Local tools and permitted downloads
							remain available.
						</p>
					)}
				</article>
			)}
			<h3>Saved tool artifacts</h3>
			<p className="muted">
				Immutable attachments and append-only comments. HTML reports download as
				files and are never rendered in this workspace.
			</p>
			{!artifacts.length && (
				<p>No tool artifacts have been saved to this project.</p>
			)}
			{artifacts.map((artifact) => (
				<article key={artifact.id} className="review-card">
					<h3>{artifact.name}</h3>
					<p>
						{artifact.tool} · {artifact.kind} ·{" "}
						{artifact.sizeBytes.toLocaleString()} bytes ·{" "}
						{new Date(artifact.createdAt).toLocaleString()}
					</p>
					<p>
						Revisions:{" "}
						{artifact.revisionIds.map((id) => (
							<code key={id}>{id} </code>
						))}
					</p>
					<p>
						SHA-256 <code>{artifact.digest}</code>
					</p>
					<p className="muted">
						Source bindings verified; computation remains client submitted and
						unverified.
					</p>
					<div className="actions">
						<button
							type="button"
							disabled={pending}
							onClick={() => void downloadSaved(artifact)}
						>
							Download saved artifact {artifact.id.slice(0, 8)}
						</button>
						{artifact.kind === "comparison-session" && (
							<button
								type="button"
								disabled={pending}
								onClick={() =>
									void openTool("compare", artifact.revisionIds, artifact)
								}
							>
								Reopen comparison session {artifact.id.slice(0, 8)}
							</button>
						)}
					</div>
					{artifactComments
						.filter((comment) => comment.artifactId === artifact.id)
						.map((comment) => (
							<p key={comment.id}>
								<strong>{comment.createdBy.slice(0, 8)}</strong> ·{" "}
								{new Date(comment.createdAt).toLocaleString()}
								<br />
								{comment.text}
							</p>
						))}
					{editable && (
						<form
							onSubmit={(event) => {
								event.preventDefault();
								void run(async (signal) => {
									await checkedJson(
										await fetch("/api/pdm/artifact-comments", {
											method: "POST",
											signal,
											headers: { "content-type": "application/json" },
											body: JSON.stringify({
												artifactId: artifact.id,
												text: comments[artifact.id] ?? "",
											}),
										}),
									);
									await onRefresh();
									setComments((current) => ({ ...current, [artifact.id]: "" }));
									setMessage(
										"Comment appended to the immutable artifact history.",
									);
								});
							}}
						>
							<label>
								Comment on artifact {artifact.id.slice(0, 8)}
								<textarea
									value={comments[artifact.id] ?? ""}
									maxLength={8000}
									required
									onChange={(event) =>
										setComments((current) => ({
											...current,
											[artifact.id]: event.target.value,
										}))
									}
								/>
							</label>
							<button
								type="submit"
								disabled={pending || !(comments[artifact.id] ?? "").trim()}
							>
								Append artifact comment
							</button>
						</form>
					)}
				</article>
			))}
		</section>
	);
}
