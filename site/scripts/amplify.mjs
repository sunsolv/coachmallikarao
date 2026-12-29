// Packs the built site (dist) for AWS Amplify: .amplify/static with the rules for serving it. Runs there after the build (amplify.jsonc).
// Without these rules a missing page shows only "Not Found", and browsers ask again for files that never change.
import { cp, mkdir, readdir, rm, writeFile } from "node:fs/promises";

const out = new URL("../.amplify/", import.meta.url);
const site = new URL("static/", out);
await rm(out, { recursive: true, force: true });
await mkdir(out);
await cp(new URL("../dist/", import.meta.url), site, { recursive: true });

const plain = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const files = (await readdir(site, { recursive: true })).map((f) => f.replaceAll("\\", "/"));
const pages = files.filter((f) => f.endsWith("/index.html")).map((f) => plain(f.slice(0, -"/index.html".length)));
const single = files.filter((f) => !f.includes("/") && f.includes(".") && f !== "404.html").map(plain);
const kept = (seconds, more = "") => ({ kind: "static", cacheControl: `public, max-age=${seconds}${more}` });

// Amplify refuses a very long rule, so the pages are spread over several.
const groups = [[]];
for (const page of pages) {
  if (groups.at(-1).join("|").length + page.length > 200) groups.push([]);
  groups.at(-1).push(page);
}

const manifest = {
  version: 1,
  staticAssets: "static",
  compute: {},
  // The first rule that fits is used; "headers" adds to the ones after it.
  routes: [
    { source: "^/.*$", target: { kind: "headers" }, headers: { "X-Frame-Options": "SAMEORIGIN" } },
    { source: "^/_astro/.*$", target: kept(31536000, ", immutable") }, // their names change with their content
    { source: "^/(images|photos|logos)/.*$", target: kept(86400) },
    { source: "^/$", target: { kind: "static" } },
    { source: `^/(${single.join("|")})$`, target: { kind: "static" } },
    ...groups.map((some) => ({ source: `^/(${some.join("|")})/?$`, target: { kind: "static" } })),
    { source: "^/404\\.html$", target: { kind: "static" }, statusCode: 404 },
    { source: "^/.*$", target: { kind: "rewrite", targetUri: "/404.html" }, statusCode: 404 },
  ],
};
await writeFile(new URL("deployment-manifest.json", out), JSON.stringify(manifest, null, 2));
console.log(`Packed ${pages.length + 1} pages for Amplify.`);
