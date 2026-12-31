// The page the videos are filmed from: one 1920x1080 HTML document that can
// draw any moment of a video on request (`window.seek(ms)`).
//
// Nothing plays by itself. Every movement is a paused Web Animation with a
// start time on the video's clock, so frame 412 looks the same on every
// machine however slow it is. Colours, fonts and the JA mark are the site's
// (src/index.css, src/components/site/Logo.tsx).
import fs from "node:fs";
import path from "node:path";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
/** *highlight* -> cobalt with the amber underline, as in the home page tagline. */
const rich = (s) => esc(s).replace(/\*([^*]+)\*/g, '<span class="hl">$1</span>');
/** Lets OpenTelemetry break as Open|Telemetry in a narrow card. */
const breakable = (s) => esc(s).replace(/([a-z])([A-Z])/g, "$1<wbr>$2");

const mark = (cls = "") => `<svg class="${cls}" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="var(--primary)"/>
<g fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
<path class="trace" pathLength="1" d="M17 12.6 V29 L12 34 H10.6"/><path class="trace" pathLength="1" d="M23.5 36 V21 L29.5 13 L35.5 21 V36"/><path class="trace" pathLength="1" d="M23.5 27.5 H35.5"/></g>
<g fill="var(--primary)" stroke="#fff" stroke-width="2.8"><circle cx="17" cy="10.4" r="2.9"/><circle cx="8.4" cy="34" r="2.9"/></g>
<circle class="pad" cx="23.5" cy="37.6" r="3.2" fill="var(--signal)"/><circle class="pad" cx="35.5" cy="37.6" r="3.2" fill="var(--signal)"/></svg>`;

const heading = (s) => `<h2>${rich(s.heading)}</h2>`;

const SCATTER = {
  3: [[4, 8, -3], [36, 46, 2], [68, 14, -2]],
  4: [[3, 4, -3], [54, 0, 2], [20, 54, 2], [66, 50, -3]],
  5: [[1, 4, -3], [37, 0, 2], [70, 14, -2], [14, 54, 2], [52, 56, -2]],
  6: [[1, 4, -3], [36, 0, 2], [70, 10, -2], [6, 56, 2], [40, 50, -2], [71, 60, 3]],
};

