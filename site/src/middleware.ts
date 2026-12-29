import { defineMiddleware } from "astro:middleware";
import { base, rebase } from "@/data/base";
import list from "@/data/photos.json";

// Photos with light copies in public/photos (made by scripts/photos.mjs): address → name, then widths.
const photos = list as unknown as Record<string, [string, ...number[]]>;

// Content keeps the original addresses; finished pages get the light copies, in the size each screen needs.
const lighten = (html: string) => html.replace(/<img\b[^>]*>/g, (tag) => {
  const src = tag.match(/\ssrc="([^"]+)"/)?.[1];
  // Sanity makes any size itself; the small round portraits need only one.
  const [, full, high] = src?.match(/^https:\/\/cdn\.sanity\.io\/.*\?w=(\d+)(?:&amp;h=(\d+))?/) ?? [];
  if (Number(full) > 400) {
    const size = (w: number) => src!.replace(`w=${full}`, `w=${w}`).replace(`h=${high}`, `h=${Math.round((w * Number(high)) / Number(full))}`);
    const sizes = /\ssizes=/.test(tag) ? "" : ` sizes="${/loading="lazy"/.test(tag) ? "auto, " : ""}100vw"`;
    return tag.replace(/\ssrc="/, `${sizes} srcset="${[480, 800, 1200].map((w) => `${size(w)} ${w}w`).join(", ")}" src="`);
  }
  // The list has no base path, which the preview adds to the site's own files.
  const found = src && photos[base && src.startsWith(`${base}/`) ? src.slice(base.length) : src];
  if (!found) return tag;
  const old = tag.match(/\ssrcset="([^"]+)"/)?.[1];
  // A srcset names the same photo in other sizes, the largest last.
  const [name, ...widths] = photos[old?.split(",").at(-1)?.trim().split(" ")[0] ?? ""] ?? found;
  const file = (w: number) => `${base}/photos/${name}-${w}.webp`;
  const set = widths.length > 1 ? ` srcset="${widths.map((w) => `${file(w)} ${w}w`).join(", ")}"` : "";
  // Browsers that can measure a lazy photo do so ("auto"); the rest use its width attribute, or the screen.
  const width = Number(tag.match(/\swidth="(\d+)"/)?.[1]);
  const sizes = set && !/\ssizes=/.test(tag) ? ` sizes="${/loading="lazy"/.test(tag) ? "auto, " : ""}${width && width < 600 ? `${width}px` : "100vw"}"` : "";
  return tag.replace(/\ssrcset="[^"]*"/, "").replace(/\ssrc="[^"]*"/, `${sizes}${set} src="${file(widths.find((w) => w >= 900) ?? widths.at(-1)!)}"`);
});

export const onRequest = defineMiddleware(async (_, next) => {
  const res = await next();
  if (!res.headers.get("content-type")?.includes("text/html")) return res;
  const html = lighten(await res.text());
  return new Response(base ? rebase(html) : html, res);
});
