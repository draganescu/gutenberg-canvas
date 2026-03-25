/**
 * Block Fixer Utility
 *
 * Uses @wordpress/blocks to parse, validate, and fix block HTML.
 * Fixes validation issues caused by AI-generated templates
 * that have style attribute mismatches.
 *
 * Key insight: createBlock() regenerates HTML exactly as WordPress's
 * save() function produces, so we parse → recreate → serialize to
 * get clean, validated HTML.
 */

import { fixNestedParagraphs } from './paragraph-fixer';

let initialized = false;
let parse: (html: string) => WPBlock[];
let serialize: (blocks: WPBlock[]) => string;
let createBlock: (name: string, attributes: Record<string, unknown>, innerBlocks?: WPBlock[]) => WPBlock;

interface BlockFixerResult {
    html: string;
    fixed: boolean;
    issues: { blockName: string; issues: string[] }[];
}

interface WPBlock {
    name: string | null;
    isValid: boolean;
    validationIssues?: { message?: string }[];
    attributes: Record<string, unknown>;
    innerBlocks: WPBlock[];
}

/**
 * Initialize the WordPress block registry with core blocks.
 * Uses dynamic import to avoid Vite config bundling issues.
 */
async function initializeBlockRegistry(): Promise<void> {
    if (initialized) return;

    try {
        const blocks = await import('@wordpress/blocks');
        const blockLibrary = await import('@wordpress/block-library');

        parse = blocks.parse;
        serialize = blocks.serialize;
        createBlock = blocks.createBlock;

        blockLibrary.registerCoreBlocks();
        initialized = true;
        console.error('[BlockFixer] Block registry initialized with core blocks');
    } catch (error) {
        console.error('[BlockFixer] Failed to initialize block registry:', error);
        initialized = true;
    }
}

/**
 * Recursively fix a block and its inner blocks.
 * Invalid blocks are recreated using createBlock() to regenerate clean HTML.
 */
function fixBlockRecursively(block: WPBlock): { block: WPBlock; wasFixed: boolean } {
    const fixedInnerBlocks: WPBlock[] = [];

    if (block.innerBlocks && block.innerBlocks.length > 0) {
        for (const innerBlock of block.innerBlocks) {
            const result = fixBlockRecursively(innerBlock);
            fixedInnerBlocks.push(result.block);
        }
    }

    if (!block.name) {
        return { block, wasFixed: false };
    }

    const fixedBlock = createBlock(
        block.name,
        block.attributes,
        fixedInnerBlocks.length > 0 ? fixedInnerBlocks : undefined
    );

    return { block: fixedBlock, wasFixed: true };
}

/**
 * Fix block validation issues in template HTML.
 * Invalid blocks are recreated using createBlock() to regenerate clean markup.
 */
export async function fixBlocksInTemplate(htmlContent: string): Promise<BlockFixerResult> {
    await initializeBlockRegistry();

    if (!parse || !serialize || !createBlock) {
        console.error('[BlockFixer] Block registry not available, returning original content');
        return { html: htmlContent, fixed: false, issues: [] };
    }

    try {
        // Apply manual fixes before WordPress block parsing
        const preFixedContent = fixNestedParagraphs(htmlContent);

        // Parse the HTML into blocks
        const parsedBlocks: WPBlock[] = parse(preFixedContent);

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

        // Re-serialize ALL blocks via createBlock() to normalize HTML
        const fixedBlocks = parsedBlocks.map(
            (block) => fixBlockRecursively(block).block
        );
        let fixedHtml = serialize(fixedBlocks);

        // Run paragraph fixer AFTER serialize (serialize can introduce nested <p>)
        fixedHtml = fixNestedParagraphs(fixedHtml);

        const wasChanged = fixedHtml !== preFixedContent;

        if (issues.length > 0) {
            console.error(`[BlockFixer] Found ${issues.length} invalid block(s)`);
            for (const issue of issues) {
                console.error(`  - ${issue.blockName}: ${issue.issues.join(', ')}`);
            }
        }

        if (wasChanged) {
            console.error(
                `[BlockFixer] HTML normalized (re-serialized ${parsedBlocks.length} block(s))`
            );
        }

        return { html: fixedHtml, fixed: wasChanged, issues };
    } catch (error) {
        console.error('[BlockFixer] Error fixing blocks:', error);
        return { html: htmlContent, fixed: false, issues: [] };
    }
}
