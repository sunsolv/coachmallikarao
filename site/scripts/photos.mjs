// Makes light WebP copies of photos and lists them in src/data/photos.json; the middleware then serves those copies.
// Usage: node scripts/photos.mjs <file with one address per line> [folder of files already downloaded] [widths, such as 480,1200]
// An address is a full WordPress photo URL or a path in public/, such as /images/calm.webp.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const [list, cache = "", only = ""] = process.argv.slice(2);
const map = "src/data/photos.json";
const photos = existsSync(map) ? JSON.parse(readFileSync(map, "utf8")) : {};
mkdirSync("public/photos", { recursive: true });

for (const src of readFileSync(list, "utf8").split("\n").filter(Boolean)) {
  const name = src.replace(/^.*\/uploads\/|^\//, "").replaceAll("/", "_");
  let input;
  if (src.startsWith("/")) input = readFileSync(`public${src}`);
  else if (existsSync(`${cache}/${name}`)) input = readFileSync(`${cache}/${name}`);
  else {
    const res = await fetch(src);
    if (!res.ok) { console.error("not found", src); continue; }
    input = Buffer.from(await res.arrayBuffer());
    await new Promise((r) => setTimeout(r, 500)); // go gently on the live site
  }
  const image = sharp(input).rotate();
  const { width, height, orientation = 1 } = await sharp(input).metadata();
  const clear = /DSC3752-scaled|-green\.webp/.test(src); // the photos in the opening sections are shown large, so they keep more detail
  const full = Math.min(orientation > 4 ? height : width, /logo|rmcoach/i.test(src) ? 480 : clear ? 2560 : 2200); // client logos are shown small
  const widths = [...new Set([...[280, 480, 760, 960, 1600].filter((w) => w < full * 0.8), full])];
  if (only) widths.splice(0, widths.length, ...new Set(only.split(",").map((w) => Math.min(Number(w), full))));
  const id = name.replace(/\.\w+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  for (const w of widths) await image.clone().resize(w).webp({ quality: clear ? 88 : 76, effort: 6, smartSubsample: true }).toFile(`public/photos/${id}-${w}.webp`);
  photos[src] = [id, ...widths];
}
writeFileSync(map, JSON.stringify(photos, Object.keys(photos).sort(), 1).replace(/\n {2,}/g, " ").replace(/\n (?=\])/g, "") + "\n");
