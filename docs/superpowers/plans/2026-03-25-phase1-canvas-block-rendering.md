# Phase 1: Canvas + Block Rendering — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an infinite canvas app where each artboard renders real WordPress block content using @wordpress/block-editor packages.

**Architecture:** React 18 + Vite + TypeScript app with a custom pan/zoom canvas. Zustand manages canvas viewport, artboards, and theme settings. Each artboard is an independent BlockEditorProvider instance in read-only (preview) mode, rendering parsed WordPress block markup via BlockCanvas with injected styles.

**Tech Stack:** React 18, Vite, TypeScript, Zustand, @wordpress/block-editor, @wordpress/block-library, @wordpress/blocks, @wordpress/components

---

### Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/vite-env.d.ts`

- [ ] **Step 1: Initialize Vite React-TS project**

```bash
cd /Users/andreidraganescu/Sites/gutenberg-canvas
npm create vite@latest . -- --template react-ts
```

If the directory isn't empty (e.g. docs folder), move docs aside, scaffold, move back.

- [ ] **Step 2: Install WordPress block dependencies**

```bash
npm install @wordpress/block-editor @wordpress/block-library @wordpress/blocks @wordpress/components @wordpress/data @wordpress/element
```

- [ ] **Step 3: Install Zustand**

```bash
npm install zustand
```

- [ ] **Step 4: Configure Vite for WordPress packages**

Edit `vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    define: {
        'process.env': JSON.stringify({}),
    },
    css: {
        preprocessorOptions: {},
    },
});
```

- [ ] **Step 5: Add WordPress CSS to index.html**

Add these link tags inside `<head>` of `index.html` (before the Vite script tag):

```html
<link href="/node_modules/@wordpress/components/build-style/style.css" rel="stylesheet" />
<link href="/node_modules/@wordpress/block-editor/build-style/style.css" rel="stylesheet" />
```

Also set `<body style="margin:0;overflow:hidden">` to prevent page-level scrolling.

- [ ] **Step 6: Verify the app runs**

```bash
npm run dev
```

Expected: Vite dev server starts, app loads in browser without errors. Check the browser console for any WordPress-related errors and fix them.

- [ ] **Step 7: Commit**

```bash
git init
echo "node_modules\ndist\n.DS_Store" > .gitignore
git add -A
git commit -m "feat: scaffold Vite React-TS project with WordPress block dependencies"
```

---

### Task 2: TypeScript Types

**Files:**
- Create: `src/types/index.ts`

- [ ] **Step 1: Create types file**

```typescript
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
    addArtboard: (artboard: Omit<Artboard, 'id' | 'createdAt'>) => Artboard;
    updateArtboard: (id: string, updates: Partial<Artboard>) => void;
    removeArtboard: (id: string) => void;
    setArtboardContent: (id: string, blockContent: string) => void;
    setCanvasName: (name: string) => void;
    setThemeSettings: (settings: Partial<CanvasState['themeSettings']>) => void;
}

export type CanvasStore = CanvasState & CanvasActions;
```

- [ ] **Step 2: Commit**

```bash
git add src/types/index.ts
git commit -m "feat: add TypeScript types for canvas store and artboards"
```

---

### Task 3: Zustand Store

**Files:**
- Create: `src/store/canvas-store.ts`

- [ ] **Step 1: Create the store**

```typescript
import { create } from 'zustand';
import type { CanvasStore, Artboard } from '../types';

export const useCanvasStore = create<CanvasStore>((set, get) => ({
    canvas: {
        id: 'default',
        name: 'My Portfolio Theme',
    },
    viewport: {
        panX: 0,
        panY: 0,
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
            id: crypto.randomUUID(),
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
```

- [ ] **Step 2: Commit**

```bash
git add src/store/canvas-store.ts
git commit -m "feat: add Zustand canvas store with artboard CRUD actions"
```

---

### Task 4: Sample Artboards Data

**Files:**
- Create: `src/data/sample-artboards.ts`

- [ ] **Step 1: Create sample data file**

This file exports an array of artboard objects (without `id` and `createdAt` — those are generated by the store). Use the exact block content from the spec for all 5 artboards:

