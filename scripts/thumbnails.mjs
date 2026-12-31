// Generates the card thumbnails in public/thumbs/, one per project or case
// study, named after its slug.
//
//   npm run thumbs            all of them
//   npm run thumbs -- slug    just one
//
// Two kinds:
// - A screenshot of the real thing, for sites with a screen anyone may see.
//   Save it as scripts/thumbnails/<slug>.jpg (1280 x 800) and list it in SHOTS.
// - A drawing in the site's style, in SCENES, for everything else: work whose
//   screens belong to an employer, or that show other people.
//
// Cards show these about 340 to 600 px wide, so keep text large and scarce.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public", "thumbs");
fs.mkdirSync(out, { recursive: true });

const font = (pkg, file) =>
  `data:font/woff2;base64,${fs.readFileSync(path.join(root, "node_modules", "@fontsource-variable", pkg, "files", file)).toString("base64")}`;

const CSS = `
@font-face { font-family: Display; src: url(${font("bricolage-grotesque", "bricolage-grotesque-latin-wght-normal.woff2")}); font-weight: 200 800; }
@font-face { font-family: Display; src: url(${font("bricolage-grotesque", "bricolage-grotesque-vietnamese-wght-normal.woff2")}); font-weight: 200 800; unicode-range: U+1EA0-1EF9; }
@font-face { font-family: Sans; src: url(${font("instrument-sans", "instrument-sans-latin-wght-normal.woff2")}); font-weight: 400 700; }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 675px; overflow: hidden; position: relative; font-family: Sans, sans-serif; color: #11151F; }
.bg { position: absolute; inset: 0; }
.paper { background: #F1EEE7; } .cobalt { background: #1B3BDB; } .night { background: #0F1424; } .mist { background: #DDE3FF; } .sun { background: #FFE3A3; }
.bg::after { content: ""; position: absolute; inset: 0; opacity: .5; background-size: 40px 40px;
  background-image: linear-gradient(rgba(120,125,150,.22) 1px, transparent 1px), linear-gradient(90deg, rgba(120,125,150,.22) 1px, transparent 1px); }
.win { position: absolute; background: #fff; border-radius: 22px; overflow: hidden; box-shadow: 0 34px 70px -28px rgba(10,14,30,.55), 0 0 0 1px rgba(17,21,31,.1); }
.bar { display: flex; gap: 10px; padding: 16px 20px; background: #F5F3EE; border-bottom: 1px solid #E4DFD5; }
.bar i { width: 14px; height: 14px; border-radius: 50%; background: #CFC9BD; } .bar i:last-child { background: #FFB000; }
.dark { background: #171D31; color: #F3F4FB; } .dark .bar { background: #1F2740; border-color: #2C3554; } .dark .bar i { background: #4A5475; } .dark .bar i:last-child { background: #FFB000; }
.in { padding: 32px 36px; } .big { font-family: Display; font-weight: 700; letter-spacing: -.025em; }
.mono { font-family: ui-monospace, "DejaVu Sans Mono", Menlo, monospace; }
.row { display: flex; align-items: center; gap: 20px; } .muted { color: #5F6675; }
.btn { display: inline-block; background: #1B3BDB; color: #fff; font-weight: 650; border-radius: 14px; padding: 16px 28px; font-size: 30px; }
.ok { flex: none; width: 44px; height: 44px; border-radius: 50%; background: #1B3BDB; color: #fff; display: grid; place-items: center; font-size: 26px; font-weight: 700; }
.line { height: 18px; border-radius: 9px; background: #E4DFD5; }
.node { position: absolute; transform: translate(-50%, -50%); background: #fff; border-radius: 18px; padding: 20px 30px; font-weight: 650; font-size: 32px; box-shadow: 0 16px 36px -18px rgba(10,14,30,.6); white-space: nowrap; }
svg { position: absolute; left: 0; top: 0; }`;

