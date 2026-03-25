import { useMemo } from 'react';
import {
    BlockEditorProvider,
    BlockList,
} from '@wordpress/block-editor';
import { parse } from '@wordpress/blocks';

import '@wordpress/components/build-style/style.css';
import '@wordpress/block-editor/build-style/style.css';
import '@wordpress/block-editor/build-style/content.css';
import '@wordpress/block-library/build-style/style.css';
import '@wordpress/block-library/build-style/editor.css';
import '@wordpress/block-library/build-style/theme.css';

interface BlockRendererProps {
    content: string;
}

export function BlockRenderer({ content }: BlockRendererProps) {
    const blocks = useMemo(() => {
        try {
            return parse(content);
        } catch {
            return [];
        }
    }, [content]);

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
