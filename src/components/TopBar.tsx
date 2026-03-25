import { useCanvasStore } from '../store/canvas-store';

interface TopBarProps {
    onExport: () => void;
}

export function TopBar({ onExport }: TopBarProps) {
    const { canvas, viewport, artboards, setCanvasName, setViewport } =
        useCanvasStore();

    const zoomPercent = Math.round(viewport.zoom * 100);
    const hasArtboards = artboards.length > 0;

    const handleZoom = (delta: number) => {
        const newZoom = Math.min(2, Math.max(0.25, viewport.zoom + delta));
        setViewport({ zoom: newZoom });
    };

    return (
        <div className="top-bar">
            <div className="top-bar-left">
                <div className="top-bar-app-icon">
                    <span />
                    <span />
                    <span />
                    <span />
                </div>
                <span className="top-bar-title">Gutenberg Canvas</span>
                <span className="top-bar-separator">/</span>
                <input
                    className="top-bar-canvas-name"
                    value={canvas.name}
                    onChange={(e) => setCanvasName(e.target.value)}
                />
            </div>
            <div className="top-bar-right">
                <button
                    className="collect-button"
                    disabled={!hasArtboards}
                    onClick={onExport}
                    style={hasArtboards ? { opacity: 1, pointerEvents: 'auto' } : undefined}
                >
                    + Collect to Theme
                </button>
                <div className="zoom-controls">
                    <button onClick={() => handleZoom(-0.1)}>−</button>
                    <span className="zoom-percentage">{zoomPercent}%</span>
                    <button onClick={() => handleZoom(0.1)}>+</button>
                </div>
            </div>
        </div>
    );
}
