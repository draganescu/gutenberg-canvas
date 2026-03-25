/**
 * Client-side Block Fixer
 *
 * Uses the already-initialized @wordpress/blocks registry in the browser
 * to parse, validate, and fix AI-generated block HTML.
 *
 * createBlock() regenerates HTML exactly as WordPress's save() produces,
 * so we parse → recreate → serialize to get clean, validated HTML.
 */

import { parse, serialize, createBlock } from '@wordpress/blocks';
import { fixNestedParagraphs } from './paragraph-fixer';

interface WPBlock {
    name: string | null;
    isValid: boolean;
    validationIssues?: { message?: string }[];
    attributes: Record<string, unknown>;
    innerBlocks: WPBlock[];
}

export interface BlockFixerResult {
    html: string;
    fixed: boolean;
    issues: { blockName: string; issues: string[] }[];
}

/**
 * Recursively fix a block and its inner blocks.
 */
function fixBlockRecursively(block: WPBlock): WPBlock {
    const fixedInnerBlocks: WPBlock[] = [];

    if (block.innerBlocks && block.innerBlocks.length > 0) {
        for (const innerBlock of block.innerBlocks) {
            fixedInnerBlocks.push(fixBlockRecursively(innerBlock));
        }
    }

    if (!block.name) {
        return block;
    }

    return createBlock(
        block.name,
        block.attributes,
        fixedInnerBlocks.length > 0 ? fixedInnerBlocks : undefined
    ) as unknown as WPBlock;
}

/**
 * Fix block validation issues in block HTML content.
 * Returns fixed HTML and a report of what was found/fixed.
 */
export function fixBlockContent(htmlContent: string): BlockFixerResult {
    try {
        // Pre-fix nested paragraphs
        const preFixedContent = fixNestedParagraphs(htmlContent);

        // Parse into blocks
        const parsedBlocks = parse(preFixedContent) as unknown as WPBlock[];

        // Collect validation issues
        const issues: { blockName: string; issues: string[] }[] = [];

        const collectIssues = (blockList: WPBlock[]) => {
            for (const block of blockList) {
                if (!block.isValid) {
                    const blockIssues = block.validationIssues || [];
                    if (blockIssues.length > 0) {
                        issues.push({
                            blockName: block.name || 'unknown',
                            issues: blockIssues.map((i) => i.message || String(i)),
                        });
                    } else {
                        issues.push({
                            blockName: block.name || 'unknown',
                            issues: ['Block marked as invalid'],
                        });
                    }
                }
                if (block.innerBlocks && block.innerBlocks.length > 0) {
                    collectIssues(block.innerBlocks);
                }
            }
        };

        collectIssues(parsedBlocks);

        // Recreate all blocks via createBlock() to normalize HTML
        const fixedBlocks = parsedBlocks.map((block) => fixBlockRecursively(block));
        let fixedHtml = serialize(fixedBlocks as Parameters<typeof serialize>[0]);

        // Post-fix nested paragraphs (serialize can introduce them)
        fixedHtml = fixNestedParagraphs(fixedHtml);

        const wasChanged = fixedHtml !== preFixedContent;

        if (issues.length > 0) {
            console.log(`[BlockFixer] Found ${issues.length} invalid block(s):`);
            for (const issue of issues) {
                console.log(`  - ${issue.blockName}: ${issue.issues.join(', ')}`);
            }
        }

        if (wasChanged) {
            console.log(
                `[BlockFixer] HTML normalized (re-serialized ${parsedBlocks.length} block(s))`
            );
        }

        return { html: fixedHtml, fixed: wasChanged, issues };
    } catch (error) {
        console.error('[BlockFixer] Error fixing blocks:', error);
        return { html: htmlContent, fixed: false, issues: [] };
    }
}
