# Explainer videos: how they're made

Every case study, and the home page, has a video of about 30 seconds. Case studies have two versions: **plain English** for anyone, and **technical** for engineers and hiring managers. Nobody records or edits them. Each one is a short script in a data file that a program narrates, films, and encodes, so changing a video means changing its text and running one command.

## The 30-second version

> A video is a list of **scenes** in TypeScript. A script sends each sentence to an **open-source text-to-speech model** running on my machine, and the length of the audio sets how long each scene stays up. **Headless Chromium** opens an HTML page in the site's design system and takes a screenshot of every frame, 30 per second. **ffmpeg** joins the frames and the audio into an MP4. The same script produces the captions and the on-page transcript, so they always match.

```mermaid
flowchart LR
    S[src/data/explainers.ts<br/>scenes + narration] --> N[narrate.py<br/>Kokoro text-to-speech]
    N -- "one WAV per sentence, cached" --> T[render.mjs<br/>timeline from audio lengths]
    S --> T
    T --> P[template.mjs<br/>HTML page, seek to any ms]
    P -- "JPEG per frame" --> F[ffmpeg<br/>H.264 + AAC]
    N --> F
    F --> O[public/explainers/<br/>.mp4]
    T --> C[.vtt captions + .jpg poster]
    T --> M[src/data/explainerFiles.json<br/>length + fingerprint]
    M & O & C --> W[ExplainerVideo.tsx<br/>player, transcript, analytics]
```

## Make a video for a new case study

1. Add the case study to `src/data/work.ts`.
2. In `src/data/explainers.ts`, add an entry whose `id` is the case study's slug. Copy an existing one and change the words.
3. Look at the scenes as still images, which takes seconds: `npm run videos -- my-slug --stills`
4. Render it, about a minute per video: `npm run videos -- my-slug`
5. Commit `public/explainers/` and `src/data/explainerFiles.json` with the script.

The case study page finds the video by its slug. To put one on any other page (a project, a blog post), add `<ExplainerVideo id="my-slug" />`.

### The scenes you can use

| `kind` | What it shows | Good for |
|---|---|---|
| `title` | Title beside the JA mark | Opening |
| `scatter` | 3–6 loose cards drifting apart | The problem |
| `gather` | 3–6 cards wired into one hub | The idea |
| `flow` | 2–5 steps with a signal running through them; `mine: true` marks my own work | How it works |
| `stats` | 1–3 large numbers that count up | Results |
| `points` | 2–4 checked items | Practices, stack |
| `chat` | A question and answer, labelled "Example" | Assistants and search |
| `close` | A closing line and a link | Ending |

A shape that works: `title`, the problem, the idea or the flow, the result, `close`. That's five or six scenes and roughly 75 words of narration.

### Writing rules
- Use only facts and numbers already on the site. Platform-wide figures are labelled as the team's.
- In the plain version, no acronym or product name that needs explaining.
- The render stops with a message if a video runs over 36 seconds or text spills out of the frame.

## How each step works

**1. Narration.** `narrate.py` runs [Kokoro](https://github.com/thewh1teagle/kokoro-onnx), an open-weight text-to-speech model, on the CPU. It needs no account or API key, and no text leaves the machine. Each sentence becomes one WAV file named after a hash of its text and voice, in `node_modules/.cache/explainers/`. Changing one sentence re-records only that sentence. Acronyms the voice would read as words (CLI, SES, ECS) are spelled out for it, and names it gets wrong, such as Igbo, are respelled in `SOUNDS_LIKE` in `render.mjs`. Captions keep the normal spelling.

**2. Timeline.** `render.mjs` measures each WAV and adds fixed pauses. A scene lasts as long as its narration, so sound and picture can't drift apart.

**3. Filming.** `template.mjs` builds one 1920×1080 page using the site's colours, fonts, and logo. Every movement is a *paused* Web Animation. `window.seek(ms)` sets them all to one moment, then the script takes a screenshot. Because frames don't depend on real time, a slow machine gives the same video as a fast one. That's the reason to do it this way instead of screen recording, where a busy CPU drops frames.

**4. Encoding.** Frames are piped straight into ffmpeg, never written to disk. H.264 with `yuv420p` plays in every browser, `+faststart` puts the index at the front so playback can begin before the download ends, and `loudnorm` sets the volume to −16 LUFS so every video is equally loud.

**5. Freshness check.** The fingerprint in `explainerFiles.json` is a hash of the scenes and the template version. `e2e/explainers.spec.ts` recomputes it in CI, so a script can't be edited without re-rendering its video. The same fingerprint is in the video's URL (`?v=…`), so browsers can cache a video for a year and still get a new one the moment it changes.

## On the page

`src/components/site/ExplainerVideo.tsx` uses the browser's own `<video>` player, with no video library or third-party host.
- **Speed:** `preload="none"`, so a visitor downloads only the poster image until they press play.
- **Accessibility:** captions are on by default, there's a text transcript, and the player works by keyboard.
- **Search:** each page includes `VideoObject` structured data.
- **Analytics:** `explainer_play` and `explainer_complete`, with the video and version.

## Setting up a machine to render

Rendering happens on a developer's machine, and the results are committed. Cloudflare's build only copies them. You need Node 22, Playwright with Chromium, ffmpeg, and Python 3.10+:

```bash
bun install && npx playwright install chromium
python3 -m venv ~/kokoro && ~/kokoro/bin/pip install kokoro-onnx soundfile
base=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
curl -L -o ~/kokoro/kokoro-v1.0.onnx $base/kokoro-v1.0.onnx   # 326 MB
curl -L -o ~/kokoro/voices-v1.0.bin  $base/voices-v1.0.bin    # 28 MB

export EXPLAINER_PYTHON=~/kokoro/bin/python EXPLAINER_MODELS=~/kokoro
npm run videos -- home
```

| Variable | Meaning |
|---|---|
| `EXPLAINER_PYTHON` | The Python that has `kokoro-onnx` installed |
| `EXPLAINER_MODELS` | Folder holding the two model files |
| `EXPLAINER_VOICE` | Kokoro voice, default `am_michael` |
| `EXPLAINER_SPEED` | Speaking speed, default `1.05` |
| `PW_CHROMIUM_PATH` | Optional: an existing Chromium to use |

## Decisions and trade-offs

| Choice | Instead of | Why |
|---|---|---|
| Video as code | A video editor | Text changes are one-line diffs, every video matches the site, and a new one takes minutes |
| Screenshots on a controlled clock | Screen recording | No dropped frames, and the same result each time |
| A local open model | A paid voice API | Free, private, and repeatable. The cost is a less natural voice than the best paid ones |
| Files in the repo | YouTube, or object storage such as R2 | No third-party cookies or extra service. The cost is repository size: each re-render adds about 1–2 MB per video to git history. If that grows, move the files to R2 |
| A rendered MP4 | Live HTML animation on the page | It can also be posted to LinkedIn, and it adds almost no JavaScript |
