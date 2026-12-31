// The look of every case study video: the site's own paper, grid, cobalt, amber
// and fonts. A spec (videos/specs/*.mjs) is a list of scenes; each scene has
// `beats` (what the narrator says) and pieces that appear on a beat (`at`).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const b64 = (file) => fs.readFileSync(file).toString("base64");
const font = (pkg, file) => `data:font/woff2;base64,${b64(path.join(root, "node_modules", pkg, "files", file))}`;
const image = (name) => `data:image/jpeg;base64,${b64(path.join(here, "images", name))}`;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** *word* is underlined in amber, `code` is set in mono. */
const rich = (s) => esc(s).replace(/\*([^*]+)\*/g, '<span class="hl">$1</span>').replace(/`([^`]+)`/g, "<code>$1</code>");
const at = (n = 0) => `data-at="${n}"`;

const LOGO = `<svg viewBox="0 0 48 48" width="52" height="52"><rect width="48" height="48" rx="12" fill="#1B3BDB"/>
<g fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
<path d="M17 12.6 V29 L12 34 H10.6"/><path d="M23.5 36 V21 L29.5 13 L35.5 21 V36"/><path d="M23.5 27.5 H35.5"/></g>
<g fill="#1B3BDB" stroke="#fff" stroke-width="2.8"><circle cx="17" cy="10.4" r="2.9"/><circle cx="8.4" cy="34" r="2.9"/></g>
<circle cx="23.5" cy="37.6" r="3.2" fill="#FFB000"/><circle cx="35.5" cy="37.6" r="3.2" fill="#FFB000"/></svg>`;

const heading = (s) => (s.title ? `<h2 ${at(0)}>${rich(s.title)}</h2>` : "");
const points = (list = []) =>
  `<ul class="points">${list.map((p) => `<li ${at(p.at)}>${rich(p.text)}</li>`).join("")}</ul>`;

const kinds = {
  /** One big statement. */
  big: (s) => `<div class="big"><p class="eyebrow" ${at(0)}>${esc(s.eyebrow ?? "")}</p><h1 ${at(0)}>${rich(s.title)}</h1>${s.sub ? `<p class="sub" ${at(s.subAt ?? 0)}>${rich(s.sub)}</p>` : ""}</div>`,
  /** Two to six cards. */
  cards: (s) => `${heading(s)}<div class="cards" style="--cols:${s.cols ?? s.items.length}">${s.items
    .map((c) => `<div class="card ${c.mine ? "mine" : ""} ${c.tone ?? ""}" ${at(c.at)}><b>${rich(c.label)}</b>${c.detail ? `<span>${rich(c.detail)}</span>` : ""}</div>`)
    .join("")}</div>${s.note ? `<p class="note" ${at(s.noteAt ?? 0)}>${rich(s.note)}</p>` : ""}`,
  /** Steps left to right. Filled steps are the parts built here. */
  flow: (s) => `${heading(s)}<div class="flow">${s.steps
    .map((c, i) => `${i ? `<i class="arrow" ${at(c.at)}></i>` : ""}<div class="card ${c.mine ? "mine" : "context"}" ${at(c.at)}><b>${rich(c.label)}</b>${c.detail ? `<span>${rich(c.detail)}</span>` : ""}</div>`)
    .join("")}</div>${s.note ? `<p class="note" ${at(s.noteAt ?? 0)}>${rich(s.note)}</p>` : ""}`,
  /** A real screen beside a few points. */
  shot: (s) => `<div class="split"><div>${heading(s)}${points(s.points)}</div><figure class="frame" ${at(0)}><div class="bar"><i></i><i></i><i></i><em>${esc(s.tag ?? "")}</em></div><div class="screens">${s.images
    .map((im) => `<img src="${image(im.src)}" data-at="${im.at ?? 0}" data-plain>`)
    .join("")}</div></figure></div>`,
  /** Code beside points. */
  code: (s) => `${heading(s)}<div class="split code"><pre ${at(0)}>${s.lines.map((l) => `<span class="${l.at != null ? "lit" : ""}" ${l.at != null ? `data-lit="${l.at}"` : ""}>${esc(l.text ?? l)}</span>`).join("\n")}</pre><div>${points(s.points)}</div></div>`,
  /** Anything else, written by hand in the spec. */
  html: (s) => `${heading(s)}${s.html}`,
};

const css = `
@font-face { font-family: Display; src: url(${font("@fontsource-variable/bricolage-grotesque", "bricolage-grotesque-latin-wght-normal.woff2")}); font-weight: 200 800; }
@font-face { font-family: Sans; src: url(${font("@fontsource-variable/instrument-sans", "instrument-sans-latin-wght-normal.woff2")}); font-weight: 400 700; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 1920px; height: 1080px; overflow: hidden; background: #F9F8F5; color: #11151F; font-family: Sans, sans-serif; position: relative; font-size: 34px; line-height: 1.35; }
.grid { position: absolute; inset: 0; background-image: linear-gradient(#E4DFD5 1px, transparent 1px), linear-gradient(90deg, #E4DFD5 1px, transparent 1px); background-size: 60px 60px; -webkit-mask-image: radial-gradient(ellipse at 25% 35%, black 10%, transparent 72%); }
.top { position: absolute; left: 96px; right: 96px; top: 52px; display: flex; align-items: center; gap: 18px; font: 650 30px Display; }
.top span { margin-left: auto; color: #6B7280; font: 500 28px Sans; }
.bar-time { position: absolute; left: 0; bottom: 0; height: 8px; width: 100%; background: #1B3BDB; transform-origin: 0 0; }
/* The bottom 150px stay empty for captions. */
section { position: absolute; left: 96px; right: 96px; top: 140px; bottom: 150px; display: flex; flex-direction: column; justify-content: center; opacity: 0; }
h1 { font: 750 104px/1.04 Display; letter-spacing: -.035em; max-width: 1560px; text-wrap: balance; }
h2 { font: 720 74px/1.08 Display; letter-spacing: -.03em; margin-bottom: 48px; max-width: 1500px; text-wrap: balance; }
.hl { color: #1B3BDB; text-decoration: underline; text-decoration-color: #FFB000; text-decoration-thickness: .09em; text-underline-offset: .12em; text-decoration-skip-ink: none; }
code { font-family: "JetBrains Mono", ui-monospace, monospace; font-size: .88em; }
.eyebrow { font: 650 28px Display; letter-spacing: .16em; text-transform: uppercase; color: #6B7280; margin-bottom: 26px; }
.sub { font-size: 44px; color: #3F4654; margin-top: 38px; max-width: 1400px; }
.cards { display: grid; grid-template-columns: repeat(var(--cols), 1fr); gap: 26px; }
.card { background: #fff; border: 2px solid #DDD8CE; border-radius: 22px; padding: 40px 34px; min-height: 190px; display: flex; flex-direction: column; gap: 12px; box-shadow: 0 24px 40px -34px rgba(17,21,31,.4); }
.card b { font: 660 44px/1.12 Display; letter-spacing: -.015em; }
.card span { color: #3F4654; font-size: 34px; line-height: 1.32; }
.card .hl { font: inherit; }
.card.mine { background: #E8ECFF; border-color: rgba(27,59,219,.35); } .card.mine b { color: #1B3BDB; }
.card.context { border-style: dashed; border-color: #C9C3B7; }
.card.warn { background: #FFF4D6; border-color: #FFB000; }
.flow { display: flex; align-items: stretch; gap: 14px; } .flow .card { flex: 1 1 0; padding: 40px 28px; min-height: 250px; }
.arrow { align-self: center; flex: none; width: 22px; height: 22px; border: solid #8A90A0; border-width: 5px 5px 0 0; rotate: 45deg; margin: 0 6px 0 0; }
.note { margin-top: 44px; font-size: 40px; color: #3F4654; }
.points { list-style: none; display: grid; gap: 28px; } .points li { font-size: 40px; line-height: 1.28; padding-left: 40px; position: relative; }
.points li::before { content: ""; position: absolute; left: 0; top: .42em; width: 17px; height: 17px; border-radius: 50%; background: #FFB000; }
.split { display: grid; grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); gap: 64px; align-items: center; } .split h2 { font-size: 60px; }
.split.code { grid-template-columns: minmax(0, 1.25fr) minmax(0, .75fr); }
.frame { background: #0B0D17; border-radius: 22px; overflow: hidden; box-shadow: 0 40px 70px -40px rgba(17,21,31,.7); }
.frame .bar { height: 54px; background: #fff; border: 2px solid #DDD8CE; border-bottom: 0; border-radius: 22px 22px 0 0; display: flex; align-items: center; gap: 10px; padding: 0 22px; }
.frame .bar i { width: 14px; height: 14px; border-radius: 50%; background: #CFC9BD; } .frame .bar i:nth-child(3) { background: #FFB000; }
.frame .bar em { margin-left: auto; font: 600 24px Sans; color: #5F6675; }
.screens { position: relative; aspect-ratio: 1920/1136; } .screens img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: top; }
pre { background: #11151F; color: #C9D0E4; border-radius: 22px; padding: 40px 42px; font: 500 30px/1.7 "JetBrains Mono", monospace; white-space: pre; }
pre span { display: inline-block; border-radius: 8px; padding: 0 10px; margin-left: -10px; }
`;

/** Runs in the page: draw the video as it looks at time t (seconds). */
function seek(t, T) {
  const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  document.querySelectorAll("section").forEach((el, i) => {
    const s = T.scenes[i];
    const last = i === T.scenes.length - 1;
    const on = i === 0 ? 1 : ease((t - s.start) / 0.35);
    const off = last ? 1 : 1 - ease((t - s.end) / 0.25);
    el.style.opacity = t < s.start || off <= 0 ? 0 : Math.min(on, off);
    if (t < s.start) return;
    el.querySelectorAll("[data-at]").forEach((p) => {
      const n = +p.dataset.at;
      // The first scene is already in place on frame 1, so it works as a still.
      const x = i === 0 && n === 0 ? 1 : ease((t - (n < 1 ? s.start + 0.1 : s.beats[n].start)) / 0.5);
      p.style.opacity = x;
      if (!("plain" in p.dataset)) p.style.translate = `0 ${(1 - x) * 26}px`;
    });
    el.querySelectorAll("[data-lit]").forEach((p) => {
      const x = ease((t - s.beats[+p.dataset.lit].start) / 0.4);
      p.style.background = `rgba(255,176,0,${0.24 * x})`;
      p.style.color = x > 0.5 ? "#fff" : "";
    });
  });
  document.querySelector(".bar-time").style.transform = `scaleX(${t / T.duration})`;
}

export const pageFor = (spec, timeline) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
<div class="grid"></div><div class="top">${LOGO}Joshua Asoh<span>${esc(spec.label)}</span></div>
${spec.scenes.map((s) => `<section>${kinds[s.type](s)}</section>`).join("\n")}
<div class="bar-time"></div>
<script>const T=${JSON.stringify(timeline)};window.seek=(t)=>(${seek.toString()})(t,T);seek(0,T);</script></body></html>`.replace("seek(0,T);</script>", "window.seek(0);</script>");