1. Header — Template Part at `{ x: 50, y: 80 }`, width 500
2. Hero — Pattern at `{ x: 80, y: 280 }`, width 500
3. Blog Post — Template at `{ x: 650, y: 60 }`, width 600
4. Pricing Table — Pattern at `{ x: 570, y: 480 }`, width 500
5. Footer — Template Part at `{ x: 30, y: 560 }`, width 500

Each entry shape:

```typescript
import type { Artboard } from '../types';

type SampleArtboard = Omit<Artboard, 'id' | 'createdAt'>;

export const sampleArtboards: SampleArtboard[] = [
    {
        label: 'Header',
        type: 'template-part',
        slug: 'header',
        position: { x: 50, y: 80 },
        size: { width: 500, height: 0 },
        blockContent: `<!-- wp:group {"layout":{"type":"flex","justifyContent":"space-between"},...} -->...<!-- /wp:group -->`,
        isNew: false,
        createdBy: 'user',
    },
    // ... 4 more artboards with exact block content from the spec
];
```

Copy the **exact** block content strings from the spec document for each artboard. The height is 0 because it will be auto-determined by content.

- [ ] **Step 2: Commit**

```bash
git add src/data/sample-artboards.ts
git commit -m "feat: add sample artboard data with WordPress block content"
```

---

### Task 5: Block Renderer Component

**Files:**
- Create: `src/components/BlockRenderer.tsx`
- Modify: `src/main.tsx` (add registerCoreBlocks call)

This is the core technical challenge. Each artboard uses this component to render WordPress block content.

- [ ] **Step 1: Register core blocks in main.tsx**

In `src/main.tsx`, before `ReactDOM.createRoot`:

```typescript
import { registerCoreBlocks } from '@wordpress/block-library';
registerCoreBlocks();
```

This must happen exactly once before any BlockEditorProvider mounts.

- [ ] **Step 2: Create BlockRenderer component**

```typescript
import { useMemo } from 'react';
import { BlockEditorProvider } from '@wordpress/block-editor';
import { BlockCanvas } from '@wordpress/block-editor';
import { parse } from '@wordpress/blocks';

// @ts-expect-error -- raw CSS imports for iframe injection
import componentsStyles from '@wordpress/components/build-style/style.css?raw';
// @ts-expect-error -- raw CSS import
import blockEditorContentStyles from '@wordpress/block-editor/build-style/content.css?raw';
// @ts-expect-error -- raw CSS import
import blocksStyles from '@wordpress/block-library/build-style/style.css?raw';
// @ts-expect-error -- raw CSS import
import blocksEditorStyles from '@wordpress/block-library/build-style/editor.css?raw';
// @ts-expect-error -- raw CSS import
import blocksThemeStyles from '@wordpress/block-library/build-style/theme.css?raw';

const contentStyles = [
    { css: componentsStyles },
    { css: blockEditorContentStyles },
    { css: blocksStyles },
    { css: blocksEditorStyles },
    { css: blocksThemeStyles },
];

interface BlockRendererProps {
    content: string;
}

export function BlockRenderer({ content }: BlockRendererProps) {
    const blocks = useMemo(() => parse(content), [content]);

    return (
        <BlockEditorProvider
            value={blocks}
            onChange={() => {}}
            onInput={() => {}}
            settings={{ isPreviewMode: true }}
        >
            <BlockCanvas height="auto" styles={contentStyles} />
        </BlockEditorProvider>
    );
}
```

**Important notes:**
- `BlockCanvas` renders blocks inside an iframe. Styles must be injected via the `styles` prop as raw CSS strings (Vite `?raw` import).
- `isPreviewMode: true` disables editing interactions.
- `parse()` converts serialized block markup into block objects.
- The `@ts-expect-error` comments suppress TS errors for `?raw` CSS imports. Alternatively, add a module declaration in `src/vite-env.d.ts`:
  ```typescript
  declare module '*.css?raw' {
      const content: string;
      export default content;
  }
  ```

- [ ] **Step 3: Verify blocks render**

Temporarily render a `<BlockRenderer content="<!-- wp:paragraph --><p>Hello World</p><!-- /wp:paragraph -->" />` in `App.tsx` and check the dev server. Blocks should render in an iframe. Check the console for errors and fix.

