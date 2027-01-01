import type { ImageMetadata } from 'astro';

const images = import.meta.glob<ImageMetadata>('/src/generated/readme-images/*.{png,jpg,jpeg,webp,gif,avif,svg}', {
  eager: true,
  import: 'default',
});

/** An image saved by the GitHub loader. `still` is the first frame if the image is an animation. */
export function getReadmeImage(file: string): { original: ImageMetadata; still?: ImageMetadata } {
  const original = images[`/src/generated/readme-images/${file}`];
  if (!original) throw new Error(`README image ${file} is missing. Delete .astro/ and build again.`);
  return { original, still: images[`/src/generated/readme-images/${file}.still.png`] };
}
