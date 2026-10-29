import {
	type ReviewEvidence,
	type RevisionView,
	reviewEvidenceSchema,
} from "./contracts";
export async function compareRevisions(
	baseline: RevisionView,
	candidate: RevisionView,
	tolerance: number,
	signal: AbortSignal,
	progress: (message: string) => void,
): Promise<ReviewEvidence> {
	if (typeof Worker === "undefined")
		throw new Error("This browser does not support local worker analysis.");
	if (!Number.isFinite(tolerance) || tolerance <= 0)
		throw new Error("Choose a positive tolerance in millimetres.");
	progress(
		"Downloading only the selected authorized revisions into this browser…",
	);
	const load = async (revision: RevisionView) => {
		const response = await fetch(`/api/pdm/revisions/${revision.id}/download`, {
			signal,
			cache: "no-store",
		});
		if (!response.ok)
			throw new Error(
				"The selected revision is no longer available to your current account.",
			);
		const bytes = new Uint8Array(await response.arrayBuffer());
		if (bytes.byteLength !== revision.sizeBytes)
			throw new Error("Revision size does not match its immutable record.");
		return {
			revisionId: revision.id,
			digest: revision.digest,
			sourceName: revision.sourceName,
			bytes,
			provenance: revision.provenance,
		};
	};
	const [first, second] = await Promise.all([load(baseline), load(candidate)]);
	if (signal.aborted)
		throw new DOMException("Comparison cancelled", "AbortError");
	return new Promise((resolve, reject) => {
		const worker = new Worker(new URL("./compare.worker.ts", import.meta.url), {
			type: "module",
		});
		const finish = () => {
			worker.terminate();
			signal.removeEventListener("abort", cancelled);
			clearTimeout(timer);
		};
		const cancelled = () => {
			finish();
			reject(new DOMException("Comparison cancelled", "AbortError"));
		};
		const timer = window.setTimeout(() => {
			finish();
			reject(
				new Error(
					"Local comparison exceeded its time allowance. Try smaller revisions.",
				),
			);
		}, 120000);
		signal.addEventListener("abort", cancelled, { once: true });
		worker.onerror = () => {
			finish();
			reject(new Error("The browser comparison worker failed safely."));
		};
		worker.onmessage = (
			event: MessageEvent<{
				status: string;
				message?: string;
				evidence?: unknown;
			}>,
		) => {
			if (event.data.status === "progress") {
				progress(event.data.message ?? "Working locally…");
				return;
			}
			finish();
			if (event.data.status === "ready") {
				const result = reviewEvidenceSchema.safeParse(event.data.evidence);
				if (result.success) resolve(result.data);
				else
					reject(
						new Error("The local worker returned invalid review evidence."),
					);
			} else
				reject(new Error(event.data.message ?? "Local comparison failed."));
		};
		worker.postMessage({ baseline: first, candidate: second, tolerance }, [
			first.bytes.buffer,
			second.bytes.buffer,
		]);
	});
}
