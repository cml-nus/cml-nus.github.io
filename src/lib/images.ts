// Finds an image in src/assets/<folder>/ by file name, so data files only carry names.
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<ImageMetadata>('../assets/**/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' });

export function asset(folder: 'publications' | 'team' | 'gallery', file: string): ImageMetadata {
  const hit = files[`../assets/${folder}/${file}`];
  if (!hit) throw new Error(`Image "${file}" was not found in src/assets/${folder}/. Add the file or fix the name in the data file.`);
  return hit;
}
