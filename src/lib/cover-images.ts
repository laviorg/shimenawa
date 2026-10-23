import type { ImageMetadata } from 'astro';

const modules = import.meta.glob<{ default: ImageMetadata }>('../assets/covers/*.jpg', {
  eager: true,
});

const covers = new Map<string, ImageMetadata>(
  Object.entries(modules).map(([path, mod]) => {
    const file = path.split('/').pop();
    if (!file) {
      throw new Error(`Caminho de capa inválido: ${path}`);
    }
    return [file.replace(/\.jpg$/, ''), mod.default];
  }),
);

/** Srcset compartilhado. O candidato móvel fica perto de 768px; 1200+ permanece para o Discover. */
export const heroWidths = [640, 768, 1200, 1600, 2000];
export const heroSizes =
  '(min-width: 1260px) 1180px, (min-width: 800px) calc(100vw - 80px), calc(100vw - 40px)';
export const cardWidths = [480, 640, 768];
export const cardSizes = '(min-width: 800px) 720px, calc(100vw - 40px)';
export const coverQuality = 50;

export function coverImage(slug: string): ImageMetadata {
  const image = covers.get(slug);
  if (!image) {
    throw new Error(
      `Capa ausente para a matéria "${slug}". Adicione src/assets/covers/${slug}.jpg.`,
    );
  }
  return image;
}
