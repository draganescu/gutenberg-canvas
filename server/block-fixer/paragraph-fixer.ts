/**
 * Paragraph Fixer Utility
 *
 * Fixes nested <p> tags inside WordPress paragraph blocks.
 * This handles malformed HTML that AI models sometimes generate.
 */

function parseAttributes(attrString: string | undefined): Record<string, string> {
    const attrs: Record<string, string> = {};
    if (!attrString) return attrs;

    const doubleQuotePattern = /(\S+)="([^"]*)"/g;
    let match;
    while ((match = doubleQuotePattern.exec(attrString)) !== null) {
        attrs[match[1]] = match[2];
    }

    const singleQuotePattern = /(\S+)='([^']*)'/g;
    while ((match = singleQuotePattern.exec(attrString)) !== null) {
        if (!(match[1] in attrs)) {
            attrs[match[1]] = match[2];
        }
    }

    return attrs;
}

function mergeAttributes(
    outerAttrs: string | undefined,
    innerAttrs: string | undefined
): Record<string, string> {
    const outer = parseAttributes(outerAttrs);
    const inner = parseAttributes(innerAttrs);
    const merged = { ...outer };

    for (const [key, value] of Object.entries(inner)) {
        if (key === 'class') {
            const outerClasses = (outer.class || '').split(/\s+/).filter(Boolean);
            const innerClasses = value.split(/\s+/).filter(Boolean);
            const allClasses = [...new Set([...outerClasses, ...innerClasses])];
            merged.class = allClasses.join(' ');
        } else if (key === 'style') {
            const outerStyles = (outer.style || '').split(';').filter(Boolean);
            const innerStyles = value.split(';').filter(Boolean);
            const styleMap: Record<string, string> = {};
            for (const style of [...outerStyles, ...innerStyles]) {
                const colonIdx = style.indexOf(':');
                if (colonIdx > 0) {
                    const prop = style.substring(0, colonIdx).trim();
                    const val = style.substring(colonIdx + 1).trim();
                    styleMap[prop] = val;
                }
            }
            merged.style = Object.entries(styleMap)
                .map(([prop, val]) => `${prop}:${val}`)
                .join(';');
        } else if (!(key in outer)) {
            merged[key] = value;
        }
    }

    return merged;
}

function serializeAttributes(attrs: Record<string, string>): string {
    const parts: string[] = [];
    for (const [key, value] of Object.entries(attrs)) {
        parts.push(`${key}="${value}"`);
    }
    return parts.length > 0 ? ' ' + parts.join(' ') : '';
}

/**
 * Fix nested <p> tags ONLY inside WordPress paragraph blocks.
 * Merges attributes from both tags: classes are combined, styles are merged.
 */
export function fixNestedParagraphs(htmlContent: string): string {
    if (!htmlContent.includes('<!-- wp:paragraph')) {
        return htmlContent;
    }

    const wpParagraphBlockPattern =
        /(<!-- wp:paragraph[^>]*-->)([\s\S]*?)(<!-- \/wp:paragraph -->)/g;
    const nestedPPattern =
        /<p(\s[^>]*)?>(\s*)<p(\s[^>]*)?>([^]*?)<\/p>(\s*)<\/p>/gi;

    let result = htmlContent;
    let totalFixCount = 0;

    result = result.replace(
        wpParagraphBlockPattern,
        (_fullMatch, openComment, blockContent, closeComment) => {
            let fixedContent = blockContent;
            let prevContent: string;
            let blockFixCount = 0;

            do {
                prevContent = fixedContent;
                fixedContent = fixedContent.replace(
                    nestedPPattern,
                    (
                        _match: string,
                        outerAttrs: string,
                        _ws1: string,
                        innerAttrs: string,
                        innerContent: string,
                        _ws2: string
                    ) => {
                        blockFixCount++;
                        const mergedAttrs = mergeAttributes(outerAttrs, innerAttrs);
                        const attrString = serializeAttributes(mergedAttrs);
                        return `<p${attrString}>${innerContent}</p>`;
                    }
                );
            } while (fixedContent !== prevContent);

            totalFixCount += blockFixCount;
            return `${openComment}${fixedContent}${closeComment}`;
        }
    );

    if (totalFixCount > 0) {
        console.error(
            `[BlockFixer] Fixed ${totalFixCount} nested <p> tag(s) in paragraph blocks`
        );
    }

    return result;
}