If `BlockCanvas` doesn't work or isn't exported, fall back to using `BlockList` directly (without iframe). In that case, import CSS normally instead of `?raw`:

```typescript
import '@wordpress/components/build-style/style.css';
import '@wordpress/block-editor/build-style/style.css';
import '@wordpress/block-editor/build-style/content.css';
import '@wordpress/block-library/build-style/style.css';
import '@wordpress/block-library/build-style/editor.css';
import '@wordpress/block-library/build-style/theme.css';
```

And use `<BlockList />` inside the provider instead of `<BlockCanvas />`.

- [ ] **Step 4: Commit**

```bash
git add src/components/BlockRenderer.tsx src/main.tsx src/vite-env.d.ts
git commit -m "feat: add BlockRenderer component with WordPress block parsing and rendering"
```

---

### Task 6: Canvas Styles

**Files:**
- Create: `src/styles/canvas.css`

- [ ] **Step 1: Create canvas CSS**

```css
/* Canvas */
.canvas-container {
    position: fixed;
    top: 48px; /* below top bar */
    left: 0;
    right: 0;
    bottom: 0;
    background: #1a1a1a;
    overflow: hidden;
    cursor: grab;
}

.canvas-container.is-panning {
    cursor: grabbing;
}

.canvas-surface {
    transform-origin: 0 0;
    position: absolute;
    top: 0;
    left: 0;
}

/* Top Bar */
.top-bar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 48px;
    background: #2a2a2a;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px;
    z-index: 100;
}

.top-bar-left {
    display: flex;
    align-items: center;
    gap: 12px;
}

.top-bar-app-icon {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2px;
    width: 16px;
    height: 16px;
}

.top-bar-app-icon span {
    background: #ffffff;
    border-radius: 2px;
}

.top-bar-title {
    color: #ffffff;
    font-weight: 600;
    font-size: 14px;
}

.top-bar-separator {
    color: #555555;
    font-size: 14px;
}

.top-bar-canvas-name {
    color: #888888;
    font-size: 14px;
    background: none;
    border: none;
    outline: none;
    padding: 4px 8px;
    border-radius: 4px;
    cursor: text;
}

.top-bar-canvas-name:hover {
    background: #3a3a3a;
}

.top-bar-canvas-name:focus {
    background: #3a3a3a;
    color: #ffffff;
}

.top-bar-right {
    display: flex;
    align-items: center;
    gap: 12px;
}

.collect-button {
    background: #4B7BF5;
    color: #ffffff;
    border: none;
    border-radius: 6px;
    padding: 6px 16px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    opacity: 0.5;
    pointer-events: none;
}

.zoom-controls {
    display: flex;
    align-items: center;
    gap: 4px;
}

.zoom-controls button {
    background: #3a3a3a;
    color: #ffffff;
    border: none;
    border-radius: 4px;
    width: 28px;
    height: 28px;
    cursor: pointer;
    font-size: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.zoom-controls button:hover {
    background: #4a4a4a;
}

.zoom-percentage {
    color: #888888;
    font-size: 13px;
    min-width: 40px;
    text-align: center;
}

/* Artboard */
.artboard {
    position: absolute;
    user-select: none;
}

.artboard-label {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 0;
    margin-bottom: 4px;
    cursor: grab;
}

.artboard-label.is-dragging {
    cursor: grabbing;
}

.artboard-type-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
}

.artboard-type-dot.template-part {
    background: #4B7BF5;
}

.artboard-type-dot.template {
    background: #E8913A;
}

.artboard-type-dot.pattern {
    background: #6C5CE7;
}

.artboard-label-text {
    font-family: 'SF Mono', 'Fira Code', 'Fira Mono', 'Roboto Mono', monospace;
    font-size: 12px;
    color: #aaaaaa;
    white-space: nowrap;
}

.artboard-new-badge {
    background: #2a2a2a;
    color: #ffffff;
    font-size: 11px;
    border-radius: 4px;
    padding: 2px 8px;
    font-weight: 500;
    animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
    from { opacity: 0; transform: translateY(-4px); }
    to { opacity: 1; transform: translateY(0); }
}

.artboard-card {
    background: #ffffff;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.4);
    overflow: hidden;
}

.artboard-resize-handle {
    position: absolute;
    top: 0;
    right: -4px;
    bottom: 0;
    width: 8px;
    cursor: ew-resize;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/styles/canvas.css
git commit -m "feat: add canvas, top bar, and artboard CSS styles"
```

