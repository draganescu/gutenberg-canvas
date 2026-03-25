import type { Artboard } from '../types';

/**
 * Resolve template-part references in block content by inlining
 * the actual content from matching artboards on the canvas.
 *
 * Replaces self-closing <!-- wp:template-part {"slug":"header"} /-->
 * with the full block content from the artboard that has
 * type === 'template-part' and a matching slug.
 *
 * Unresolved template parts are left as-is (WordPress shows its
 * own "unavailable" placeholder).
 */
export function resolveTemplateParts(
    blockContent: string,
    artboards: Artboard[]
): string {
    // Match <!-- wp:template-part {"slug":"...",...} /-->
    const templatePartPattern =
        /<!-- wp:template-part\s+(\{[^}]*\})\s*\/-->/g;

    return blockContent.replace(templatePartPattern, (fullMatch, jsonStr) => {
        try {
            const attrs = JSON.parse(jsonStr);
            const slug = attrs.slug;
            if (!slug) return fullMatch;

            const part = artboards.find(
                (a) => a.type === 'template-part' && a.slug === slug
            );

            if (!part) return fullMatch;

            return part.blockContent;
        } catch {
            return fullMatch;
        }
    });
}
