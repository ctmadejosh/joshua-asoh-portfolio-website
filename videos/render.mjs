// Turns a spec into a finished case study video.
//
//   KOKORO_DIR=... node videos/render.mjs edits-site-overview           the video
//   KOKORO_DIR=... node videos/render.mjs edits-site-overview --stills  one picture per beat, to check it
//
// Writes public/work/videos/<name>.mp4, .vtt (captions) and .jpg (poster), and
// the length and transcript to src/data/videos.json for the page.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { pageFor } from "./template.mjs";

const FPS = 30, LEAD = 0.35, GAP = 0.12, TAIL = 0.35, END = 1.2;
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const name = process.argv[2];
const stills = process.argv.includes("--stills");
const spec = (await import(`./specs/${name}.mjs`)).default;
// Working files stay in the repo folder (ignored by git), not the shared temp folder.
const tmp = path.join(here, ".work", name);
fs.mkdirSync(tmp, { recursive: true });

/** A file's text, or undefined if it isn't there yet. */
const read = (file) => {
  try {
    return fs.readFileSync(file, "utf8");
  } catch (e) {
    if (e.code === "ENOENT") return undefined;
    throw e;
  }
};

// 1. Narration. Only spoken again when the words change.
const beats = spec.scenes.flatMap((s) => s.beats);
const lines = JSON.stringify(beats.map((b) => b.tts ?? b.say));
const linesFile = path.join(tmp, "lines.json");
if (read(linesFile) !== lines) {
  const next = `${linesFile}.new`;
  fs.writeFileSync(next, lines);
  execFileSync(process.env.PYTHON ?? "python3", [path.join(here, "narrate.py"), next, tmp], { stdio: "inherit" });
  fs.renameSync(next, linesFile);
}
const wav = (i) => path.join(tmp, `${String(i).padStart(3, "0")}.wav`);
const seconds = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString();

// 2. Timeline: every scene lasts as long as its words.
let t = 0, n = 0;
const scenes = spec.scenes.map((s) => {
  const start = t;
  t += LEAD;
  const timed = s.beats.map(() => {
    const b = { start: t, end: t + seconds(wav(n)), file: wav(n++) };
    t = b.end + GAP;
    return b;
  });
  t += TAIL;
  return { start, end: t, beats: timed };
});
const duration = t + END;
const timed = scenes.flatMap((s) => s.beats);
console.log(`${name}: ${duration.toFixed(1)} s`);

// 3. Captions, split into short cues.
const stamp = (s) => new Date(s * 1000).toISOString().slice(11, 23);
const cues = beats.flatMap((b, i) => {
  const parts = [""];
  for (const word of b.say.split(" ")) {
    const cur = parts[parts.length - 1];
    if (cur && (cur.length + word.length > 74 || (/[.:?]$/.test(cur) && cur.length > 30))) parts.push(word);
    else parts[parts.length - 1] = cur ? `${cur} ${word}` : word;
  }
  // No one-word leftovers.
  if (parts.length > 1 && parts.at(-1).length < 14) parts.splice(-2, 2, parts.slice(-2).join(" "));
  const { start, end } = timed[i];
  let from = start;
  return parts.map((text) => {
    const to = from + ((end - start) * text.length) / parts.reduce((a, p) => a + p.length, 0);
    const cue = `${stamp(from)} --> ${stamp(to)}\n${text}`;
    from = to;
    return cue;
  });
});

// 4. Pictures.
const { chromium } = await import("playwright").catch(() => createRequire(import.meta.url)("playwright"));
const browser = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {});
const html = pageFor(spec, { duration, scenes: scenes.map(({ start, end, beats: b }) => ({ start, end, beats: b.map(({ start }) => ({ start })) })) });
const open = async () => {
  const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.setContent(html, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  return p;
};
const shot = async (p, at, type = "jpeg") => {
  await p.evaluate((x) => window.seek(x), at);
  return p.screenshot({ type, ...(type === "jpeg" ? { quality: 95 } : {}) });
};

if (stills) {
  const p = await open();
  for (const [i, s] of scenes.entries()) fs.writeFileSync(path.join(tmp, `still-${String(i).padStart(2, "0")}.jpg`), await shot(p, s.end - 0.1));
  // Nothing may spill out of its scene, into the caption space or off the side.
  const spills = await p.evaluate(() => [...document.querySelectorAll("section")].flatMap((s, i) => {
    const box = s.getBoundingClientRect();
    return [...s.querySelectorAll("*")].filter((e) => { const r = e.getBoundingClientRect(); return r.right > box.right + 2 || r.bottom > box.bottom + 30 || r.top < box.top - 30; }).map((e) => `scene ${i}: ${e.tagName} ${e.textContent.slice(0, 40)}`);
  }));
  console.log(spills.length ? spills.join("\n") : "nothing spills out", `\nstills in ${tmp}`);
  await browser.close();
  process.exit(0);
}

const out = path.join(root, "public", "work", "videos");
fs.mkdirSync(out, { recursive: true });
const inputs = timed.flatMap((b) => ["-i", b.file]);
const mix = timed.map((b, i) => `[${i + 1}:a]aresample=48000,adelay=${Math.round(b.start * 1000)}:all=1[a${i}]`).join(";");
const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", FPS, "-i", "-", ...inputs,
  "-filter_complex", `${mix};${timed.map((_, i) => `[a${i}]`).join("")}amix=${timed.length}:normalize=0:duration=longest,loudnorm=I=-16:TP=-1.5,aresample=48000,apad[a];[0:v]format=gbrp,scale=out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int,format=yuv420p[v]`,
  "-map", "[v]", "-map", "[a]", "-t", duration.toFixed(3), "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-tune", "animation",
  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-g", FPS * 4, "-c:a", "aac", "-b:a", "128k", "-ac", "2", "-movflags", "+faststart",
  path.join(out, `${name}.mp4`)].map(String), { stdio: ["pipe", "inherit", "inherit"] });
const done = new Promise((ok, no) => ff.on("close", (c) => (c ? no(new Error(`ffmpeg ${c}`)) : ok())));
const pages = await Promise.all(Array.from({ length: Number(process.env.JOBS ?? 4) }, open));
const frames = Math.ceil(duration * FPS);
for (let f = 0; f < frames; f += pages.length) {
  const batch = await Promise.all(pages.map((p, k) => (f + k < frames ? shot(p, (f + k) / FPS) : null)));
  for (const b of batch) if (b && !ff.stdin.write(b)) await new Promise((r) => ff.stdin.once("drain", r));
}
ff.stdin.end();
await done;
fs.writeFileSync(path.join(out, `${name}.vtt`), `WEBVTT\n\n${cues.join("\n\n")}\n`);
fs.writeFileSync(path.join(out, `${name}.jpg`), await pages[0].screenshot({ type: "jpeg", quality: 85 }).then(() => shot(pages[0], 0)));
await browser.close();

const data = path.join(root, "src", "data", "videos.json");
const all = JSON.parse(read(data) ?? "{}");
all[name] = { seconds: Math.round(duration), transcript: spec.scenes.map((s) => s.beats.map((b) => b.say).join(" ")) };
fs.writeFileSync(data, `${JSON.stringify(Object.fromEntries(Object.entries(all).sort()), null, 2)}\n`);
console.log(`wrote public/work/videos/${name}.mp4 (${(fs.statSync(path.join(out, `${name}.mp4`)).size / 1e6).toFixed(1)} MB)`);
