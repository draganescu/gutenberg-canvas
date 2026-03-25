import { useMemo } from 'react';
import type { ThemeJson } from '../types';
import { generateThemeJsonFile } from '../export/theme-json-generator';

interface ThemeJsonPreviewProps {
    themeJson: ThemeJson;
    themeName: string;
}

export function ThemeJsonPreview({ themeJson, themeName }: ThemeJsonPreviewProps) {
    const preview = useMemo(() => {
        const merged = { ...themeJson, name: themeName };
        return generateThemeJsonFile(merged);
    }, [themeJson, themeName]);

    return (
        <div className="theme-json-preview">
            <div className="theme-json-preview-header">THEME.JSON PREVIEW</div>
            <pre className="theme-json-preview-code">
                <code>{preview}</code>
            </pre>
        </div>
    );
}
