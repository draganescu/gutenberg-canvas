import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { ThemeFile } from './theme-builder';

/**
 * Build a .zip file from theme files and trigger a download.
 */
export async function downloadThemeZip(
    themeSlug: string,
    files: ThemeFile[]
): Promise<void> {
    const zip = new JSZip();
    const folder = zip.folder(themeSlug);

    if (!folder) {
        throw new Error('Failed to create zip folder');
    }

    for (const file of files) {
        folder.file(file.path, file.content);
    }

    const blob = await zip.generateAsync({ type: 'blob' });
    saveAs(blob, `${themeSlug}.zip`);
}
