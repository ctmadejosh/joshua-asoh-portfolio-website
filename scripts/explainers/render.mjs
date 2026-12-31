// Turns the scripts in src/data/explainers.ts into videos.
//
//   npm run videos                       every video
//   npm run videos -- this-website       one case study, both cuts
//   npm run videos -- home:plain         one cut
//   npm run videos -- home --stills      just a PNG of each scene, to check the look
//
// Per video: narrate each sentence (narrate.py), lay the scenes out on a
// timeline from the real audio lengths, film the page frame by frame in
// headless Chromium, and encode with ffmpeg. Writes to public/explainers/:
// <id>-<cut>.mp4, .jpg (poster) and .vtt (captions), and records the length
// and a fingerprint in src/data/explainerFiles.json.
//
// Setup (Playwright, ffmpeg, the voice model): docs/explainer-videos.md.
import { execFileSync, spawn } from "node:child_process";
import crypto from "node:crypto";
import { once } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { explainers, explainerFile } from "../../src/data/explainers.ts";
import { sceneHash } from "./hash.mjs";
import { videoPage } from "./template.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const out = path.join(root, "public", "explainers");
const cache = path.join(root, "node_modules", ".cache", "explainers");
const manifestFile = path.join(root, "src", "data", "explainerFiles.json");

const FPS = 30;
const LEAD = 350; // ms from a scene starting to its first word
const TAIL = 450; // ms from its last word to the next scene
const BREATH = 160; // ms between sentences
const HOLD = 900; // extra ms on the last frame
const MAX_SECONDS = 36; // "about 30 seconds"; longer means the script needs cutting

const args = process.argv.slice(2);
const stills = args.includes("--stills");
const wanted = args.filter((a) => !a.startsWith("--"));
const jobs = explainers
  .flatMap((e) => Object.entries(e.cuts).map(([cut, scenes]) => ({ id: e.id, cut, scenes, name: explainerFile(e.id, cut) })))
  .filter((j) => !wanted.length || wanted.includes(j.id) || wanted.includes(`${j.id}:${j.cut}`));
if (!jobs.length) throw new Error(`No explainer matches: ${wanted.join(", ")}`);

// --- 1. Narration, one WAV per sentence, cached by its text and voice.
const sentences = (say) => say.match(/[^.?!]+[.?!]+(?=\s|$)/g).map((s) => s.trim());
// Acronyms the voice would read as words ("cly", "sez"). Captions keep the real spelling.
const SPELL_OUT = /\b(CLI|SES|ECS)\b/g;
// Names the English voice gets wrong, respelled the way they sound. Captions keep the real spelling.
const SOUNDS_LIKE = { "Mụta": "Moota", Igbo: "Eebo" };
const spoken = (text) =>
  Object.entries(SOUNDS_LIKE)
    .reduce((t, [name, sound]) => t.replaceAll(name, sound), text)
    .replace(SPELL_OUT, (word) => word.split("").join("-"));
const voiceKey = [process.env.EXPLAINER_VOICE ?? "am_michael", process.env.EXPLAINER_SPEED ?? "1.05"].join("@");
const wavFor = (text) => path.join(cache, `${crypto.createHash("sha256").update(voiceKey + spoken(text)).digest("hex").slice(0, 16)}.wav`);

fs.mkdirSync(cache, { recursive: true });
fs.mkdirSync(out, { recursive: true });
const missing = [...new Set(jobs.flatMap((j) => j.scenes.flatMap((s) => sentences(s.say))))].filter((t) => !fs.existsSync(wavFor(t)));
if (missing.length) {
  console.log(`narrating ${missing.length} sentences`);
  const list = path.join(cache, "lines.json");
  fs.writeFileSync(list, JSON.stringify(missing.map((text) => ({ text: spoken(text), file: path.basename(wavFor(text)) }))));
  execFileSync(process.env.EXPLAINER_PYTHON ?? "python3", [path.join(here, "narrate.py"), list, cache], { stdio: "inherit" });
}
const lengthOf = (wav) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav])) * 1000;

// --- 2. Timeline: the narration decides how long each scene stays up.
function plan(scenes) {
  let t = 0;
  const clips = [];
  const timeline = scenes.map((scene, i) => {
    const start = t;
    t += LEAD;
    for (const text of sentences(scene.say)) {
      const wav = wavFor(text), ms = lengthOf(wav);
      clips.push({ text, wav, start: t, end: t + ms });
      t += ms + BREATH;
    }
    t += TAIL - BREATH + (i === scenes.length - 1 ? HOLD : 0);
    return { kind: scene.kind, start, end: t };
  });
  return { clips, timeline, total: t };
}

for (const job of jobs) job.plan = plan(job.scenes);
const long = jobs.filter((j) => j.plan.total / 1000 > MAX_SECONDS);
if (long.length) {
  const list = long.map((j) => `  ${j.name}: ${(j.plan.total / 1000).toFixed(1)}s`).join("\n");
  throw new Error(`Shorten the narration to fit ${MAX_SECONDS}s:\n${list}`);
}

