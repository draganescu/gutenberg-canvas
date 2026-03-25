import { useRef, useCallback } from 'react';
import { ArtboardLabel } from './ArtboardLabel';
import { BlockRenderer } from './BlockRenderer';
import { useCanvasStore } from '../store/canvas-store';
import type { Artboard as ArtboardType } from '../types';

interface ArtboardProps {
    artboard: ArtboardType;
}

export function Artboard({ artboard }: ArtboardProps) {
    const updateArtboard = useCanvasStore((s) => s.updateArtboard);
    const zoom = useCanvasStore((s) => s.viewport.zoom);
    const dragRef = useRef<{
        startX: number;
        startY: number;
        origX: number;
        origY: number;
    } | null>(null);

    const handlePointerDown = useCallback(
        (e: React.PointerEvent) => {
            e.stopPropagation();
            dragRef.current = {
                startX: e.clientX,
                startY: e.clientY,
                origX: artboard.position.x,
                origY: artboard.position.y,
            };

            const handleMove = (ev: PointerEvent) => {
                if (!dragRef.current) return;
                const dx = (ev.clientX - dragRef.current.startX) / zoom;
                const dy = (ev.clientY - dragRef.current.startY) / zoom;
                updateArtboard(artboard.id, {
                    position: {
                        x: dragRef.current.origX + dx,
                        y: dragRef.current.origY + dy,
                    },
                });
            };

            const handleUp = () => {
                dragRef.current = null;
                window.removeEventListener('pointermove', handleMove);
                window.removeEventListener('pointerup', handleUp);
            };

            window.addEventListener('pointermove', handleMove);
            window.addEventListener('pointerup', handleUp);
        },
        [artboard.id, artboard.position, zoom, updateArtboard]
    );

    return (
        <div
            className="artboard"
            style={{
                left: artboard.position.x,
                top: artboard.position.y,
                width: artboard.size.width,
            }}
        >
            <div
                onPointerDown={handlePointerDown}
                style={{ cursor: 'grab' }}
            >
                <ArtboardLabel
                    label={artboard.label}
                    type={artboard.type}
                    isNew={artboard.isNew}
                />
            </div>
            <div className="artboard-card">
                <BlockRenderer content={artboard.blockContent} type={artboard.type} />
            </div>
        </div>
    );
}
