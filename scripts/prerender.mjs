// Pre-renders every route to static HTML after `vite build`, so search
// engines and link previews get real content and per-page metadata instead
// of an empty <div id="root">. The browser then hydrates that HTML.
//
// Output: dist/index.html, dist/work.html, dist/work/<slug>.html, …, plus
// dist/404.html (served with a real 404 status) and dist/sitemap.xml.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const SITE_URL = "https://juasoh.com";

const { render, routes, privateRoutes = [], feed } = await import(pathToFileURL(path.join(root, "dist-ssr", "entry-server.js")).href);
const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");

const escapeAttr = (value) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// JSON inside <script> must not be able to close the tag.
const safeJson = (data) => JSON.stringify(data).replace(/</g, "\\u003c");

function replaceOnce(html, pattern, replacement, label) {
  const found = typeof pattern === "string" ? html.includes(pattern) : pattern.test(html);
  if (!found) throw new Error(`prerender: template is missing ${label}`);
  return html.replace(pattern, replacement);
}

function page(url) {
  const { html: appHtml, head } = render(url);
  if (!head) throw new Error(`prerender: ${url} rendered no <Seo>`);

  let html = template;
  const meta = (attr, key, value) => {
    html = replaceOnce(
      html,
      new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*/?>`),
      `<meta ${attr}="${key}" content="${escapeAttr(value)}" />`,
      `${attr}=${key}`
    );
  };

  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${escapeAttr(head.title)}</title>`, "<title>");
  meta("name", "description", head.description);
  meta("name", "robots", head.noindex ? "noindex" : "index, follow, max-image-preview:large");
  meta("property", "og:type", head.ogType);
  meta("property", "og:url", head.canonical);
  meta("property", "og:title", head.title);
  meta("property", "og:description", head.description);
  meta("name", "twitter:title", head.title);
  meta("name", "twitter:description", head.description);
  meta("property", "og:image", head.image);
  meta("property", "og:image:alt", head.imageAlt);
  meta("name", "twitter:image", head.image);
  html = replaceOnce(
    html,
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    head.noindex ? "" : `<link rel="canonical" href="${head.canonical}" />`,
    "canonical"
  );
  const jsonLd = head.jsonLd
    .map((data) => `<script type="application/ld+json" data-page-jsonld>${safeJson(data)}</script>`)
    .join("\n    ");
  html = html.replace("</head>", `  ${jsonLd}\n  </head>`);
  html = replaceOnce(html, '<div id="root"></div>', `<div id="root">${appHtml}</div>`, "#root");
  return html;
}

const outFile = (url) => (url === "/" ? "index.html" : `${url.slice(1)}.html`);

for (const url of [...routes, ...privateRoutes]) {
  const file = path.join(dist, outFile(url));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page(url));
  console.log(`prerendered ${url} -> dist/${outFile(url)}`);
}

fs.writeFileSync(path.join(dist, "404.html"), page("/404-not-found"));
console.log("prerendered 404 -> dist/404.html");

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map((url) => `  <url><loc>${SITE_URL}${url === "/" ? "/" : url}</loc><lastmod>${today}</lastmod></url>`)
  .join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap);
console.log(`wrote dist/sitemap.xml (${routes.length} URLs)`);

// RSS 2.0 feed of /notes. Dates are noon UTC so no reader shifts them a day.
const escapeXml = (value) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rssDate = (iso) => new Date(`${iso}T12:00:00Z`).toUTCString();
const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(feed.title)}</title>
    <link>${SITE_URL}/notes</link>
    <description>${escapeXml(feed.description)}</description>
    <language>en-us</language>
    <atom:link href="${SITE_URL}${feed.path}" rel="self" type="application/rss+xml" />
    <lastBuildDate>${rssDate(feed.items[0].published)}</lastBuildDate>
${feed.items
  .map(
    (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${SITE_URL}${item.path}</link>
      <guid isPermaLink="true">${SITE_URL}${item.path}</guid>
      <pubDate>${rssDate(item.published)}</pubDate>
      <category>${escapeXml(item.kind)}</category>
      <description>${escapeXml(item.summary)}</description>
    </item>`
  )
  .join("\n")}
  </channel>
</rss>
`;
fs.writeFileSync(path.join(dist, feed.path.slice(1)), rss);
console.log(`wrote dist${feed.path} (${feed.items.length} items)`);

// Content-Security-Policy: allow each inline <script> in the template by its
// hash (see public/_headers). JSON-LD blocks aren't executed, so they're skipped.
const headersFile = path.join(dist, "_headers");
const HASH_TOKEN = "__INLINE_SCRIPT_HASHES__";
const headers = fs.readFileSync(headersFile, "utf8");
if (!headers.includes(HASH_TOKEN)) throw new Error(`prerender: dist/_headers is missing ${HASH_TOKEN}`);
const inlineHashes = [...template.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)].map(
  (m) => `'sha256-${crypto.createHash("sha256").update(m[1], "utf8").digest("base64")}'`
);
fs.writeFileSync(headersFile, headers.replaceAll(HASH_TOKEN, inlineHashes.join(" ")));
console.log(`wrote dist/_headers (${inlineHashes.length} inline script hash${inlineHashes.length === 1 ? "" : "es"})`);
