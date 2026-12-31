// Draws every model in architecture/ with Driftwood (the npm package
// @brignano/driftwood): an interactive page at /architecture/<name>/, and the
// picture of it that the case study shows, in light and dark.
//
//   npm run driftwood        (also the first step of `npm run build`)
//
// The output goes to public/architecture/, which git ignores: it's drawn again
// on every build, so it can't fall behind the models. See docs/driftwood.md.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const models = path.join(root, "architecture");
const out = path.join(root, "public", "architecture");
const pkgDir = path.join(root, "node_modules", "@brignano", "driftwood");
const { bin } = JSON.parse(fs.readFileSync(path.join(pkgDir, "package.json"), "utf8"));
const cli = path.join(pkgDir, typeof bin === "string" ? bin : bin.driftwood);
const driftwood = (...args) => execFileSync(process.execPath, [cli, ...args], { stdio: ["ignore", "ignore", "inherit"] });

function replaceOnce(html, pattern, replacement, label) {
  if (html.split(pattern).length !== 2) throw new Error(`driftwood: expected exactly one ${label} in the page it drew`);
  return html.replace(pattern, () => replacement);
}

fs.rmSync(out, { recursive: true, force: true });
const work = fs.mkdtempSync(path.join(os.tmpdir(), "driftwood-"));
try {
  for (const file of fs.readdirSync(models).filter((f) => f.endsWith(".yaml")).sort()) {
    const slug = path.basename(file, ".yaml");
    const model = path.join(models, file);
    const dest = path.join(out, slug);
    const name = fs.readFileSync(model, "utf8").match(/^name: (.+)$/m)?.[1];
    if (!name) throw new Error(`driftwood: ${file} needs a name`);
    driftwood("validate", model);

    // Driftwood titles the page after the folder it scans.
    const folder = path.join(work, name);
    fs.mkdirSync(folder);
    fs.copyFileSync(model, path.join(folder, "architecture.yaml"));
    // This site's own Cloudflare settings are here, so Driftwood reads them too.
    if (slug === "this-website") fs.copyFileSync(path.join(root, "wrangler.jsonc"), path.join(folder, "wrangler.jsonc"));
    const drawn = path.join(work, `${slug}-out`);
    // --public leaves out hosts, ids and settings that aren't already public.
    driftwood("scan", folder, "--public", "--no-open", "--out-dir", drawn);

    fs.mkdirSync(dest, { recursive: true });
    for (const theme of ["light", "dark"]) {
      driftwood("render", model, "--public", "--detail", "flow", "--theme", theme, "-o", path.join(dest, `${theme}.svg`));
    }

    // The site's security policy blocks inline scripts, so the page's script
    // becomes a file. (Its data block is JSON, which browsers don't run.)
    let html = fs.readFileSync(path.join(drawn, "index.html"), "utf8");
    const start = html.indexOf("<script>");
    const end = html.indexOf("</script>", start);
    if (start < 0 || end < 0) throw new Error("driftwood: no script in the page it drew");
    const script = html.slice(start + "<script>".length, end);
    fs.writeFileSync(path.join(dest, "page.js"), script);
    html = replaceOnce(html, `<script>${script}</script>`, '<script src="page.js"></script>', "inline script");
    // Its own wording is for a local scan ("juasoh.com · local").
    html = html.replace(/<title>[^<]*<\/title>/, () => `<title>How ${name} fits together</title>`);
    html = html.replace(/<p class="eyebrow">[^<]*<\/p>\s*<h1>[^<]*<\/h1>/, () => `<h1>How ${name} fits together</h1>`);
    if (html.includes("· local")) throw new Error("driftwood: the page's heading has changed, update scripts/driftwood.mjs");
    html = replaceOnce(
      html,
      "</head>",
      `<meta name="robots" content="noindex">\n<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n</head>`,
      "</head>"
    );
    html = replaceOnce(
      html,
      "<body>",
      `<body>\n<p style="margin:0;padding:10px 24px;font-size:14px;border-bottom:1px solid var(--line)"><a href="/work/${slug}#architecture" style="color:inherit">Back to the case study</a> · Drawn with <a href="https://www.npmjs.com/package/@brignano/driftwood" style="color:inherit">Driftwood</a></p>`,
      "<body>"
    );
    fs.writeFileSync(path.join(dest, "index.html"), html);
    console.log(`drew /architecture/${slug}/`);
  }
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}