const at = (x, y, w, h) => `left:${x}px; top:${y}px; width:${w}px;${h ? ` height:${h}px;` : ""}`;
const win = (box, body, cls = "") => `<div class="win ${cls}" style="${at(...box)}"><div class="bar"><i></i><i></i><i></i></div>${body}</div>`;
const page = (tone, body) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><div class="bg ${tone}"></div>${body}</body></html>`;

const shot = (slug, tone) => {
  const file = fs.readFileSync(path.join(root, "scripts", "thumbnails", `${slug}.jpg`)).toString("base64");
  return page(tone, win([80, 52, 1040, 760], `<img src="data:image/jpeg;base64,${file}" style="display:block; width:1040px">`));
};

const SHOTS = {
  "social-planner": "mist",
  "this-website": "cobalt",
  "vns-caregivers-website": "paper",
  "metro-testing-website": "mist",
};

const step = (text, done = true) =>
  `<div class="row" style="font-size:36px; font-weight:600; margin-bottom:26px">${done ? `<span class="ok">✓</span>` : `<span class="ok" style="background:#FFB000; color:#11151F">›</span>`}${text}</div>`;
const barcode = [3, 1, 2, 4, 1, 3, 1, 2, 1, 4, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1]
  .map((w) => `<i style="width:${w * 5}px; background:#11151F; height:150px; margin-right:7px"></i>`)
  .join("");

const SCENES = {
  "atlas-developer-platform": page("cobalt", `
    ${win([70, 90, 520], `<div class="in"><p class="big" style="font-size:44px; margin-bottom:26px">New here?</p><span class="btn">Set up my computer</span><div class="line" style="margin-top:36px; width:80%"></div><div class="line" style="margin-top:18px; width:55%"></div></div>`)}
    ${win([400, 330, 480], `<div class="in mono" style="font-size:30px; line-height:1.75"><span style="color:#FFB000">$</span> setup<br><span style="color:#8FA0FF">✓</span> tools installed<br><span style="color:#8FA0FF">✓</span> ready to build</div>`, "dark")}
    ${win([760, 130, 380], `<div class="in"><p class="muted" style="font-size:26px; font-weight:600; margin-bottom:22px">Code editor</p>${[["#1B3BDB", 70], ["#E4DFD5", 90], ["#FFB000", 45], ["#E4DFD5", 80], ["#1B3BDB", 60]].map(([c, w]) => `<div class="line" style="background:${c}; width:${w}%; margin-bottom:20px"></div>`).join("")}</div>`)}`),

  "self-service-onboarding": page("sun", win([190, 70, 820, 660], `<div class="in"><p class="big" style="font-size:54px; margin-bottom:36px">Day one</p>
    ${step("Laptop arrives")}${step("Guided setup in the browser")}${step("Short narrated videos")}${step("Access and projects set up")}${step("First build", false)}</div>`)),

  "video-editing-workflow": page("night", `
    <div class="win" style="${at(430, 44, 340, 470)} border-radius:40px; background:linear-gradient(160deg,#6E7BFF,#1B3BDB 60%,#0F1E7A); border:10px solid #1E2338">
      <div style="position:absolute; left:50%; top:43%; transform:translate(-50%,-50%); width:110px; height:110px; border-radius:50%; background:#fff; display:grid; place-items:center"><span style="border-left:38px solid #1B3BDB; border-top:23px solid transparent; border-bottom:23px solid transparent; margin-left:10px"></span></div>
      <p class="big" style="position:absolute; bottom:34px; width:100%; text-align:center; color:#FFB800; font-size:46px">8:35 PM</p></div>
    <div style="position:absolute; left:80px; right:80px; bottom:40px; display:flex; gap:8px; height:80px">
      ${[[3, "#6E7BFF"], [2, "#FFB800"], [4, "#6E7BFF"], [1.5, "#FFB800"], [3, "#2A3050"], [2, "#2A3050"]].map(([f, c]) => `<i style="flex:${f}; background:${c}; border-radius:12px"></i>`).join("")}</div>
    <div style="position:absolute; left:64%; bottom:24px; width:6px; height:112px; background:#fff; border-radius:3px"></div>`),

  "muta-igbo": page("sun", `
    <div class="win" style="${at(330, 60, 540, 760)} border-radius:56px; border:12px solid #11151F"><div class="in" style="padding-top:44px">
      <p class="muted" style="font-size:30px; font-weight:600">This morning, say</p>
      <p class="big" style="font-size:86px; line-height:1.15; margin:18px 0 10px; color:#1B3BDB">Ụtụtụ ọma</p>
      <p style="font-size:40px; font-weight:600">Good morning</p>
      <div class="row" style="margin-top:44px; gap:16px"><span class="btn">I know it</span><span class="btn" style="background:#E8ECFF; color:#1B3BDB">Again</span></div>
      <div class="row" style="margin-top:44px; gap:14px">${["ị", "ọ", "ụ", "gb"].map((c) => `<span class="big" style="width:86px; height:86px; border-radius:18px; background:#F1EEE7; display:grid; place-items:center; font-size:44px">${c}</span>`).join("")}</div>
    </div></div>`),

  "documentation-chatbot": page("mist", `
    ${[[90, 90, -6], [130, 130, -2], [170, 170, 2]].map(([x, y, r]) => `<div class="win" style="${at(x, y, 330, 420)} transform:rotate(${r}deg); padding:40px 34px">${[60, 90, 80, 90, 50, 85, 70].map((w) => `<div class="line" style="width:${w}%; margin-bottom:26px"></div>`).join("")}</div>`).join("")}
    ${win([470, 100, 650, 620], `<div class="in"><p style="margin-left:auto; width:fit-content; background:#1B3BDB; color:#fff; border-radius:24px 24px 6px 24px; padding:22px 30px; font-size:34px; font-weight:600">How do I request access?</p>
      <div style="margin-top:34px; background:#F1EEE7; border-radius:24px 24px 24px 6px; padding:28px 30px; font-size:34px; line-height:1.4; width:90%">Here are the three steps, from the access guide.<div class="row" style="margin-top:22px; font-size:28px; color:#1B3BDB; font-weight:650">▤ Source: the guide</div></div></div>`)}`),

  "lab-inventory-system": page("paper", `
    <div class="win" style="${at(80, 150, 470, 330)} padding:44px 40px; transform:rotate(-3deg)"><div style="display:flex; overflow:hidden">${barcode}</div><p class="mono" style="font-size:32px; margin-top:28px; letter-spacing:.12em">SAMPLE</p></div>
    <div style="position:absolute; left:60px; top:268px; width:510px; height:7px; background:#E5484D; box-shadow:0 0 26px #E5484D"></div>
    ${win([610, 90, 520, 480], `<div class="in"><p class="big" style="font-size:44px; margin-bottom:30px">Live inventory</p>${[["#1B3BDB", 86], ["#FFB000", 34], ["#1B3BDB", 62], ["#1B3BDB", 74]].map(([c, w]) => `<div class="row" style="margin-bottom:30px"><span style="width:26px; height:52px; border-radius:4px 4px 13px 13px; border:3px solid #11151F; background:linear-gradient(transparent 40%, ${c} 40%)"></span><div class="line" style="flex:1; height:22px; background:linear-gradient(90deg, ${c} ${w}%, #E4DFD5 ${w}%)"></div></div>`).join("")}</div>`)}`),

  agentflow: page("night", `
    <svg width="1200" height="675" fill="none" stroke="#6E7BFF" stroke-width="5"><path d="M200 338H470M470 338C600 338 600 130 770 130M470 338H770M470 338C600 338 600 546 770 546"/><path d="M850 130C980 130 960 338 1060 338M850 338H1060M850 546C980 546 960 338 1060 338" stroke="#FFB000" stroke-dasharray="4 14" stroke-linecap="round"/></svg>
    <div class="node" style="left:170px; top:338px">Request</div><div class="node" style="left:460px; top:338px; background:#1B3BDB; color:#fff">Router</div>
    <div class="node" style="left:790px; top:130px">Currency agent</div><div class="node" style="left:790px; top:338px">Weather agent</div><div class="node" style="left:790px; top:546px">Research agent</div>
    <div class="node" style="left:1090px; top:338px; background:#FFB000">Answer</div>`),

  "rosewood-rounds": page("mist", `
    <svg width="1200" height="675"><circle cx="1010" cy="130" r="62" fill="#FFB000"/><path d="M0 420Q300 330 620 410T1200 380V675H0Z" fill="#8CC7A1"/><path d="M0 560Q400 480 700 560T1200 540V675H0Z" fill="#6BB088"/>
      ${[[90, 300, "#E98A7B"], [310, 270, "#F1EEE7"], [860, 270, "#FFE3A3"]].map(([x, y, c]) => `<path d="M${x - 14} ${y + 6}L${x + 85} ${y - 78}L${x + 184} ${y + 6}Z" fill="#7A3E48"/><rect x="${x}" y="${y}" width="170" height="150" fill="${c}"/><rect x="${x + 66}" y="${y + 76}" width="42" height="74" fill="#5B2F38"/><rect x="${x + 16}" y="${y + 30}" width="36" height="36" fill="#fff"/><rect x="${x + 118}" y="${y + 30}" width="36" height="36" fill="#fff"/>`).join("")}
      <path d="M385 300h20v-20h20v20h20v20h-20v20h-20v-20h-20z" fill="#fff" transform="translate(-20 -78)"/></svg>
    ${win([420, 330, 400, 230], `<svg width="400" height="180" style="top:50px" fill="none" stroke="#4ADE80" stroke-width="7" stroke-linejoin="round"><path d="M0 100H110L135 100L155 40L185 160L210 100H270L290 75L310 100H400"/></svg>`, "dark")}
    <div class="row" style="position:absolute; left:0; right:0; bottom:26px; justify-content:center; gap:22px">${["Situation", "Background", "Assessment", "Recommend"].map((t) => `<span style="background:#fff; border-radius:16px; padding:14px 24px; font-size:30px; font-weight:650">${t}</span>`).join("")}</div>`),

  "lead-generation": page("paper", `
    ${[["Looking for help caring for my mom", 92, 70], ["How do I find a home aide?", 87, 265], ["Best soup recipes?", 8, 460]].map(([t, s, y]) => `<div class="win row" style="${at(110, y, 980, 155)} padding:0 40px; ${s < 50 ? "opacity:.6" : ""}"><span style="width:70px; height:70px; border-radius:50%; background:#DDE3FF; flex:none"></span><span style="font-size:38px; font-weight:600; flex:1">${t}</span><span class="big" style="font-size:52px; color:${s < 50 ? "#5F6675" : "#1B3BDB"}">${s}</span></div>`).join("")}`),

  "kate-ai": page("night", `
    ${win([90, 70, 1020, 640], `<div class="in"><p style="margin-left:auto; width:fit-content; background:#1B3BDB; color:#fff; border-radius:24px 24px 6px 24px; padding:20px 30px; font-size:36px; font-weight:600">How are my stocks doing?</p>
      <svg width="1020" height="400" style="top:190px" fill="none"><path d="M60 330L200 280L320 300L460 210L600 235L740 130L860 150L960 60V400H60Z" fill="#E8ECFF"/><path d="M60 330L200 280L320 300L460 210L600 235L740 130L860 150L960 60" stroke="#1B3BDB" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><circle cx="960" cy="60" r="18" fill="#FFB000"/></svg></div>`)}`),

  "ai-tools": page("cobalt", win([190, 80, 820, 640], `<div class="in mono" style="font-size:38px; line-height:1.85"><span style="color:#8FA0FF">skills/</span><br>${["repo-context", "ship-it", "docs-agent", "test-agent", "release-agent"].map((s) => `<span style="color:#FFB000">&nbsp;›</span> ${s}<br>`).join("")}</div>`, "dark")),
};

const pages = { ...Object.fromEntries(Object.entries(SHOTS).map(([slug, tone]) => [slug, shot(slug, tone)])), ...SCENES };
const wanted = process.argv.slice(2);
const unknown = wanted.filter((slug) => !pages[slug]);
if (unknown.length) throw new Error(`No thumbnail defined for: ${unknown.join(", ")}`);

// Playwright: a local install if there is one, else a global one.
const { chromium } = await import("playwright").catch(() => createRequire(import.meta.url)("playwright"));
const browser = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {});
const ctx = await browser.newContext({ viewport: { width: 1200, height: 675 }, deviceScaleFactor: 0.8 });
await Promise.all(
  (wanted.length ? wanted : Object.keys(pages)).map(async (slug) => {
    const p = await ctx.newPage();
    await p.setContent(pages[slug], { waitUntil: "load" });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(out, `${slug}.jpg`), type: "jpeg", quality: 84 });
    console.log(`wrote public/thumbs/${slug}.jpg`);
  }),
);
await browser.close();
