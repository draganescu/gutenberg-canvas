import type { Artboard } from '../types';

interface ArtboardSelectorProps {
    artboards: Artboard[];
    selected: Set<string>;
    onToggle: (id: string) => void;
}

const TYPE_ORDER: Artboard['type'][] = [
    'template-part',
    'template',
    'pattern',
];

const TYPE_LABELS: Record<Artboard['type'], string> = {
    'template-part': 'TEMPLATE PARTS',
    template: 'TEMPLATES',
    pattern: 'PATTERNS',
};

export function ArtboardSelector({
    artboards,
    selected,
    onToggle,
}: ArtboardSelectorProps) {
    const grouped = TYPE_ORDER.map((type) => ({
        type,
        label: TYPE_LABELS[type],
        items: artboards.filter((a) => a.type === type),
    })).filter((g) => g.items.length > 0);

    return (
        <div className="artboard-selector">
            {grouped.map((group) => (
                <div key={group.type} className="artboard-selector-group">
                    <div className="artboard-selector-header">
                        {group.label}
                    </div>
                    {group.items.map((artboard) => (
                        <label
                            key={artboard.id}
                            className="artboard-selector-item"
                        >
                            <input
                                type="checkbox"
                                checked={selected.has(artboard.id)}
                                onChange={() => onToggle(artboard.id)}
                            />
                            <span
                                className={`artboard-type-dot ${artboard.type}`}
                            />
                            <span className="artboard-selector-label">
                                {artboard.label}
                            </span>
                        </label>
                    ))}
                </div>
            ))}
            {grouped.length === 0 && (
                <div className="artboard-selector-empty">
                    No artboards on the canvas yet.
                </div>
            )}
        </div>
    );
}
