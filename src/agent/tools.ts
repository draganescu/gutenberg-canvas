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
        name: 'update_theme_settings',
        description: 'Set theme-level settings like colors and fonts',
        input_schema: {
            type: 'object' as const,
            properties: {
                name: { type: 'string', description: 'Theme name' },
                colors: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            slug: { type: 'string' },
                            name: { type: 'string' },
                            color: { type: 'string' },
                        },
                    },
                },
                fontFamilies: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            slug: { type: 'string' },
                            name: { type: 'string' },
                            fontFamily: { type: 'string' },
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
