import type { ThemeJson } from '../types';

/**
 * Generate CSS custom properties from theme.json settings.
 * These mirror what WordPress generates from theme.json, enabling
 * blocks that use preset classes (has-primary-color, has-small-font-size)
 * to render correctly.
 */
export function generateThemeCss(theme: ThemeJson): string {
    const lines: string[] = [];

    // Color palette → --wp--preset--color--{slug}
    for (const color of theme.settings.color.palette) {
        lines.push(`--wp--preset--color--${color.slug}: ${color.color};`);
    }

    // Font families → --wp--preset--font-family--{slug}
    for (const font of theme.settings.typography.fontFamilies) {
        lines.push(
            `--wp--preset--font-family--${font.slug}: ${font.fontFamily};`
        );
    }

    // Font sizes → --wp--preset--font-size--{slug}
    for (const size of theme.settings.typography.fontSizes) {
        lines.push(`--wp--preset--font-size--${size.slug}: ${size.size};`);
    }

    // Layout
    lines.push(
        `--wp--style--global--content-size: ${theme.settings.layout.contentSize};`
    );
    lines.push(
        `--wp--style--global--wide-size: ${theme.settings.layout.wideSize};`
    );

    // Spacing
    lines.push(
        `--wp--style--block-gap: ${theme.settings.spacing.blockGap};`
    );

    // Global styles
    lines.push(`background-color: ${theme.styles.color.background};`);
    lines.push(`color: ${theme.styles.color.text};`);
    lines.push(`font-family: ${theme.styles.typography.fontFamily};`);
    lines.push(`font-size: ${theme.styles.typography.fontSize};`);
    lines.push(`line-height: ${theme.styles.typography.lineHeight};`);

    // Generate preset utility classes that WordPress blocks use
    const classRules: string[] = [];

    // Color classes: .has-{slug}-color, .has-{slug}-background-color
    for (const color of theme.settings.color.palette) {
        classRules.push(
            `.has-${color.slug}-color { color: var(--wp--preset--color--${color.slug}) !important; }`
        );
        classRules.push(
            `.has-${color.slug}-background-color { background-color: var(--wp--preset--color--${color.slug}) !important; }`
        );
    }

    // Font family classes: .has-{slug}-font-family
    for (const font of theme.settings.typography.fontFamilies) {
        classRules.push(
            `.has-${font.slug}-font-family { font-family: var(--wp--preset--font-family--${font.slug}) !important; }`
        );
    }

    // Font size classes: .has-{slug}-font-size
    for (const size of theme.settings.typography.fontSizes) {
        classRules.push(
            `.has-${size.slug}-font-size { font-size: var(--wp--preset--font-size--${size.slug}) !important; }`
        );
    }

    // Link color
    classRules.push(
        `a { color: ${theme.styles.elements.link.color.text}; }`
    );

    // Heading styles
    classRules.push(
        `h1, h2, h3, h4, h5, h6 { font-family: ${theme.styles.elements.heading.typography.fontFamily}; font-weight: ${theme.styles.elements.heading.typography.fontWeight}; }`
    );

    return `body { ${lines.join(' ')} }\n${classRules.join('\n')}`;
}

/**
 * Transform theme.json into BlockEditorProvider settings format.
 */
export function themeJsonToEditorSettings(
    theme: ThemeJson
): Record<string, unknown> {
    return {
        isPreviewMode: true,
        __experimentalBlockPatterns: [],
        __experimentalFeatures: {
            color: {
                palette: {
                    default: theme.settings.color.palette.map((c) => ({
                        ...c,
                    })),
                },
            },
            typography: {
                fontFamilies: {
                    default: theme.settings.typography.fontFamilies.map(
                        (f) => ({ ...f })
                    ),
                },
                fontSizes: {
                    default: theme.settings.typography.fontSizes.map(
                        (s) => ({ ...s })
                    ),
                },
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
    };
}
