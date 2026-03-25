import { useEffect, useState } from 'react';
import type { Artboard } from '../types';

const typeLabels: Record<Artboard['type'], string> = {
    'template-part': 'Template Part',
    template: 'Template',
    pattern: 'Pattern',
};

interface ArtboardLabelProps {
    label: string;
    type: Artboard['type'];
    isNew: boolean;
}

export function ArtboardLabel({ label, type, isNew }: ArtboardLabelProps) {
    const [showBadge, setShowBadge] = useState(isNew);

    useEffect(() => {
        if (isNew) {
            const timer = setTimeout(() => setShowBadge(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [isNew]);

    return (
        <div className="artboard-label">
            <div className={`artboard-type-dot ${type}`} />
            <span className="artboard-label-text">
                {label} — {typeLabels[type]}
            </span>
            {showBadge && <span className="artboard-new-badge">NEW</span>}
        </div>
    );
}
