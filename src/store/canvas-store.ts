import { create } from 'zustand';
import type { CanvasStore, Artboard } from '../types';

export const useCanvasStore = create<CanvasStore>((set) => ({
    canvas: {
        id: 'default',
        name: 'My Portfolio Theme',
    },
    viewport: {
        panX: 100,
        panY: 20,
        zoom: 0.75,
    },
    artboards: [],
    themeSettings: {
        name: 'My Theme',
        slug: 'my-theme',
        colors: [],
        fontFamilies: [],
    },

    setViewport: (viewport) =>
        set((state) => ({
            viewport: { ...state.viewport, ...viewport },
        })),

    addArtboard: (artboard) => {
        const newArtboard: Artboard = {
            ...artboard,
            id: artboard.id || crypto.randomUUID(),
            createdAt: new Date().toISOString(),
        };
        set((state) => ({
            artboards: [...state.artboards, newArtboard],
        }));
        return newArtboard;
    },

    updateArtboard: (id, updates) =>
        set((state) => ({
            artboards: state.artboards.map((a) =>
                a.id === id ? { ...a, ...updates } : a
            ),
        })),

    removeArtboard: (id) =>
        set((state) => ({
            artboards: state.artboards.filter((a) => a.id !== id),
        })),

    setArtboardContent: (id, blockContent) =>
        set((state) => ({
            artboards: state.artboards.map((a) =>
                a.id === id ? { ...a, blockContent } : a
            ),
        })),

    setCanvasName: (name) =>
        set((state) => ({
            canvas: { ...state.canvas, name },
        })),

    setThemeSettings: (settings) =>
        set((state) => ({
            themeSettings: { ...state.themeSettings, ...settings },
        })),
}));
