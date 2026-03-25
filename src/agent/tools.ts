import type Anthropic from '@anthropic-ai/sdk';

export const agentTools: Anthropic.Tool[] = [
    {
        name: 'create_artboard',
        description:
            'Create a new artboard on the canvas with WordPress block content',
        input_schema: {
            type: 'object' as const,
            properties: {
                label: {
                    type: 'string',
                    description:
                        "Display name, e.g. 'Header', 'Hero Section'",
                },
                type: {
                    type: 'string',
                    enum: ['template', 'template-part', 'pattern'],
                },
                slug: {
                    type: 'string',
                    description:
                        "WordPress slug, e.g. 'header', 'front-page', 'hero'",
                },
                blockContent: {
                    type: 'string',
                    description: 'Serialized WordPress block markup',
                },
            },
            required: ['label', 'type', 'slug', 'blockContent'],
        },
    },
    {
        name: 'update_artboard_content',
        description: 'Replace the block content of an existing artboard',
        input_schema: {
            type: 'object' as const,
            properties: {
                artboardId: { type: 'string' },
                blockContent: { type: 'string' },
            },
            required: ['artboardId', 'blockContent'],
        },
    },
    {
        name: 'list_artboards',
        description: 'Get all artboards currently on the canvas',
        input_schema: {
            type: 'object' as const,
            properties: {},
        },
    },
    {
        name: 'delete_artboard',
        description: 'Remove an artboard from the canvas',
        input_schema: {
            type: 'object' as const,
            properties: {
                artboardId: { type: 'string' },
            },
            required: ['artboardId'],
        },
    },
    {
        name: 'update_theme_json',
        description:
            'Update the theme.json design system. Accepts partial updates that are deep-merged into the existing theme.json. Use this to set the color palette, font families, font sizes, spacing, layout widths, and global styles. All artboards on the canvas will immediately reflect the changes.',
        input_schema: {
            type: 'object' as const,
            properties: {
                name: {
                    type: 'string',
                    description: 'Theme name',
                },
                settings: {
                    type: 'object',
                    description:
                        'Theme settings (color palette, typography, spacing, layout)',
                    properties: {
                        color: {
                            type: 'object',
                            properties: {
                                palette: {
                                    type: 'array',
                                    description:
                                        'Color palette. Each entry: { slug, name, color }. Slugs like: primary, secondary, accent, background, foreground, muted.',
                                    items: {
                                        type: 'object',
                                        properties: {
                                            slug: { type: 'string' },
                                            name: { type: 'string' },
                                            color: {
                                                type: 'string',
                                                description: 'Hex color value',
                                            },
                                        },
                                        required: ['slug', 'name', 'color'],
                                    },
                                },
                            },
                        },
                        typography: {
                            type: 'object',
                            properties: {
                                fontFamilies: {
                                    type: 'array',
                                    description:
                                        'Font families. Each entry: { slug, name, fontFamily }. Use slugs: system, heading, monospace.',
                                    items: {
                                        type: 'object',
                                        properties: {
                                            slug: { type: 'string' },
                                            name: { type: 'string' },
                                            fontFamily: { type: 'string' },
                                        },
                                        required: [
                                            'slug',
                                            'name',
                                            'fontFamily',
                                        ],
                                    },
                                },
                                fontSizes: {
                                    type: 'array',
                                    description:
                                        'Font size presets. Each entry: { slug, name, size }. Use slugs: small, medium, large, x-large, xx-large.',
                                    items: {
                                        type: 'object',
                                        properties: {
                                            slug: { type: 'string' },
                                            name: { type: 'string' },
                                            size: { type: 'string' },
                                        },
                                        required: ['slug', 'name', 'size'],
                                    },
                                },
                            },
                        },
                        spacing: {
                            type: 'object',
                            properties: {
                                blockGap: { type: 'string' },
                            },
                        },
                        layout: {
                            type: 'object',
                            properties: {
                                contentSize: { type: 'string' },
                                wideSize: { type: 'string' },
                            },
                        },
                    },
                },
                styles: {
                    type: 'object',
                    description:
                        'Global styles (background, text color, default font, link color, heading font)',
                    properties: {
                        color: {
                            type: 'object',
                            properties: {
                                background: { type: 'string' },
                                text: { type: 'string' },
                            },
                        },
                        typography: {
                            type: 'object',
                            properties: {
                                fontFamily: { type: 'string' },
                                fontSize: { type: 'string' },
                                lineHeight: { type: 'string' },
                            },
                        },
                        elements: {
                            type: 'object',
                            properties: {
                                link: {
                                    type: 'object',
                                    properties: {
                                        color: {
                                            type: 'object',
                                            properties: {
                                                text: { type: 'string' },
                                            },
                                        },
                                    },
                                },
                                heading: {
                                    type: 'object',
                                    properties: {
                                        typography: {
                                            type: 'object',
                                            properties: {
                                                fontFamily: { type: 'string' },
                                                fontWeight: { type: 'string' },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
    },
];

export interface ToolCall {
    id: string;
    name: string;
    input: Record<string, unknown>;
}
