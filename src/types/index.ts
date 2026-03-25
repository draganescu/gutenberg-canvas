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

export interface ThemeColorPreset {
    slug: string;
    name: string;
    color: string;
}

export interface ThemeFontFamily {
    slug: string;
    name: string;
    fontFamily: string;
}

export interface ThemeFontSize {
    slug: string;
    name: string;
    size: string;
}

export interface ThemeJson {
    name: string;
    slug: string;
    settings: {
        color: {
            palette: ThemeColorPreset[];
        };
        typography: {
            fontFamilies: ThemeFontFamily[];
            fontSizes: ThemeFontSize[];
        };
        spacing: {
            units: string[];
            blockGap: string;
        };
        layout: {
            contentSize: string;
            wideSize: string;
        };
    };
    styles: {
        color: {
            background: string;
            text: string;
        };
        typography: {
            fontFamily: string;
            fontSize: string;
            lineHeight: string;
        };
        elements: {
            link: {
                color: {
                    text: string;
                };
            };
            heading: {
                typography: {
                    fontFamily: string;
                    fontWeight: string;
                };
            };
        };
    };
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
    themeJson: ThemeJson;
}

export interface CanvasActions {
    setViewport: (viewport: Partial<CanvasState['viewport']>) => void;
    addArtboard: (artboard: Omit<Artboard, 'id' | 'createdAt'> & { id?: string }) => Artboard;
    updateArtboard: (id: string, updates: Partial<Artboard>) => void;
    removeArtboard: (id: string) => void;
    setArtboardContent: (id: string, blockContent: string) => void;
    setCanvasName: (name: string) => void;
    updateThemeJson: (patch: DeepPartial<ThemeJson>) => void;
}

export type CanvasStore = CanvasState & CanvasActions;

// Utility type for deep partial updates
export type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};
