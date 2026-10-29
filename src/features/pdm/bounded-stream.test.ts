import { expect, it } from "vitest";
import { readBoundedStream } from "./bounded-stream";

it("reads exact-length chunks and cancels without allocating a declared oversized body", async () => {
	const valid = new ReadableStream<Uint8Array>({
		start(controller) {
			controller.enqueue(new Uint8Array([1, 2]));
			controller.enqueue(new Uint8Array([3]));
			controller.close();
		},
	});
	expect(await readBoundedStream(valid, 3)).toEqual(new Uint8Array([1, 2, 3]));
	let cancelled = false;
	const excess = new ReadableStream<Uint8Array>({
		start(controller) {
			controller.enqueue(new Uint8Array([1, 2]));
			controller.enqueue(new Uint8Array([3, 4]));
		},
		cancel() {
			cancelled = true;
		},
	});
	await expect(readBoundedStream(excess, 3)).rejects.toThrow(/allowance/u);
	expect(cancelled).toBe(true);
});
it("propagates a cancelled or failed stream without a partial result", async () => {
	const broken = new ReadableStream<Uint8Array>({
		start(controller) {
			controller.enqueue(new Uint8Array([1]));
			controller.error(new Error("aborted"));
		},
	});
	await expect(readBoundedStream(broken, 3)).rejects.toThrow("aborted");
});