---

### Task 7: TopBar Component

**Files:**
- Create: `src/components/TopBar.tsx`

- [ ] **Step 1: Create TopBar**

```typescript
import { useCanvasStore } from '../store/canvas-store';

export function TopBar() {
    const { canvas, viewport, setCanvasName, setViewport } = useCanvasStore();

    const zoomPercent = Math.round(viewport.zoom * 100);

    const handleZoom = (delta: number) => {
        const newZoom = Math.min(2, Math.max(0.25, viewport.zoom + delta));
        setViewport({ zoom: newZoom });
    };

    return (
        <div className="top-bar">
            <div className="top-bar-left">
                <div className="top-bar-app-icon">
                    <span /><span /><span /><span />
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
                <button className="collect-button" disabled>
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/TopBar.tsx
git commit -m "feat: add TopBar component with canvas name editing and zoom controls"
```

---

### Task 8: ArtboardLabel Component

**Files:**
- Create: `src/components/ArtboardLabel.tsx`

- [ ] **Step 1: Create ArtboardLabel**

```typescript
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ArtboardLabel.tsx
git commit -m "feat: add ArtboardLabel component with type dot and NEW badge"
```

---

### Task 9: Artboard Component

**Files:**
- Create: `src/components/Artboard.tsx`

- [ ] **Step 1: Create Artboard component**

This component composes the label + block renderer + resize handle. It handles dragging via the label area.

```typescript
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
    const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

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
            <div onPointerDown={handlePointerDown}>
                <ArtboardLabel
                    label={artboard.label}
                    type={artboard.type}
                    isNew={artboard.isNew}
                />
            </div>
            <div className="artboard-card">
                <BlockRenderer content={artboard.blockContent} />
            </div>
        </div>
    );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Artboard.tsx
git commit -m "feat: add Artboard component with drag-to-reposition and block rendering"
```

---

### Task 10: Canvas Component

**Files:**
- Create: `src/components/Canvas.tsx`

- [ ] **Step 1: Create Canvas with pan and zoom**

```typescript
import { useRef, useCallback, useEffect } from 'react';
import { useCanvasStore } from '../store/canvas-store';
import { Artboard } from './Artboard';

export function Canvas() {
    const { viewport, artboards, setViewport } = useCanvasStore();
    const containerRef = useRef<HTMLDivElement>(null);
    const isPanning = useRef(false);
    const panStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

    const handlePointerDown = useCallback(
        (e: React.PointerEvent) => {
            // Only pan on direct canvas click (not artboard) or middle mouse
            if (e.target !== containerRef.current && e.button !== 1) return;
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

    const handleWheel = useCallback(
        (e: React.WheelEvent) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -0.05 : 0.05;
            const newZoom = Math.min(2, Math.max(0.25, viewport.zoom + delta));
            setViewport({ zoom: newZoom });
        },
        [viewport.zoom, setViewport]
    );

    return (
        <div
            ref={containerRef}
            className="canvas-container"
            onPointerDown={handlePointerDown}
            onWheel={handleWheel}
        >
            <div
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Canvas.tsx
git commit -m "feat: add Canvas component with pan (drag) and zoom (wheel)"
```

---

### Task 11: Wire Up App + Load Sample Data

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/main.tsx`

- [ ] **Step 1: Update main.tsx**

```typescript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerCoreBlocks } from '@wordpress/block-library';
import App from './App';
import './styles/canvas.css';

registerCoreBlocks();

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App />
    </StrictMode>
);
```

- [ ] **Step 2: Update App.tsx**

```typescript
import { useEffect } from 'react';
import { TopBar } from './components/TopBar';
import { Canvas } from './components/Canvas';
import { useCanvasStore } from './store/canvas-store';
import { sampleArtboards } from './data/sample-artboards';

function App() {
    const { artboards, addArtboard } = useCanvasStore();

    useEffect(() => {
        if (artboards.length === 0) {
            sampleArtboards.forEach((artboard) => addArtboard(artboard));
        }
    }, []);

    return (
        <>
            <TopBar />
            <Canvas />
        </>
    );
}

