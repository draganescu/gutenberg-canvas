import { useMemo } from 'react';
import {
    BlockEditorProvider,
    BlockList,
} from '@wordpress/block-editor';
import { parse } from '@wordpress/blocks';
import { useCanvasStore } from '../store/canvas-store';
import { resolveTemplateParts } from '../utils/resolve-template-parts';
import {
    generateThemeCss,
    themeJsonToEditorSettings,
} from '../utils/theme-styles';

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
    const themeJson = useCanvasStore((s) => s.themeJson);

    const blocks = useMemo(() => {
        try {
            const resolved =
                type === 'template'
                    ? resolveTemplateParts(content, artboards)
                    : content;
            return parse(resolved);
        } catch {
            return [];
        }
    }, [content, type, artboards]);

    const editorSettings = useMemo(
        () => themeJsonToEditorSettings(themeJson),
        [themeJson]
    );

    const themeCss = useMemo(() => generateThemeCss(themeJson), [themeJson]);

    return (
        <BlockEditorProvider
            value={blocks}
            onChange={() => {}}
            onInput={() => {}}
            settings={editorSettings}
        >
            <style>{themeCss}</style>
            <div className="block-renderer-content">
                <BlockList />
            </div>
        </BlockEditorProvider>
    );
}
