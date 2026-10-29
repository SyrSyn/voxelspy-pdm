export type SessionArchiveErrorCode = "INVALID_REQUEST" | "ARCHIVE_LIMIT" | "INVALID_ZIP" | "UNSUPPORTED_ZIP" | "INVALID_PATH" | "DUPLICATE_PATH" | "INVALID_JSON" | "UNSUPPORTED_VERSION" | "INVALID_MANIFEST" | "INVALID_REPORT" | "MANIFEST_MISMATCH" | "INTEGRITY_ERROR";
export declare class SessionArchiveError extends Error {
    readonly code: SessionArchiveErrorCode;
    readonly name = "SessionArchiveError";
    constructor(code: SessionArchiveErrorCode, message: string);
}
//# sourceMappingURL=error.d.ts.map