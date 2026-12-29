// The articles: those exported from the old WordPress site, with those published in Sanity added. In Sanity the same address replaces the exported one.
import { articles } from "./content";
import data from "./posts.json";

type Post = Omit<(typeof data)[number], "width" | "height"> & { width: number | null; height: number | null };

// The old site's small cut of each photo is not needed: the photo itself has light copies in public/photos.
const exported = data.map((p) => ({ ...p, card: p.image }));
const edited = (await articles()) ?? [];
// An article that was brought over keeps our own light copies of its photo, until another photo is chosen in Sanity.
for (const a of edited) if (!a.image || !a.newPhoto) { const old = exported.find((p) => p.slug === a.slug); if (old) Object.assign(a, { image: old.image, card: old.card, alt: a.alt || old.alt, width: old.width, height: old.height }); }
// One that was brought over and not edited since keeps the day it was really last changed.
for (const a of edited) if (!a.touched) a.modified = exported.find((p) => p.slug === a.slug)?.modified ?? a.modified;
const taken = new Set(edited.map((a) => a.slug));
const places = new Map(exported.map((p, i) => [p.slug, i]));
const place = (p: { slug: string }) => places.get(p.slug) ?? -1;
export const posts: Post[] = [...edited.filter((a) => a.show), ...(exported as Post[]).filter((p) => !taken.has(p.slug))]
  // Newest first. Of one day, new articles come first and the exported ones keep their order.
  .sort((a, b) => b.date.localeCompare(a.date) || place(a) - place(b));
export const formatDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
