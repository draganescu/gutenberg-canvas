/// <reference types="vite/client" />

declare module '*.css?raw' {
    const content: string;
    export default content;
}

declare module '@wordpress/block-library' {
    export function registerCoreBlocks(): void;
}

declare module '@wordpress/blocks' {
    export function parse(content: string): unknown[];
}

declare module '@wordpress/block-editor' {
    export const BlockEditorProvider: React.ComponentType<{
        value: unknown[];
        onChange: () => void;
        onInput: () => void;
        settings?: Record<string, unknown>;
        children?: React.ReactNode;
    }>;
    export const BlockList: React.ComponentType;
    export const BlockCanvas: React.ComponentType<{
        height?: string;
        styles?: { css: string }[];
        children?: React.ReactNode;
    }>;
}
