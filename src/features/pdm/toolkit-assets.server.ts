import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { auth } from "#/lib/auth";

interface AssetManifest {
	schemaVersion: number;
	toolkitCommit: string;
	files: Record<string, { bytes: number; sha256: string }>;
}
const types: Record<string, string> = {
	html: "text/html; charset=utf-8",
	js: "text/javascript; charset=utf-8",
	mjs: "text/javascript; charset=utf-8",
	css: "text/css; charset=utf-8",
	wasm: "application/wasm",
	json: "application/json",
	map: "application/json",
	svg: "image/svg+xml",
	txt: "text/plain; charset=utf-8",
	gz: "application/gzip",
};
const documentPolicy =
	"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";
const kernelPolicy =
	"default-src 'none'; script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval'; connect-src 'self'; worker-src 'none'; object-src 'none'";

/** Authenticated, manifest-bound assets; the free site has no dependency on this route. */
export async function serveToolkitAsset(request: Request): Promise<Response> {
	const headers = new Headers({
		"cache-control": "private, no-store",
		vary: "Cookie",
		"x-content-type-options": "nosniff",
		"referrer-policy": "no-referrer",
		"permissions-policy": "camera=(), microphone=(), geolocation=(), usb=()",
	});
	if (!(await auth.api.getSession({ headers: request.headers })))
		return new Response("Sign in to open project tools.", {
			status: 401,
			headers,
		});
	const pathname = new URL(request.url).pathname;
	if (!pathname.startsWith("/workbench/"))
		return new Response("Not found.", { status: 404, headers });
	const file = pathname.slice("/workbench/".length);
	if (
		file.length > 240 ||
		!file ||
		!/^[a-zA-Z0-9._/-]+$/u.test(file) ||
		file
			.split("/")
			.some((segment) => !segment || segment === "." || segment === "..")
	)
		return new Response("Not found.", { status: 404, headers });
	try {
		const root = resolve(process.env.PDM_TOOLKIT_DIRECTORY ?? ".toolkit");
		const manifest = JSON.parse(
			await readFile(join(root, "manifest.json"), "utf8"),
		) as AssetManifest;
		const entry = Object.hasOwn(manifest.files, file)
			? manifest.files[file]
			: undefined;
		if (!entry) return new Response("Not found.", { status: 404, headers });
		if (
			manifest.schemaVersion !== 1 ||
			!/^[a-f0-9]{40}$/u.test(manifest.toolkitCommit) ||
			!Number.isSafeInteger(entry.bytes) ||
			entry.bytes < 1 ||
			entry.bytes > 192 * 1024 * 1024 ||
			!/^[a-f0-9]{64}$/u.test(entry.sha256)
		)
			throw new Error("Invalid asset receipt.");
		const bytes = await readFile(join(root, "workbench", file));
		if (
			bytes.byteLength !== entry.bytes ||
			createHash("sha256").update(bytes).digest("hex") !== entry.sha256
		)
			throw new Error("Asset integrity mismatch.");
		headers.set(
			"content-type",
			types[file.split(".").at(-1) ?? ""] ?? "application/octet-stream",
		);
		headers.set(
			"content-security-policy",
			file === "step/occt.worker.js" ? kernelPolicy : documentPolicy,
		);
		headers.set("x-voxelspy-toolkit-commit", manifest.toolkitCommit);
		return new Response(bytes, { headers });
	} catch {
		return new Response(
			"Project tools are unavailable. Ask the operator to verify the toolkit build.",
			{ status: 503, headers },
		);
	}
}
