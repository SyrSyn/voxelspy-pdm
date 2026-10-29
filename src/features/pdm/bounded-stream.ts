/** Read a byte stream without trusting declared size; cancels at the first excess chunk. */
export async function readBoundedStream(
	stream: ReadableStream<Uint8Array>,
	limit: number,
): Promise<Uint8Array<ArrayBuffer>> {
	if (!Number.isSafeInteger(limit) || limit < 0)
		throw new RangeError("Invalid stream limit.");
	const reader = stream.getReader();
	const chunks: Uint8Array[] = [];
	let total = 0;
	try {
		while (true) {
			const item = await reader.read();
			if (item.done) break;
			total += item.value.byteLength;
			if (total > limit) {
				await reader.cancel();
				throw new RangeError("Byte stream exceeds its allowance.");
			}
			chunks.push(item.value);
		}
	} finally {
		reader.releaseLock();
	}
	const bytes = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		bytes.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return bytes;
}
