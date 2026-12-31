# Josh's Edits: the video workflow

Case study: [juasoh.com/work/video-editing-workflow](https://juasoh.com/work/video-editing-workflow). The scripts are private for now, because they sit beside personal footage.

## The 60-second version

> An edit is a **Python script**, not a project file. The script holds a shot list and calls **FFmpeg** to build the video. A written style guide keeps every video looking the same, and an automatic check catches technical faults before I watch it. Finished videos go to a small site: one **Cloudflare Worker** in front of **R2** storage. I direct and approve. Claude writes the scripts and renders.

```mermaid
flowchart LR
  A[Phone and camera clips] --> B[Python shot list]
  B --> C[FFmpeg render]
  C --> D[Automatic check]
  D --> E{My review}
  E -- notes --> B
  E -- approved --> F[Edits site: Worker + R2]
```

## Data flow

1. Clips sync from a phone or camera. Only the ones an edit needs are downloaded.
2. Scripts work on copies and write new files. Originals are never changed.
3. The real time comes from metadata inside each clip, because file dates in a synced folder are often the sync date.
4. An approved cut is uploaded in 16 MB parts. A failed part is retried without starting over.

## Tools

| Tool | Job |
|---|---|
| FFmpeg | Cut, crop to vertical, convert HDR color, join, even out sound |
| faster-whisper | Turn speech into text locally, for captions and finding lines |
| Pillow | Draw time stamps and names |
| OpenCV, NumPy | Photo grids and zooms |

## Storage

There's no database. The library is **one JSON file** in R2, which is enough for a few dozen videos. A write succeeds only if the file hasn't changed since it was read. If it has, the change is applied again to the newer copy. Uploading the same name adds a version and keeps the older ones.

## Security

Publishing needs a pass that expires after an hour, and only its hash is stored.

## Automatic check

Before I see a cut, a script checks for vertical full resolution, black gaps, frozen pictures, silent gaps, loudness and clipping. It can't judge a story or spot a misspelled name.

## Trade-offs

- **Script instead of a timeline:** easy to repeat and change, slower for a one-off creative experiment.
- **JSON file instead of a database:** simple and cheap, wrong for thousands of videos or many editors.
