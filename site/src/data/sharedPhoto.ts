import list from "./photos.json";

const photos = list as unknown as Record<string, [string, ...number[]]>;

/** The full address of a photo for other services (link previews, Google): our own copy where there is one. */
export function sharedPhoto(src?: string | null) {
  const [name, ...widths] = photos[src ?? ""] ?? [];
  return name ? new URL(`/photos/${name}-${widths.at(-1)}.webp`, import.meta.env.SITE).href : src;
}
