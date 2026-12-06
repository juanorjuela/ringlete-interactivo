export type MosaicMediaType = 'image' | 'video' | 'placeholder';

export type MosaicMediaItem = {
  id: string;
  type: MosaicMediaType;
  src?: string;
  poster?: string;
  alt: string;
  placeholderHue: number;
};

const imageModules = import.meta.glob('../assets/texturas-percutivas/images/*.{png,jpg,jpeg,webp,avif}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;
const videoModules = import.meta.glob('../assets/texturas-percutivas/videos/*.{mp4,webm,mov,m4v}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const HUES = [14, 32, 48, 197, 226, 278, 329];

function fileNameFromPath(path: string): string {
  const parts = path.split('/');
  return parts[parts.length - 1] ?? 'asset';
}

function sortEntries(input: Record<string, string>): Array<[string, string]> {
  return Object.entries(input).sort(([left], [right]) => left.localeCompare(right));
}

function seededHue(index: number): number {
  return HUES[index % HUES.length] ?? 32;
}

export function loadTexturasMedia(): MosaicMediaItem[] {
  const imageItems = sortEntries(imageModules).map(([path, src], index) => ({
    id: `image-${index + 1}`,
    type: 'image' as const,
    src,
    alt: `Texturas Percutivas image ${index + 1} (${fileNameFromPath(path)})`,
    placeholderHue: seededHue(index),
  }));

  const baseVideoIndex = imageItems.length;
  const videoItems = sortEntries(videoModules).map(([path, src], index) => ({
    id: `video-${index + 1}`,
    type: 'video' as const,
    src,
    alt: `Texturas Percutivas video ${index + 1} (${fileNameFromPath(path)})`,
    placeholderHue: seededHue(baseVideoIndex + index),
  }));

  return [...imageItems, ...videoItems];
}

export function buildMediaDeck(totalSlots: number): MosaicMediaItem[] {
  const loaded = loadTexturasMedia();

  const shuffledLoaded = [...loaded].sort(() => Math.random() - 0.5);
  const result: MosaicMediaItem[] = [];

  for (const item of shuffledLoaded) {
    if (result.length >= totalSlots) break;
    result.push(item);
  }

  while (result.length < totalSlots) {
    const idx = result.length;
    result.push({
      id: `placeholder-${idx + 1}`,
      type: 'placeholder',
      alt: `Placeholder tile ${idx + 1}`,
      placeholderHue: seededHue(idx),
    });
  }

  return result.sort(() => Math.random() - 0.5);
}