export default App;
```

- [ ] **Step 3: Verify in browser**

Run `npm run dev`. Expected:
- Dark canvas background visible
- Top bar with "Gutenberg Canvas / My Portfolio Theme" and zoom controls
- 5 artboards visible with rendered WordPress block content
- Pan by dragging empty canvas area
- Zoom with mouse wheel
- Artboards draggable by their labels

- [ ] **Step 4: Troubleshoot block rendering**

If blocks don't render correctly:

1. **Check console errors** — common issues are missing process.env or CSS loading failures
2. **If BlockCanvas iframe approach fails**, switch to `BlockList` with direct CSS imports (see Task 5 fallback notes)
3. **Dynamic blocks** (site-title, navigation) will likely show as fallback placeholders — this is expected and acceptable per the spec
4. **If @wordpress/block-library CSS fails to load**, try importing it directly in main.tsx: `import '@wordpress/block-library/build-style/style.css'`

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/main.tsx
git commit -m "feat: wire up App with TopBar, Canvas, and sample artboards"
```

---

### Task 12: Polish and Edge Cases

**Files:**
- Possibly modify: `src/components/Canvas.tsx`, `src/components/Artboard.tsx`, `src/styles/canvas.css`, `vite.config.ts`

- [ ] **Step 1: Add passive: false to wheel handler**

The wheel event on the canvas needs `{ passive: false }` to call `preventDefault()`. React's `onWheel` is passive by default. Switch to a `useEffect` with `addEventListener`:

```typescript
useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handler = (e: WheelEvent) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.05 : 0.05;
        const newZoom = Math.min(2, Math.max(0.25, viewport.zoom + delta));
        setViewport({ zoom: newZoom });
    };
    el.addEventListener('wheel', handler, { passive: false });
    return () => el.removeEventListener('wheel', handler);
}, [viewport.zoom, setViewport]);
```

Remove the `onWheel` prop from the JSX.

- [ ] **Step 2: Prevent canvas pan from triggering on artboard content clicks**

Make sure the `handlePointerDown` on the canvas checks `e.target === containerRef.current` or that the event originated from the canvas surface div directly, not from artboard children. The current implementation does this via `e.target !== containerRef.current` check — verify it works and adjust if needed (e.g., also allow panning when clicking the surface div itself).

- [ ] **Step 3: Add zoom-to-cursor behavior (nice to have)**

When zooming with the scroll wheel, zoom toward the mouse cursor position rather than the top-left origin. This is optional but improves the UX significantly:

```typescript
// In wheel handler:
const rect = el.getBoundingClientRect();
const mouseX = e.clientX - rect.left;
const mouseY = e.clientY - rect.top;

const oldZoom = viewport.zoom;
const newZoom = Math.min(2, Math.max(0.25, oldZoom + delta));
const scale = newZoom / oldZoom;

setViewport({
    zoom: newZoom,
    panX: mouseX - (mouseX - viewport.panX) * scale,
    panY: mouseY - (mouseY - viewport.panY) * scale,
});
```

- [ ] **Step 4: Clean up default Vite files**

Remove `src/App.css`, `src/index.css`, and any default Vite assets that aren't needed. Remove their imports from the files.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "fix: polish canvas interactions and clean up default Vite scaffolding"
```

---

### Task 13: Final Verification

- [ ] **Step 1: Full test of all features**

Run `npm run dev` and verify:
- [ ] Canvas background is #1a1a1a
- [ ] Top bar is visible with app name, canvas name input, collect button (disabled), zoom controls
- [ ] Zoom controls work (buttons + scroll wheel)
- [ ] 5 artboards are visible with correct labels and type dots
- [ ] Block content renders inside artboard cards (even if some dynamic blocks show fallbacks)
- [ ] Artboards are draggable by their label area
- [ ] Canvas panning works by dragging empty space
- [ ] No console errors (or only expected warnings from WordPress packages)

- [ ] **Step 2: Build check**

```bash
npm run build
```

Fix any TypeScript or build errors.

- [ ] **Step 3: Final commit**

```bash
git add -A
git commit -m "feat: Phase 1 complete — infinite canvas with WordPress block rendering"
```
