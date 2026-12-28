// The articles: those exported from the old WordPress site, with those published in Sanity added. In Sanity the same address replaces the exported one.
import { articles } from "./content";
import data from "./posts.json";

type Post = Omit<(typeof data)[number], "width" | "height"> & { width: number | null; height: number | null };

const edited = (await articles()) ?? [];
// An article brought over without its photo keeps the one it had.
for (const a of edited) if (!a.image) { const old = data.find((p) => p.slug === a.slug); if (old) Object.assign(a, { image: old.image, card: old.card, alt: old.alt, width: old.width, height: old.height }); }
const taken = new Set(edited.map((a) => a.slug));
export const posts: Post[] = [...edited.filter((a) => a.show), ...(data as Post[]).filter((p) => !taken.has(p.slug))].sort((a, b) => b.date.localeCompare(a.date));
export const formatDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
