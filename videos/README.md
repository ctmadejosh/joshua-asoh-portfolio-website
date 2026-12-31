# Case study videos

Each case study can have two narrated videos in the site's own look:

- **Overview**, about 30 seconds: the problem, what I built, the one idea behind it, where it stands.
- **Technical**, under 2 minutes: where the data comes from, how it's processed and stored, what goes wrong and how that's handled, what isn't proven yet.

## How a video is made

```
videos/specs/<name>.mjs   the script: scenes, words, what appears when
        |
narrate.py                Kokoro speaks each line (free, offline)
        |
render.mjs                times each scene to its words, takes 30 pictures a second in Chromium,
        |                 and FFmpeg joins pictures and sound
        v
public/work/videos/<name>.mp4, .vtt (captions), .jpg (poster)
src/data/videos.json      length and transcript, read by the page
```

The finished files are committed, so the site's build doesn't need any of these tools.

## Setup

1. `bun install`, FFmpeg, and Playwright with Chromium (set `PW_CHROMIUM_PATH` to use an installed one). JetBrains Mono must be installed for code.
2. `pip install kokoro-onnx soundfile`
3. Download `kokoro-v1.0.int8.onnx` and `voices-v1.0.bin` from the [Kokoro model release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) and set `KOKORO_DIR` to their folder.

## Change a video

1. Edit its file in `videos/specs/`.
2. `node videos/render.mjs <name> --stills` writes one picture per scene and reports anything that spills off the screen. Look at them.
3. `node videos/render.mjs <name>` makes the video. Run it again whenever the words change, or the captions and transcript will be out of date.

## Add videos for another project

1. Write `specs/<project>-overview.mjs` and `specs/<project>-technical.mjs`. Copy the closest one.
2. Render both.
3. In `src/data/work.ts`, add `videos: { overview, technical }` to the case study and `technicalVideo: true` to the section it belongs in.
4. `npm run og` for the link preview picture.

A scene's `type` is `big`, `cards`, `flow`, `shot` (a screenshot), `code` or `html`. `beats` are the narrator's lines, and `at: 1` makes a piece appear with the second line. `*word*` highlights, and `tts` spells out what the voice would misread ("R two" for R2).

## Rules

- Say only what's true today, including what isn't finished.
- No people's faces or names, no private data, no passwords. Screens show sample data, and say so.
- Keep the bottom of the frame empty for captions.
- Say who wrote the code when it was Claude.

## Why there's a Worker

Cloudflare doesn't answer byte-range requests for static files, and Safari won't play a video without them. `worker/index.js` handles `/work/videos/*` and `/explainers/*`; a new video folder has to be added to `run_worker_first` in `wrangler.jsonc`. Cloudflare's limit is 25 MB a file.
