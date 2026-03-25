import { useCanvasStore } from '../store/canvas-store';

interface ArtboardChipsProps {
    artboards: { id: string; label: string }[];
}

export function ArtboardChips({ artboards }: ArtboardChipsProps) {
    const { setViewport, viewport, artboards: allArtboards } = useCanvasStore();

    const panToArtboard = (id: string) => {
        const artboard = allArtboards.find((a) => a.id === id);
        if (!artboard) return;
        setViewport({
            panX: -artboard.position.x * viewport.zoom + 300,
            panY: -artboard.position.y * viewport.zoom + 100,
        });
    };

    return (
        <div className="artboard-chips">
            {artboards.map((a) => (
                <button
                    key={a.id}
                    className="artboard-chip"
                    onClick={() => panToArtboard(a.id)}
                >
                    {a.label}
                </button>
            ))}
        </div>
    );
}
