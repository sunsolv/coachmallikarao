import { pageCount, pageHref } from "@/data/blogPaging";
import pages from "@/data/pages.json";
import { posts } from "@/data/posts";
import { nav, servicePages, site } from "@/data/site";

export function GET() {
  const urls: { path: string; modified?: string }[] = [
    ...nav.map((n) => ({ path: n.href })),
    ...servicePages.map((path) => ({ path })),
    { path: "/apply/inneredge/" },
    { path: "/apply/speak-with-impact/" },
    ...Array.from({ length: pageCount - 1 }, (_, i) => ({ path: pageHref(i + 2) })),
    ...pages.map((p) => ({ path: `/${p.path}/` })),
    ...posts.map((p) => ({ path: `/experiences/${p.slug}/`, modified: p.modified })),
  ];
  const rows = urls.map((u) => `<url><loc>${site}${u.path}</loc>${u.modified ? `<lastmod>${u.modified}</lastmod>` : ""}</url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`, { headers: { "Content-Type": "application/xml" } });
}
