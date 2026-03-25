import { useMemo } from 'react';
import {
    BlockEditorProvider,
    BlockList,
} from '@wordpress/block-editor';
import { parse } from '@wordpress/blocks';
import { useCanvasStore } from '../store/canvas-store';
import { resolveTemplateParts } from '../utils/resolve-template-parts';

import '@wordpress/components/build-style/style.css';
import '@wordpress/block-editor/build-style/style.css';
import '@wordpress/block-editor/build-style/content.css';
import '@wordpress/block-library/build-style/style.css';
import '@wordpress/block-library/build-style/editor.css';
import '@wordpress/block-library/build-style/theme.css';

interface BlockRendererProps {
    content: string;
    type: 'template' | 'template-part' | 'pattern';
}

export function BlockRenderer({ content, type }: BlockRendererProps) {
    const artboards = useCanvasStore((s) => s.artboards);

    const blocks = useMemo(() => {
        try {
            // Only resolve template parts for templates (not for parts themselves,
            // to avoid circular references)
            const resolved =
                type === 'template'
                    ? resolveTemplateParts(content, artboards)
                    : content;
            return parse(resolved);
        } catch {
            return [];
        }
    }, [content, type, artboards]);

    return (
        <BlockEditorProvider
            value={blocks}
            onChange={() => {}}
            onInput={() => {}}
            settings={{
                isPreviewMode: true,
                __experimentalBlockPatterns: [],
            } as Record<string, unknown>}
        >
            <div className="block-renderer-content">
                <BlockList />
            </div>
        </BlockEditorProvider>
    );
}
