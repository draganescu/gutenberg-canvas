export interface Artboard {
    id: string;
    label: string;
    type: 'template' | 'template-part' | 'pattern';
    slug: string;
    position: { x: number; y: number };
    size: { width: number; height: number };
    blockContent: string;
    isNew: boolean;
    createdBy: 'user' | 'agent';
    createdAt: string;
}

export interface CanvasState {
    canvas: {
        id: string;
        name: string;
    };
    viewport: {
        panX: number;
        panY: number;
        zoom: number;
    };
    artboards: Artboard[];
    themeSettings: {
        name: string;
        slug: string;
        colors: { slug: string; name: string; color: string }[];
        fontFamilies: { slug: string; name: string; fontFamily: string }[];
    };
}

export interface CanvasActions {
    setViewport: (viewport: Partial<CanvasState['viewport']>) => void;
    addArtboard: (artboard: Omit<Artboard, 'id' | 'createdAt'> & { id?: string }) => Artboard;
    updateArtboard: (id: string, updates: Partial<Artboard>) => void;
    removeArtboard: (id: string) => void;
    setArtboardContent: (id: string, blockContent: string) => void;
    setCanvasName: (name: string) => void;
    setThemeSettings: (settings: Partial<CanvasState['themeSettings']>) => void;
}

export type CanvasStore = CanvasState & CanvasActions;
