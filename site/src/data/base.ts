// GitHub Pages serves the site under /<repository>; empty everywhere else.
export const base = import.meta.env.BASE_URL.replace(/\/$/, "");

// Links are written from the root. Middleware adds the prefix to finished pages;
// React components, which also draw in the browser, add `base` themselves.
export const rebase = (html: string) =>
  base ? html.replace(/(\s(?:href|src))="(\/(?!\/)[^"]*)"/g, (all, attr, url) => (url === base || url.startsWith(`${base}/`) ? all : `${attr}="${base}${url}"`)) : html;
