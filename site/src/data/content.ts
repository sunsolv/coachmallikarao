// What the editors publish in Sanity: articles, testimonials, FAQs and prices (forms: sanity/schemas). Read while pages are made, never in the browser.
// Until Sanity is connected (PUBLIC_SANITY_PROJECT_ID), and for anything not filled in there, the words in this project are used.
import { toHTML, uriLooksSafe } from "@portabletext/to-html";

export type ContentPage = "home" | "inneredge" | "speak" | "calm";
export type Quote = { name: string; role: string; words: string; mark?: string; photo?: string };
export type Faq = { q: string; a: string; list?: string[] };

const project = import.meta.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = import.meta.env.PUBLIC_SANITY_DATASET || "production";
// SANITY_API_URL is only for trying the site with a stand-in for Sanity.
const api = process.env.SANITY_API_URL || `https://${project}.apicdn.sanity.io`;

async function ask<T>(query: string, params: Record<string, string> = {}): Promise<T | null> {
  if (!project) return null;
  try {
    const search = new URLSearchParams({ query, ...Object.fromEntries(Object.entries(params).map(([k, v]) => [`$${k}`, JSON.stringify(v)])) });
    const res = await fetch(`${api}/v2025-02-19/data/query/${dataset}?${search}`, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`Sanity answered ${res.status}`);
    return (await res.json()).result as T;
  } catch (error) {
    // Better no new version of the site than one with old words in it.
    if (import.meta.env.PROD) throw error;
    console.warn("Sanity could not be read; showing the words in the project.", error);
    return null;
  }
}

const once = <T,>(read: (page: ContentPage) => Promise<T>) => {
  const kept = new Map<ContentPage, Promise<T>>();
  // While developing, every visit asks again, so a change in Sanity shows at once.
  return (page: ContentPage) => {
    if (import.meta.env.DEV) return read(page);
    if (!kept.has(page)) kept.set(page, read(page));
    return kept.get(page)!;
  };
};

/** The page's testimonials in the order of their places, or null to keep the ones written in the page. */
export const quotesFor = once(async (page) => {
  const items = await ask<Quote[]>(`*[_id == $id][0].items[]{name, "role": coalesce(role, ""), words, mark, "photo": photo.asset->url + "?w=160&h=160&fit=crop&auto=format"}`, { id: `quotes-${page}` });
  return items?.length ? items : null;
});

export async function faqsFor(page: ContentPage, own: Faq[]): Promise<Faq[]> {
  const items = await ask<Faq[]>(`*[_id == $id][0].items[]{"q": question, "a": answer, "list": points}`, { id: `faqs-${page}` });
  return items?.length ? items.map(({ q, a, list }) => ({ q, a, ...(list?.length && { list }) })) : own;
}

export async function pricesOr<T extends Record<string, string>>(own: T): Promise<T> {
  const found = await ask<Partial<T>>(`*[_id == "prices"][0]{speak, calm}`);
  return { ...own, ...Object.fromEntries(Object.entries(found ?? {}).filter(([, v]) => v)) };
}

const safe = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** The words of a testimonial with the chosen part highlighted. */
export function marked({ words, mark }: Quote) {
  const at = mark ? words.indexOf(mark) : -1;
  return `“${at < 0 ? safe(words) : `${safe(words.slice(0, at))}<span class="marked">${safe(mark!)}</span>${safe(words.slice(at + mark!.length))}`}”`;
}

const video = (url: string) => url.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/)?.[1];

export const articleHtml = (body: any[]) => toHTML(body, {
  components: {
    marks: {
      link: ({ children, value }) => (uriLooksSafe(value?.href ?? "") ? `<a href="${safe(value.href)}">${children}</a>` : children),
    },
    types: {
      image: ({ value }) => (value.url ? `<img src="${safe(value.url)}?w=1200&amp;auto=format" alt="${safe(value.alt ?? "")}" loading="lazy">` : ""),
      video: ({ value }) => (video(value.url ?? "") ? `<iframe src="https://www.youtube.com/embed/${video(value.url)}?feature=oembed" title="${safe(value.title ?? "Video")}" loading="lazy" allowfullscreen></iframe>` : ""),
      table: ({ value }) => {
        const [head, ...rows] = (value.rows ?? []).map((r: { cells?: string[] }) => r.cells ?? []) as string[][];
        const row = (cells: string[], tag: string) => `<tr>${cells.map((c) => `<${tag}>${safe(c)}</${tag}>`).join("")}</tr>`;
        return head ? `<table><thead>${row(head, "th")}</thead><tbody>${rows.map((r) => row(r, "td")).join("")}</tbody></table>` : "";
      },
    },
  },
});

type Found = { slug: string; title: string; show: boolean; date: string; modified: string; touched: boolean; newPhoto?: boolean; category: string; description: string; image?: string; alt?: string; width?: number; height?: number; body: any[] };

/** Published articles, or null when Sanity is not connected. Hidden ones come along, so that they also hide the copy in this project. */
export const articles = async () => (await ask<Found[]>(`*[_type == "article" && defined(slug.current)]{
  "slug": slug.current, title, "show": show != false, "date": publishedAt, "modified": string::split(_updatedAt, "T")[0], "touched": dateTime(_updatedAt) - dateTime(_createdAt) > 3600, "newPhoto": dateTime(coverImage.asset->_createdAt) - dateTime(_createdAt) > 3600,
  "category": coalesce(category, "Uncategorized"), "description": excerpt,
  "image": coverImage.asset->url, "alt": coverImage.alt, "width": coverImage.asset->metadata.dimensions.width, "height": coverImage.asset->metadata.dimensions.height,
  "body": body[]{..., _type == "image" => {"url": asset->url}}
}`))?.map(({ body, image, ...a }) => ({
  ...a, alt: a.alt ?? "", width: a.width ?? null, height: a.height ?? null, html: articleHtml(body ?? []),
  image: image ? `${image}?w=1600&fit=max&auto=format` : "", card: image ? `${image}?w=768&h=432&fit=crop&auto=format` : "",
}));