// --- 3. Captions: long sentences are split so a line never fills the screen.
const stamp = (ms) => new Date(Math.round(ms)).toISOString().slice(11, 23);
function captions(clips) {
  const cues = clips.flatMap(({ text, start, end }) => {
    const parts = Math.ceil(text.length / 80), words = text.split(" "), chunks = [];
    for (let i = 0, line = ""; i < words.length; i++) {
      line = line ? `${line} ${words[i]}` : words[i];
      if (line.length >= text.length / parts || i === words.length - 1) { chunks.push(line); line = ""; }
    }
    let at = start;
    return chunks.map((chunk) => {
      const next = at + ((end - start) * chunk.length) / chunks.join("").length;
      const cue = `${stamp(at)} --> ${stamp(next)}\n${chunk}\n`;
      at = next;
      return cue;
    });
  });
  return `WEBVTT\n\n${cues.join("\n")}`;
}

// --- 4. Film and encode.
// Read once: the renders running side by side share it, and each writes the whole file.
const manifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
async function render(browser, job) {
  const { clips, timeline, total } = job.plan;
  const seconds = total / 1000;

  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.setContent(videoPage(root, job.scenes, timeline, total));
  await page.waitForFunction(() => window.ready === true);

  // Nothing may spill out of its scene, whatever text a new script uses.
  const spills = await page.evaluate((scenes) =>
    scenes.flatMap((s, i) => {
      window.seek(s.end - 300);
      const el = document.querySelectorAll("section")[i], box = el.getBoundingClientRect();
      return [...el.querySelectorAll("*")]
        .filter((n) => !n.closest("svg") && n.textContent.trim())
        .filter((n) => {
          const r = n.getBoundingClientRect();
          return r.left < 20 || r.right > 1900 || r.top < box.top - 8 || r.bottom > box.bottom + 8 || (n.matches(".card, .node, .hub") && n.scrollWidth > n.clientWidth);
        })
        .slice(0, 1)
        .map((n) => `scene ${i + 1} (${s.kind}): "${n.textContent.trim().slice(0, 50)}"`);
    }), timeline);
  if (spills.length) throw new Error(`${job.name} doesn't fit the frame:\n  ${spills.join("\n  ")}`);

  if (stills) {
    const dir = path.join(cache, "stills");
    fs.mkdirSync(dir, { recursive: true });
    for (const [i, s] of timeline.entries()) {
      await page.evaluate((t) => window.seek(t), s.end - 300);
      await page.screenshot({ path: path.join(dir, `${job.name}-${i + 1}.png`) });
    }
    console.log(`${job.name}: ${seconds.toFixed(1)}s, stills in ${dir}`);
    return page.close();
  }

  const file = (ext) => path.join(out, `${job.name}.${ext}`);
  const delays = clips.map((c, i) => `[${i + 1}:a]aresample=48000,adelay=${Math.round(c.start)}:all=1[a${i}]`).join(";");
  const mix = `${clips.map((_, i) => `[a${i}]`).join("")}amix=inputs=${clips.length}:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,apad[a]`;
  const ffmpeg = spawn("ffmpeg", [
    "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    ...clips.flatMap((c) => ["-i", c.wav]),
    "-filter_complex", `${delays};${mix}`, "-map", "0:v", "-map", "[a]", "-t", seconds.toFixed(3),
    "-vf", "scale=out_range=tv:out_color_matrix=bt709", "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-tune", "animation", "-pix_fmt", "yuv420p",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-c:a", "aac", "-b:a", "96k", "-ac", "1", "-movflags", "+faststart", file("mp4"),
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const finished = once(ffmpeg, "close");

  const cdp = await page.context().newCDPSession(page);
  for (let f = 0; f < Math.ceil(seconds * FPS); f++) {
    await page.evaluate((t) => window.seek(t), (f * 1000) / FPS);
    const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 95 });
    if (!ffmpeg.stdin.write(Buffer.from(data, "base64"))) await once(ffmpeg.stdin, "drain");
  }
  ffmpeg.stdin.end();
  const [code] = await finished;
  if (code !== 0) throw new Error(`ffmpeg failed on ${job.name}`);

  await page.evaluate((t) => window.seek(t), timeline[0].end - 300);
  await page.screenshot({ path: file("jpg"), type: "jpeg", quality: 80 });
  fs.writeFileSync(file("vtt"), captions(clips));
  await page.close();

  manifest[job.name] = { seconds: Math.round(seconds), hash: sceneHash(job.scenes) };
  fs.writeFileSync(manifestFile, `${JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 2)}\n`);
  console.log(`${job.name}: ${seconds.toFixed(1)}s, ${(fs.statSync(file("mp4")).size / 1e6).toFixed(1)} MB`);
}

// Like scripts/og-images.mjs: a local Playwright if there is one, else a global one.
const { chromium } = await import("playwright").catch(() => createRequire(import.meta.url)("playwright"));
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined });
const queue = [...jobs];
await Promise.all(
  Array.from({ length: Math.min(jobs.length, Math.max(1, Math.floor(os.cpus().length * 0.75))) }, async () => {
    for (let job; (job = queue.shift()); ) await render(browser, job);
  })
);
await browser.close();
