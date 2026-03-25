import type { ThemeJson } from '../types';

/**
 * Generate a WordPress theme.json file from the store's themeJson.
 */
export function generateThemeJsonFile(theme: ThemeJson): string {
    const themeJsonFile = {
        $schema: 'https://schemas.wp.org/wp/6.5/theme.json',
        version: 3,
        settings: {
            appearanceTools: true,
            color: {
                palette: theme.settings.color.palette.map((c) => ({
                    slug: c.slug,
                    name: c.name,
                    color: c.color,
                })),
            },
            typography: {
                fontFamilies: theme.settings.typography.fontFamilies.map(
                    (f) => ({
                        slug: f.slug,
                        name: f.name,
                        fontFamily: f.fontFamily,
                    })
                ),
                fontSizes: theme.settings.typography.fontSizes.map((s) => ({
                    slug: s.slug,
                    name: s.name,
                    size: s.size,
                })),
            },
            spacing: {
                units: theme.settings.spacing.units,
                blockGap: true,
            },
            layout: {
                contentSize: theme.settings.layout.contentSize,
                wideSize: theme.settings.layout.wideSize,
            },
        },
        styles: {
            color: {
                background: theme.styles.color.background,
                text: theme.styles.color.text,
            },
            typography: {
                fontFamily: theme.styles.typography.fontFamily,
                fontSize: theme.styles.typography.fontSize,
                lineHeight: theme.styles.typography.lineHeight,
            },
            elements: {
                link: {
                    color: {
                        text: theme.styles.elements.link.color.text,
                    },
                },
                heading: {
                    typography: {
                        fontFamily:
                            theme.styles.elements.heading.typography.fontFamily,
                        fontWeight:
                            theme.styles.elements.heading.typography.fontWeight,
                    },
                },
            },
            blocks: {},
        },
        templateParts: [] as { name: string; title: string; area: string }[],
    };

    return JSON.stringify(themeJsonFile, null, 4);
}
