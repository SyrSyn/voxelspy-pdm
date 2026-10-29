export interface XmlSafetyLimits {
    readonly maxDepth: number;
    readonly maxNodes: number;
    readonly maxAttributesPerElement: number;
    readonly maxAttributeValueLength: number;
}
export interface XmlElement {
    /** Local name with any namespace prefix stripped (e.g. `"model"` for `<m:model>`). */
    readonly tag: string;
    /** The prefix, if any (e.g. `"m"` for `<m:model>`), or `undefined` for an unprefixed name. */
    readonly prefix: string | undefined;
    /** Attribute values keyed by their raw (possibly prefixed) name, already entity-decoded. */
    readonly attributes: ReadonlyMap<string, string>;
    readonly children: readonly XmlElement[];
}
/** Parses a complete XML document and returns its single root element. */
export declare function parseXmlDocument(text: string, limits: XmlSafetyLimits): XmlElement;
//# sourceMappingURL=xml.d.ts.map