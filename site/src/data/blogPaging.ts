import { posts } from "@/data/posts";

export const perPage = 9;
export const pageCount = Math.ceil(posts.length / perPage);
export const pageHref = (n: number) => (n === 1 ? "/blog/" : `/blog/page/${n}/`);