const body = {
  title: (s) => `<div class="title"><div><p class="eyebrow">${esc(s.eyebrow)}</p><h1>${rich(s.title)}</h1></div>${mark("bigmark")}</div>`,
  scatter: (s) =>
    `${heading(s)}<div class="field">${s.items
      .map((item, i) => {
        const [x, y, r] = SCATTER[s.items.length][i];
        return `<div class="loose" style="left:${x}%;top:${y}%" data-r="${r}"><span>${esc(item)}</span></div>`;
      })
      .join("")}</div>`,
  gather: (s) => {
    // Items sit left and right of the hub; circuit traces with 45-degree jogs wire them in.
    const W = 1700, H = 560, cardW = 400, cardH = 120, hub = { w: 480, h: 230 };
    const left = s.items.slice(0, Math.ceil(s.items.length / 2));
    const right = s.items.slice(left.length);
    const place = (list, side) =>
      list.map((label, i) => {
        const cy = (H / list.length) * (i + 0.5);
        const target = H / 2 + (i - (list.length - 1) / 2) * 56;
        const x0 = side < 0 ? cardW : W - cardW, x1 = W / 2 + side * (hub.w / 2);
        const jog = Math.abs(target - cy), mid = (x0 + x1) / 2;
        const d = `M${x0} ${cy} H${mid + side * (jog / 2)} L${mid - side * (jog / 2)} ${target} H${x1}`;
        return { label, cy, d, x: side < 0 ? 0 : W - cardW, side };
      });
    const all = [...place(left, -1), ...place(right, 1)];
    return `${heading(s)}<div class="wired" style="width:${W}px;height:${H}px"><svg viewBox="0 0 ${W} ${H}">${all
      .map((n) => `<path class="wire" pathLength="1" d="${n.d}"/><circle class="pulse" r="11" style="offset-path:path('${n.d}')"/>`)
      .join("")}</svg>${all
      .map((n) => `<div class="node" data-side="${n.side}" style="left:${n.x}px;top:${n.cy - cardH / 2}px;width:${cardW}px;height:${cardH}px">${esc(n.label)}</div>`)
      .join("")}<div class="hub" style="width:${hub.w}px;height:${hub.h}px">${esc(s.hub)}</div></div>`;
  },
  flow: (s) =>
    `${heading(s)}<div class="flow n${s.steps.length}"><div class="rail"><i class="fill"></i><i class="runner"></i></div>${s.steps
      .map(
        (step, i) =>
          `<div class="step"><i class="via"></i><div class="card ${step.mine ? "mine" : ""}"><b>${breakable(step.label)}</b>${step.detail ? `<span>${esc(step.detail)}</span>` : ""}</div></div>`
      )
      .join("")}</div>${s.steps.some((step) => step.mine) && s.steps.some((step) => !step.mine) ? `<p class="legend"><i></i>Joshua's part</p>` : ""}`,
  stats: (s) =>
    `${heading(s)}<div class="stats n${s.stats.length}">${s.stats
      .map((x) => `<div class="stat"><b data-count="${esc(x.value)}">${esc(x.value)}</b><span>${esc(x.label)}</span></div>`)
      .join("")}</div>${s.note ? `<p class="note">${esc(s.note)}</p>` : ""}`,
  points: (s) =>
    `${heading(s)}<ul class="points">${s.points
      .map((p) => `<li><svg viewBox="0 0 48 48"><rect x="2" y="2" width="44" height="44" rx="11"/><path pathLength="1" class="tick" d="M13 25 L21 33 L35 16"/></svg><span>${esc(p)}</span></li>`)
      .join("")}</ul>`,
  chat: (s) =>
    `<div class="split"><div>${heading(s)}</div><div class="window"><div class="bar"><i></i><i></i><i></i><em>Example</em></div><div class="chat">
    <p class="q">${esc(s.question)}</p><p class="a"><span class="dots"><i></i><i></i><i></i></span><span class="words">${s.answer
      .split(" ")
      .map((w) => `<span>${esc(w)}</span>`)
      .join(" ")}</span></p></div></div></div>`,
  close: (s) => `<div class="close"><h1>${rich(s.line)}</h1><p class="url">${esc(s.url)}</p></div>`,
};

