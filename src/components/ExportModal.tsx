import { useState, useMemo, useCallback } from 'react';
import { useCanvasStore } from '../store/canvas-store';
import { ArtboardSelector } from './ArtboardSelector';
import { ThemeJsonPreview } from './ThemeJsonPreview';
import { buildThemeFiles } from '../export/theme-builder';
import { downloadThemeZip } from '../export/zip-builder';

interface ExportModalProps {
    isOpen: boolean;
    onClose: () => void;
}

function slugify(name: string): string {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

export function ExportModal({ isOpen, onClose }: ExportModalProps) {
    const { artboards, themeJson } = useCanvasStore();
    const [themeName, setThemeName] = useState(themeJson.name || 'My Theme');
    const [selected, setSelected] = useState<Set<string>>(
        () => new Set(artboards.map((a) => a.id))
    );
    const [isExporting, setIsExporting] = useState(false);

    // Sync selection when modal opens with new artboards
    useMemo(() => {
        if (isOpen) {
            setSelected(new Set(artboards.map((a) => a.id)));
        }
    }, [isOpen, artboards]);

    const toggleArtboard = useCallback((id: string) => {
        setSelected((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    }, []);

    const selectedCount = selected.size;
    const totalCount = artboards.length;
    const themeSlug = slugify(themeName);

    const handleExport = useCallback(async () => {
        setIsExporting(true);
        try {
            const selectedArtboards = artboards.filter((a) =>
                selected.has(a.id)
            );
            const files = buildThemeFiles(themeName, selectedArtboards, themeJson);
            await downloadThemeZip(themeSlug, files);
        } catch (error) {
            console.error('Export failed:', error);
        } finally {
            setIsExporting(false);
        }
    }, [artboards, selected, themeName, themeSlug, themeJson]);

    if (!isOpen) return null;

    return (
        <div className="export-overlay" onClick={onClose}>
            <div
                className="export-modal"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="export-modal-header">
                    <div className="export-modal-title">
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        Export Theme
                    </div>
                    <button className="export-modal-close" onClick={onClose}>
                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>

                <div className="export-modal-body">
                    <div className="export-modal-left">
                        <div className="export-field">
                            <label className="export-field-label">
                                Theme Name
                            </label>
                            <input
                                className="export-field-input"
                                value={themeName}
                                onChange={(e) => setThemeName(e.target.value)}
                            />
                            <div className="export-field-slug">
                                {themeSlug}
                            </div>
                        </div>

                        <ArtboardSelector
                            artboards={artboards}
                            selected={selected}
                            onToggle={toggleArtboard}
                        />
                    </div>

                    <div className="export-modal-right">
                        <ThemeJsonPreview
                            themeJson={themeJson}
                            themeName={themeName}
                        />
                    </div>
                </div>

                <div className="export-modal-footer">
                    <div className="export-modal-count">
                        {selectedCount} of {totalCount} artboards selected
                    </div>
                    <div className="export-modal-actions">
                        <button
                            className="export-btn-cancel"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            className="export-btn-primary"
                            onClick={handleExport}
                            disabled={
                                isExporting ||
                                selectedCount === 0 ||
                                !themeName.trim()
                            }
                        >
                            {isExporting ? 'Exporting...' : 'Export .zip'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
