import { create } from 'zustand';
import type { CanvasStore, Artboard, ThemeJson, DeepPartial } from '../types';

function deepMerge<T extends Record<string, unknown>>(
    target: T,
    patch: DeepPartial<T>
): T {
    const result = { ...target };
    for (const key in patch) {
        const val = patch[key];
        if (
            val !== null &&
            typeof val === 'object' &&
            !Array.isArray(val) &&
            typeof target[key] === 'object' &&
            !Array.isArray(target[key])
        ) {
            result[key] = deepMerge(
                target[key] as Record<string, unknown>,
                val as Record<string, unknown>
            ) as T[typeof key];
        } else if (val !== undefined) {
            result[key] = val as T[typeof key];
        }
    }
    return result;
}

const defaultThemeJson: ThemeJson = {
    name: 'My Theme',
    slug: 'my-theme',
    settings: {
        color: {
            palette: [
                { slug: 'primary', name: 'Primary', color: '#4B7BF5' },
                { slug: 'secondary', name: 'Secondary', color: '#1a1a2e' },
                { slug: 'accent', name: 'Accent', color: '#e94560' },
                { slug: 'background', name: 'Background', color: '#ffffff' },
                { slug: 'foreground', name: 'Foreground', color: '#1a1a1a' },
                { slug: 'muted', name: 'Muted', color: '#f5f5f5' },
            ],
        },
        typography: {
            fontFamilies: [
                {
                    slug: 'system',
                    name: 'System',
                    fontFamily:
                        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                },
                {
                    slug: 'heading',
                    name: 'Heading',
                    fontFamily:
                        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                },
            ],
            fontSizes: [
                { slug: 'small', name: 'Small', size: '0.875rem' },
                { slug: 'medium', name: 'Medium', size: '1rem' },
                { slug: 'large', name: 'Large', size: '1.25rem' },
                { slug: 'x-large', name: 'Extra Large', size: '1.75rem' },
                { slug: 'xx-large', name: 'Huge', size: '2.5rem' },
            ],
        },
        spacing: {
            units: ['px', 'rem', 'em', '%', 'vw'],
            blockGap: '1.5rem',
        },
        layout: {
            contentSize: '800px',
            wideSize: '1200px',
        },
    },
    styles: {
        color: {
            background: '#ffffff',
            text: '#1a1a1a',
        },
        typography: {
            fontFamily:
                '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            fontSize: '1rem',
            lineHeight: '1.6',
        },
        elements: {
            link: {
                color: {
                    text: '#4B7BF5',
                },
            },
            heading: {
                typography: {
                    fontFamily:
                        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                    fontWeight: '700',
                },
            },
        },
    },
};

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
    themeJson: defaultThemeJson,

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

    updateThemeJson: (patch) =>
        set((state) => ({
            themeJson: deepMerge(state.themeJson, patch),
        })),
}));