const css = `
:root { --bg: hsl(40 30% 97%); --ink: hsl(224 38% 11%); --muted: hsl(222 14% 36%); --subtle: hsl(222 10% 46%); --card: #fff;
  --primary: hsl(230 78% 48%); --primary-ink: hsl(230 72% 44%); --surface: hsl(228 90% 95%); --signal: hsl(41 100% 50%);
  --line: hsl(36 14% 86%); --line-strong: hsl(36 10% 72%); }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 1920px; height: 1080px; overflow: hidden; position: relative; background: var(--bg); color: var(--ink); font-family: Sans, sans-serif; }
.grid { position: absolute; inset: 0; background-image: linear-gradient(var(--line) 1.5px, transparent 1.5px), linear-gradient(90deg, var(--line) 1.5px, transparent 1.5px);
  background-size: 64px 64px; opacity: .75; -webkit-mask-image: radial-gradient(ellipse at 30% 40%, black 15%, transparent 78%); }
header { position: absolute; inset: 56px 110px auto; height: 64px; display: flex; justify-content: space-between; align-items: center; }
.brand { display: flex; align-items: center; gap: 20px; font: 650 36px Display; letter-spacing: -.01em; }
.brand svg { width: 64px; height: 64px; }
.progress { position: relative; width: 560px; height: 28px; }
.progress .track, .progress .done { position: absolute; left: 0; top: 12px; height: 4px; border-radius: 2px; width: 100%; background: var(--line-strong); }
.progress .done { background: var(--primary); transform-origin: left; }
.progress i { position: absolute; top: 4px; width: 20px; height: 20px; margin-left: -10px; border-radius: 50%; background: var(--bg); border: 4px solid var(--line-strong); }
.progress i.on { border-color: var(--primary); }
.progress .dot { background: var(--signal); border: 0; width: 28px; height: 28px; margin-left: -14px; top: 0; }
/* The bottom 150px stays clear, so captions never cover anything. */
section { position: absolute; inset: 140px 110px 150px; display: flex; flex-direction: column; justify-content: center; visibility: hidden; }
h1, h2 { font-family: Display; font-weight: 750; letter-spacing: -.035em; line-height: 1.04; text-wrap: balance; }
h1 { font-size: 148px; } h2 { font-size: 92px; margin-bottom: 64px; max-width: 1600px; }
.hl { color: var(--primary-ink); text-decoration: underline; text-decoration-color: var(--signal); text-decoration-thickness: .08em; text-underline-offset: .13em; text-decoration-skip-ink: none; }
.eyebrow { font: 650 34px Display; letter-spacing: .18em; text-transform: uppercase; color: var(--subtle); margin-bottom: 36px; }
.title { display: grid; grid-template-columns: 1fr 380px; gap: 100px; align-items: center; }
.bigmark { width: 380px; height: 380px; }
.trace { stroke-dasharray: 1; } .pad { transform-box: fill-box; transform-origin: center; }
.field { position: relative; height: 480px; }
.loose { position: absolute; } .loose span, .node { display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 46px; background: var(--card); border-radius: 22px; }
.loose span { padding: 34px 46px; border: 4px dashed var(--line-strong); white-space: nowrap; }
.wired { position: relative; } .wired svg { position: absolute; inset: 0; overflow: visible; }
.wire { fill: none; stroke: var(--primary); stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; }
.pulse { fill: var(--signal); }
.node { position: absolute; border: 3px solid var(--line-strong); }
.hub { position: absolute; left: 50%; top: 50%; translate: -50% -50%; border-radius: 36px; background: var(--primary); color: #fff; display: flex; align-items: center; justify-content: center; text-align: center; padding: 0 40px; font: 750 64px/1.05 Display; letter-spacing: -.03em; }
.flow { position: relative; display: flex; gap: 32px; padding-top: 84px; }
.rail { z-index: 2; position: absolute; top: 17px; height: 6px; border-radius: 3px; background: var(--line-strong); }
.rail .fill { position: absolute; inset: 0; background: var(--primary); border-radius: 3px; transform-origin: left; }
.rail .runner { position: absolute; top: -13px; left: 0; width: 32px; height: 32px; margin-left: -16px; border-radius: 50%; background: var(--signal); z-index: 2; }
.step { position: relative; flex: 1 1 0; min-width: 0; display: flex; }
.via { position: absolute; top: -78px; left: 50%; width: 28px; height: 28px; margin-left: -14px; border-radius: 50%; background: var(--bg); border: 6px solid var(--primary); }
.card { flex: 1; min-height: 230px; padding: 38px 24px; border-radius: 24px; border: 4px dashed var(--line-strong); background: var(--card); text-align: center; display: flex; flex-direction: column; justify-content: center; gap: 14px; }
.card.mine { border: 4px solid hsl(230 78% 48% / .4); background: var(--surface); }
.card b { font-weight: 650; font-size: 56px; line-height: 1.08; letter-spacing: -.015em; } .card.mine b { color: var(--primary-ink); }
.card span { text-wrap: balance; font-size: 38px; line-height: 1.2; color: var(--muted); }
.n4 .card b { font-size: 50px; } .n5 .card b { font-size: 43px; } .n5 .card span { font-size: 34px; } .flow.n5 { gap: 20px; } .n5 .card { padding-inline: 14px; }
.legend { margin-top: 40px; display: flex; align-items: center; gap: 16px; font-size: 34px; color: var(--muted); }
.legend i { width: 30px; height: 30px; border-radius: 8px; background: var(--surface); border: 3px solid hsl(230 78% 48% / .4); }
.stats { display: flex; gap: 90px; } .stat { flex: 1; border-top: 6px solid var(--primary); padding-top: 34px; }
.stat b { display: block; font: 750 230px/1 Display; letter-spacing: -.045em; font-variant-numeric: tabular-nums; white-space: nowrap; } .stat span { display: block; margin-top: 22px; font-size: 50px; line-height: 1.2; color: var(--muted); text-wrap: balance; }
.n1 .stat b { font-size: 300px; }
.note { margin-top: 48px; font-size: 38px; color: var(--subtle); }
.points { list-style: none; display: grid; gap: 34px; } .points li { display: flex; align-items: center; gap: 34px; font-size: 60px; font-weight: 550; }
.points svg { width: 76px; height: 76px; flex: none; } .points rect { fill: var(--surface); stroke: hsl(230 78% 48% / .4); stroke-width: 2.5; } .tick { fill: none; stroke: var(--primary-ink); stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; }
.split { display: grid; grid-template-columns: 1fr 900px; gap: 80px; align-items: center; } .split h2 { font-size: 104px; margin: 0; }
.window { background: var(--card); border: 3px solid var(--line); border-radius: 32px; overflow: hidden; }
.bar { display: flex; gap: 14px; align-items: center; padding: 26px 32px; border-bottom: 3px solid var(--line); } .bar i { width: 20px; height: 20px; border-radius: 50%; background: var(--line-strong); } .bar i:nth-child(3) { background: var(--signal); } .bar em { margin-left: auto; font: 500 32px Sans; color: var(--subtle); }
.chat { padding: 48px 40px 56px; height: 500px; display: flex; flex-direction: column; gap: 40px; font-size: 48px; line-height: 1.3; font-weight: 500; }
.q { align-self: flex-end; max-width: 700px; background: var(--primary); color: #fff; padding: 28px 38px; border-radius: 30px 30px 8px 30px; }
.a { position: relative; align-self: flex-start; max-width: 740px; background: var(--surface); padding: 28px 38px; border-radius: 30px 30px 30px 8px; }
.dots { position: absolute; left: 38px; top: 48px; display: flex; gap: 14px; } .dots i { width: 20px; height: 20px; border-radius: 50%; background: var(--primary); }
.close { display: flex; flex-direction: column; align-items: flex-start; gap: 64px; } .close h1 { font-size: 168px; }
.url { font: 650 64px Display; background: var(--primary); color: #fff; padding: 30px 52px; border-radius: 24px; }
`;

