// Turns today's website into a file that fills a new Sanity project: testimonials, FAQs, prices, scrolling messages and articles.
// Usage, in this folder: npm --prefix .. run build && node seed.mjs [folder of the built site, default ../dist] [--photos]
//   --photos  also downloads the articles' main photos from the old site, slowly, and adds them.
// Then: npx sanity dataset import seed/content.ndjson production
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { JSDOM } from "jsdom";

const args = process.argv.slice(2);
const withPhotos = args.includes("--photos");
const site = resolve(args.find((a) => !a.startsWith("--")) ?? "../dist");
mkdirSync("seed/photos", { recursive: true });

let count = 0;
const key = () => `k${(count++).toString(36).padStart(5, "0")}`;
const image = (file) => ({ _type: "image", _sanityAsset: `image@file://${file}` });
const docs = [];

// Testimonials, FAQs and messages, read from the finished pages.
const local = readdirSync("../public/photos");
const text = (node) => node.textContent.replace(/\s+/g, " ").trim();
for (const [id, path] of [["home", "."], ["inneredge", "inneredge-coaching"], ["speak", "speak-with-impact"], ["calm", "calm-in-chaos"]]) {
  const { document } = new JSDOM(readFileSync(`${site}/${path}/index.html`, "utf8")).window;
  docs.push({
    _id: `quotes-${id}`, _type: "quotes",
    items: [...document.querySelectorAll(".voice figure")].map((f) => {
      const who = f.querySelector("figcaption .font-semibold");
      const name = text(who), mark = f.querySelector(".marked"), src = f.querySelector("img")?.getAttribute("src");
      // The largest copy of the photo in this project.
      const stem = src?.match(/photos\/(.+)-\d+\.webp$/)?.[1];
      const photo = stem && local.filter((x) => x.startsWith(stem) && /^-\d+\.webp$/.test(x.slice(stem.length))).sort((a, b) => parseInt(b.slice(stem.length + 1)) - parseInt(a.slice(stem.length + 1)))[0];
      // A photo without smaller copies is used as it is.
      const own = src?.match(/\/images\/[^/?]+$/)?.[0];
      const file = photo ? resolve("../public/photos", photo) : own && resolve(`../public${own}`);
      if (src && !(file && existsSync(file))) throw new Error(`Photo not found: ${src}`);
      who.remove();
      return { _key: key(), _type: "quote", name, role: text(f.querySelector("figcaption > span:last-child")), words: text(f.querySelector("blockquote")).replace(/^“|”$/g, ""), ...(mark && { mark: text(mark) }), ...(file && { photo: image(file) }) };
    }),
  });
  docs.push({
    _id: `faqs-${id}`, _type: "faqs",
    items: [...document.querySelectorAll("#talk details")].map((d) => {
      const points = [...d.querySelectorAll("li")].map(text);
      return { _key: key(), _type: "faq", question: text(d.querySelector("summary")), answer: text(d.querySelector(".words p")), ...(points.length && { points }) };
    }),
  });
  const strip = document.querySelector(".strip .lines");
  if (strip) docs.push({ _id: `announcement-${id}`, _type: "announcement", show: !document.querySelector(".strip").hidden, lines: text(strip).split(" • ") });
  if (id === "speak" || id === "calm") (docs.find((d) => d._id === "prices") ?? (docs.push({ _id: "prices", _type: "prices" }), docs.at(-1)))[id] = text(document.querySelector(".price"));
}

// Articles: their HTML becomes Sanity's own format, so they can be edited.
function blocks(html) {
  const out = [];
  const { document } = new JSDOM(html).window;
  const flow = (el, more) => {
    const markDefs = [], children = [];
    const walk = (node, marks) => {
      for (const n of node.childNodes) {
        if (n.nodeType === 3) { if (n.data) children.push({ _key: key(), _type: "span", text: n.data.replace(/[ \t\r\n]+/g, " "), marks }); continue; }
        const tag = n.tagName?.toLowerCase();
        if (tag === "br") children.push({ _key: key(), _type: "span", text: "\n", marks });
        else if (tag === "strong" || tag === "em") walk(n, [...marks, tag]);
        else if (tag === "a") { const def = { _key: key(), _type: "link", href: n.getAttribute("href") }; markDefs.push(def); walk(n, [...marks, def._key]); }
        else if (tag && !["ul", "ol"].includes(tag)) walk(n, marks);
      }
    };
    walk(el, []);
    if (children.some((c) => c.text.trim())) out.push({ _key: key(), _type: "block", style: "normal", ...more, markDefs, children });
  };
  const list = (el, level) => {
    for (const li of el.children) {
      flow(li, { listItem: el.tagName === "OL" ? "number" : "bullet", level });
      for (const inner of li.querySelectorAll(":scope > ul, :scope > ol")) list(inner, level + 1);
    }
  };
  const top = (root) => {
    for (const el of root.children) {
      const tag = el.tagName.toLowerCase();
      const frame = tag === "iframe" ? el : el.querySelector("iframe");
      if (frame) out.push({ _key: key(), _type: "video", url: `https://www.youtube.com/watch?v=${frame.src.match(/embed\/([\w-]{11})/)[1]}`, title: frame.title });
      else if (tag === "ul" || tag === "ol") list(el, 1);
      else if (tag === "blockquote") for (const p of el.children.length ? el.children : [el]) flow(p, { style: "blockquote" });
      else if (tag === "table" || el.querySelector("table")) out.push({ _key: key(), _type: "table", rows: [...el.querySelectorAll("tr")].map((tr) => ({ _key: key(), _type: "row", cells: [...tr.children].map(text) })) });
      else if (["p", "h2", "h3", "h4"].includes(tag)) flow(el, { style: tag === "p" ? "normal" : tag === "h2" ? "h2" : "h3" });
      else top(el);
    }
  };
  top(document.body);
  return out;
}

for (const p of JSON.parse(readFileSync("../src/data/posts.json", "utf8"))) {
  const file = resolve("seed/photos", `${p.slug}.${p.image.split(".").pop()}`);
  if (withPhotos && !existsSync(file)) {
    const res = await fetch(p.image);
    if (res.ok) writeFileSync(file, Buffer.from(await res.arrayBuffer())); else console.error("photo not found:", p.image);
    await new Promise((r) => setTimeout(r, 1500)); // go gently on the live site
  }
  docs.push({
    _id: `article-${p.slug.slice(0, 100)}`, _type: "article", title: p.title, slug: { _type: "slug", current: p.slug }, publishedAt: p.date, excerpt: p.description, show: true,
    ...(p.category !== "Uncategorized" && { category: p.category === "Spiritualiity" ? "Spirituality" : p.category }),
    ...(existsSync(file) && { coverImage: { ...image(file), alt: p.alt } }),
    body: blocks(p.html),
  });
}

// A few old articles hold a hidden line mark that Sanity's importer takes for the end of a line.
writeFileSync("seed/content.ndjson", docs.map((d) => JSON.stringify(d).replace(/[\u2028\u2029]/g, " ")).join("\n") + "\n");
console.log(docs.length, "documents,", docs.filter((d) => d._type === "article").length, "articles,", docs.filter((d) => d.coverImage).length, "with a main photo → seed/content.ndjson");
