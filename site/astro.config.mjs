import preact from "@astrojs/preact";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import { createHash } from "node:crypto";
import { glob, readFile, rename, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

// Puts the styles inside a page, so its first screen needs no second trip to the server,
// and names the main photo ahead of them, so it starts to load at once.
const stylesInside = (pages) => ({
  name: "styles-inside",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      for (const page of pages) {
        const file = new URL(`${page}/index.html`, dir);
        let html = await readFile(file, "utf8");
        for (const [tag, address] of [...html.matchAll(/<link rel="stylesheet" href="[^"]*?(_astro\/[^"]+\.css)"[^>]*>/g)]) {
          const css = await readFile(new URL(address, dir), "utf8");
          html = html.replace(tag, () => `<style>${css}</style>`);
        }
        const photo = html.match(/<img\b[^>]*fetchpriority="high"[^>]*>/)?.[0] ?? "";
        const [sizes, set] = ["sizes", "srcset"].map((name) => photo.match(new RegExp(`\\s${name}="([^"]+)"`))?.[1]);
        // After the viewport tag: before it, a phone would measure itself as a desktop and fetch the large photo too.
        if (sizes && set) html = html.replace(/<meta name="viewport"[^>]*>/, (tag) => `${tag}<link rel="preload" as="image" fetchpriority="high" imagesizes="${sizes}" imagesrcset="${set}">`);
        await writeFile(file, html);
      }
    },
  },
});

// Tells the browser what each page may load and run, so a script that someone slips in does nothing.
// A new outside service (video, form, analytics) must be added here, or the browser will block it.
const locked = () => ({
  name: "locked",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      const answers = [process.env.AMPLIFY_BACKEND_URL && new URL(process.env.AMPLIFY_BACKEND_URL).origin, process.env.PUBLIC_SANITY_PROJECT_ID && `https://${process.env.PUBLIC_SANITY_PROJECT_ID}.apicdn.sanity.io`];
      const root = fileURLToPath(dir);
      // Style files carry the name of our source file too: Faqs.BGrxLlRd.css → BGrxLlRd.css.
      const styles = [];
      for await (const name of glob("_astro/*.*.css", { cwd: root })) {
        const [old, short] = [name.slice(7), name.slice(7).split(".").slice(-2).join(".")];
        await rename(new URL(name, dir), new URL(`_astro/${short}`, dir));
        styles.push([old, short]);
      }
      const plain = (text) => styles.reduce((all, [old, short]) => all.replaceAll(old, short), text);
      for await (const name of glob("_astro/*.js", { cwd: root })) {
        const code = await readFile(new URL(name, dir), "utf8");
        if (plain(code) !== code) await writeFile(new URL(name, dir), plain(code));
      }
      for await (const name of glob("**/*.html", { cwd: root })) {
        const file = new URL(name, dir);
        // The part's name in "opts" is only used in error messages.
        const html = plain(await readFile(file, "utf8")).replace(/(<astro-island\b[^>]*?\sopts="{&quot;name&quot;:&quot;)\w+/g, "$1part");
        // The page's own inline scripts are allowed by their fingerprint.
        const own = [...html.matchAll(/<script\b(?![^>]*(?:\ssrc=|ld\+json))[^>]*>([\s\S]*?)<\/script>/g)].map(([, code]) => `'sha256-${createHash("sha256").update(code).digest("base64")}'`);
        const rules = [
          "default-src 'self'",
          ["script-src 'self'", ...new Set(own)].join(" "),
          "style-src 'self' 'unsafe-inline'",
          `img-src 'self' data: https://mallikarao.com https://i.ytimg.com${process.env.PUBLIC_SANITY_PROJECT_ID ? " https://cdn.sanity.io" : ""}`,
          ["connect-src 'self'", ...answers.filter(Boolean)].join(" "),
          "frame-src https://www.youtube-nocookie.com https://www.youtube.com",
          "object-src 'none'", "base-uri 'self'", "form-action 'self'",
        ].join("; ");
        await writeFile(file, html.replace(/<meta charset="utf-8"[^>]*>/i, (tag) => `${tag}<meta http-equiv="Content-Security-Policy" content="${rules}"><meta name="referrer" content="strict-origin-when-cross-origin">`));
      }
      // Files the Mac leaves in folders.
      for await (const name of glob("**/.DS_Store", { cwd: root })) await rm(new URL(name, dir));
    },
  },
});

const home = (process.env.BASE_PATH ?? "").replace(/\/$/, "");

export default defineConfig({
  site: "https://mallikarao.com",
  // Set only by the GitHub Pages workflow, which serves the site under /<repository>.
  base: process.env.BASE_PATH || "/",
  // Keeps the same URLs as the current WordPress site.
  trailingSlash: "always",
  // Pages of the old site that are gone: testimonials (the home page carries client words) and contact (every page ends with the form).
  redirects: { "/success-stories": `${home}/`, "/contact": `${home}/#contact` },
  // Preact runs the same React code in a tenth of the download.
  integrations: [preact({ compat: true }), stylesInside([".", "inneredge-coaching", "speak-with-impact", "calm-in-chaos"]), locked()],
  vite: {
    plugins: [tailwindcss()],
    // Published files get neutral names instead of the names of our source files.
    environments: { client: { build: { sourcemap: false, rollupOptions: { output: { entryFileNames: "_astro/[hash].js", chunkFileNames: "_astro/[hash].js" } } } } },
    // Set by Amplify. Both are safe in the browser: the key can only do what the migrations allow.
    // Without them (GitHub Pages) the forms say that nothing was sent.
    define: {
      "import.meta.env.AMPLIFY_BACKEND_URL": JSON.stringify(process.env.AMPLIFY_BACKEND_URL ?? ""),
      "import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY": JSON.stringify(process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? ""),
    },
  },
  devToolbar: { enabled: false },
  // Downloaded at build time and served from the site; only pages that ask for them load them.
  fonts: [
    { provider: fontProviders.google(), name: "Cormorant Garamond", cssVariable: "--font-display", weights: ["300 700"], styles: ["normal", "italic"], subsets: ["latin"], fallbacks: ["Georgia", "serif"] },
  ],
});
