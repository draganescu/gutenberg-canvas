import { useRef, useCallback, useEffect } from 'react';
import { useCanvasStore } from '../store/canvas-store';
import { Artboard } from './Artboard';

export function Canvas() {
    const { viewport, artboards, setViewport } = useCanvasStore();
    const containerRef = useRef<HTMLDivElement>(null);
    const surfaceRef = useRef<HTMLDivElement>(null);
    const isPanning = useRef(false);
    const panStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

    const handlePointerDown = useCallback(
        (e: React.PointerEvent) => {
            if (
                e.target !== containerRef.current &&
                e.target !== surfaceRef.current &&
                e.button !== 1
            ) {
                return;
            }
            e.preventDefault();
            isPanning.current = true;
            panStart.current = {
                x: e.clientX,
                y: e.clientY,
                panX: viewport.panX,
                panY: viewport.panY,
            };
            containerRef.current?.classList.add('is-panning');
        },
        [viewport.panX, viewport.panY]
    );

    useEffect(() => {
        const handleMove = (e: PointerEvent) => {
            if (!isPanning.current) return;
            const dx = e.clientX - panStart.current.x;
            const dy = e.clientY - panStart.current.y;
            setViewport({
                panX: panStart.current.panX + dx,
                panY: panStart.current.panY + dy,
            });
        };

        const handleUp = () => {
            isPanning.current = false;
            containerRef.current?.classList.remove('is-panning');
        };

        window.addEventListener('pointermove', handleMove);
        window.addEventListener('pointerup', handleUp);
        return () => {
            window.removeEventListener('pointermove', handleMove);
            window.removeEventListener('pointerup', handleUp);
        };
    }, [setViewport]);

    // Zoom with scroll wheel — needs { passive: false } to preventDefault
    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        const storeRef = useCanvasStore.getState;

        const handler = (e: WheelEvent) => {
            e.preventDefault();
            const state = storeRef();
            const rect = el.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;

            const delta = e.deltaY > 0 ? -0.05 : 0.05;
            const oldZoom = state.viewport.zoom;
            const newZoom = Math.min(2, Math.max(0.25, oldZoom + delta));
            const scale = newZoom / oldZoom;

            state.setViewport({
                zoom: newZoom,
                panX: mouseX - (mouseX - state.viewport.panX) * scale,
                panY: mouseY - (mouseY - state.viewport.panY) * scale,
            });
        };

        el.addEventListener('wheel', handler, { passive: false });
        return () => el.removeEventListener('wheel', handler);
    }, []);

    return (
        <div
            ref={containerRef}
            className="canvas-container"
            onPointerDown={handlePointerDown}
        >
            <div
                ref={surfaceRef}
                className="canvas-surface"
                style={{
                    transform: `translate(${viewport.panX}px, ${viewport.panY}px) scale(${viewport.zoom})`,
                }}
            >
                {artboards.map((artboard) => (
                    <Artboard key={artboard.id} artboard={artboard} />
                ))}
            </div>
        </div>
    );
}