/** Runs in the page. `scenes` is [{kind, start, end}] in milliseconds. */
function choreograph(scenes, total) {
  const OUT = "cubic-bezier(.16,1,.3,1)", INOUT = "cubic-bezier(.65,0,.35,1)";
  const anims = [], counters = [];
  const go = (el, frames, delay, duration, easing = OUT, extra = {}) => {
    if (!el) return;
    const a = el.animate(frames, { delay, duration, easing, fill: "both", ...extra });
    a.pause();
    anims.push(a);
  };
  const rise = (el, at, by = 46, ms = 700) => go(el, [{ opacity: 0, transform: `translateY(${by}px)` }, { opacity: 1, transform: "none" }], at, ms);
  const all = (root, q) => [...root.querySelectorAll(q)];

  const enter = {
    title(el, at) {
      rise(el.querySelector(".eyebrow"), at + 100);
      rise(el.querySelector("h1"), at + 200, 70, 900);
      go(el.querySelector(".bigmark"), [{ opacity: 0, transform: "scale(.86)" }, { opacity: 1, transform: "none" }], at + 100, 800);
      all(el, ".trace").forEach((p, i) => go(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], at + 500 + i * 250, 900, INOUT));
      all(el, ".pad").forEach((p, i) => go(p, [{ transform: "scale(0)" }, { transform: "scale(1.4)", offset: 0.6 }, { transform: "scale(1)" }], at + 1500 + i * 160, 500));
    },
    scatter(el, at, len) {
      all(el, ".loose").forEach((c, i) => {
        const r = Number(c.dataset.r), away = i % 2 ? 1 : -1;
        go(c, [{ opacity: 0 }, { opacity: 1 }], at + 500 + i * 220, 400);
        // Never quite still: loose parts drift apart for the whole scene.
        go(c.firstChild, [{ transform: `translate(${-away * 40}px, 40px) rotate(0deg)` }, { transform: "none", offset: 0.16, easing: "linear" }, { transform: `translate(${away * 34}px, ${i % 3 ? 22 : -22}px) rotate(${r * 1.6}deg)` }], at + 500 + i * 220, len - 500 - i * 220);
      });
    },
    gather(el, at, len) {
      all(el, ".node").forEach((c, i) => go(c, [{ opacity: 0, transform: `translateX(${c.dataset.side * 90}px)` }, { opacity: 1, transform: "none" }], at + 400 + i * 110, 700));
      go(el.querySelector(".hub"), [{ opacity: 0, transform: "scale(.7)" }, { opacity: 1, transform: "scale(1.04)", offset: 0.7 }, { opacity: 1, transform: "none" }], at + 1200, 700);
      all(el, ".wire").forEach((w, i) => go(w, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], at + 1500 + i * 120, 800, INOUT));
      all(el, ".pulse").forEach((p, i) => {
        const begin = at + 2400 + i * 170, loop = 1500, n = Math.max(1, Math.floor((at + len - begin) / loop));
        go(p, [{ offsetDistance: "0%", opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.85 }, { offsetDistance: "100%", opacity: 0 }], begin, loop, INOUT, { iterations: n });
      });
    },
    flow(el, at, len) {
      const steps = all(el, ".step"), rail = el.querySelector(".rail");
      const box = el.querySelector(".flow").getBoundingClientRect();
      const x = steps.map((s) => { const r = s.getBoundingClientRect(); return r.left + r.width / 2 - box.left; });
      rail.style.left = `${x[0]}px`;
      const width = x[x.length - 1] - x[0];
      rail.style.width = `${width}px`;
      go(rail, [{ opacity: 0 }, { opacity: 1 }], at + 400, 400);
      // The signal reaches the last step two thirds of the way through the narration.
      const begin = at + 700, run = Math.max(1400, len * 0.66 - 700);
      go(rail.querySelector(".fill"), [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], begin, run, "linear");
      go(rail.querySelector(".runner"), [{ transform: "none" }, { transform: `translateX(${width}px)` }], begin, run, "linear");
      steps.forEach((s, i) => {
        const hit = begin + (run * i) / (steps.length - 1);
        go(s.querySelector(".via"), [{ transform: "scale(0)" }, { transform: "scale(1.5)", offset: 0.5 }, { transform: "none" }], hit - 60, 450);
        go(s.querySelector(".card"), [{ opacity: 0, transform: "translateY(50px) scale(.95)" }, { opacity: 1, transform: "none" }], hit - 60, 650);
      });
      rise(el.querySelector(".legend"), begin + run, 20);
    },
    stats(el, at) {
      all(el, ".stat").forEach((s, i) => {
        const t = at + 400 + i * 450;
        rise(s, t, 60, 800);
        const b = s.querySelector("b"), text = b.dataset.count;
        // Only plain figures count up ("4,000+"); a range such as "1–2 hrs" just appears.
        const m = /^(\D*)([\d,]+)(\D*)$/.exec(text);
        if (m) counters.push({ b, m, t: t + 100, n: Number(m[2].replace(/,/g, "")), text });
      });
      rise(el.querySelector(".note"), at + 1500, 20);
    },
    points(el, at, len) {
      const items = all(el, "li"), gap = Math.min(900, (len * 0.6) / items.length);
      items.forEach((li, i) => {
        rise(li, at + 500 + i * gap, 40);
        go(li.querySelector(".tick"), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], at + 750 + i * gap, 450, INOUT);
      });
    },
    chat(el, at, len) {
      rise(el.querySelector(".window"), at + 300, 60);
      const ask = at + len * 0.28, reply = at + len * 0.45, words = at + len * 0.6;
      go(el.querySelector(".q"), [{ opacity: 0, transform: "translateY(30px) scale(.95)" }, { opacity: 1, transform: "none" }], ask, 500);
      go(el.querySelector(".a"), [{ opacity: 0, transform: "translateY(30px) scale(.95)" }, { opacity: 1, transform: "none" }], reply, 500);
      all(el, ".dots i").forEach((d, i) => go(d, [{ opacity: 0.25 }, { opacity: 1 }, { opacity: 0.25 }], reply + i * 160, 600, "ease-in-out", { iterations: 4 }));
      go(el.querySelector(".dots"), [{ opacity: 1 }, { opacity: 0 }], words - 100, 100);
      all(el, ".words span").forEach((w, i) => go(w, [{ opacity: 0 }, { opacity: 1 }], words + i * 130, 200));
    },
    close(el, at) {
      rise(el.querySelector("h1"), at + 100, 60);
      rise(el.querySelector(".url"), at + 500, 40);
    },
  };

  const sections = [...document.querySelectorAll("section")];
  scenes.forEach((s, i) => {
    const el = sections[i], len = s.end - s.start;
    rise(el.querySelector(":scope > h2, .split h2"), s.start + 80, 50);
    enter[s.kind](el, s.start, len);
    if (i < scenes.length - 1) go(el, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-36px)" }], s.end - 260, 260, "ease-in");
  });

  const nodes = [...document.querySelectorAll(".progress i:not(.dot)")];
  const done = document.querySelector(".progress .done"), dot = document.querySelector(".progress .dot");

  window.seek = (t) => {
    sections.forEach((el, i) => (el.style.visibility = t >= scenes[i].start && (t < scenes[i].end || i === scenes.length - 1) ? "visible" : "hidden"));
    anims.forEach((a) => (a.currentTime = t));
    for (const c of counters) {
      const p = Math.min(1, Math.max(0, (t - c.t) / 1300)), eased = 1 - (1 - p) ** 3;
      c.b.textContent = p === 1 ? c.text : c.m[1] + Math.round(c.n * eased).toLocaleString("en-US") + c.m[3];
    }
    // The signal moves between vias at each scene change, then waits.
    const i = scenes.findLastIndex((s) => t >= s.start), last = scenes.length - 1;
    const p = Math.min(1, (t - scenes[i].start) / 600), e = 1 - (1 - p) ** 3;
    const at = (i === 0 ? 0 : i - 1 + e) / last;
    done.style.transform = `scaleX(${at})`;
    dot.style.left = `${at * 100}%`;
    nodes.forEach((n, k) => n.classList.toggle("on", k / last <= at + 0.001));
  };
  window.seek(0);
  return total;
}

export function videoPage(root, scenes, timeline, total) {
  const font = (pkg, file) =>
    `data:font/woff2;base64,${fs.readFileSync(path.join(root, "node_modules", pkg, "files", file)).toString("base64")}`;
  const marks = scenes.map((_, i) => `<i style="left:${(i / (scenes.length - 1)) * 100}%"></i>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
@font-face { font-family: Display; src: url(${font("@fontsource-variable/bricolage-grotesque", "bricolage-grotesque-latin-wght-normal.woff2")}); font-weight: 200 800; }
@font-face { font-family: Sans; src: url(${font("@fontsource-variable/instrument-sans", "instrument-sans-latin-wght-normal.woff2")}); font-weight: 400 700; }
${css}</style></head><body><div class="grid"></div>
<header><div class="brand">${mark()}Joshua Asoh</div><div class="progress"><div class="track"></div><div class="done"></div>${marks}<i class="dot"></i></div></header>
${scenes.map((s) => `<section class="${s.kind}-scene">${body[s.kind](s)}</section>`).join("\n")}
<script>document.fonts.ready.then(() => { (${choreograph})(${JSON.stringify(timeline)}, ${total}); window.ready = true; });</script></body></html>`;
}
