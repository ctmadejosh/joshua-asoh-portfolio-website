const time = (t) => `<b style="font:800 74px 'JetBrains Mono';color:#FFB800;-webkit-text-stroke:0">${t}</b>`;
const phone = `<div class="split" style="grid-template-columns:420px 1fr;gap:90px">
<div data-at="0" style="background:linear-gradient(165deg,#3a1d2b,#0B0D17 60%);border-radius:44px;border:10px solid #11151F;height:660px;color:#fff;text-align:center;padding-top:92px;position:relative"><div style="position:absolute;left:0;right:0;top:26px;font:600 24px Sans;color:#A3AAC8">Example</div>
${time("9:05 PM")}<div style="font:700 36px Sans;margin-top:10px" data-at="0">Brought the dessert</div>
<div data-at="1" style="position:absolute;left:28px;right:28px;bottom:120px;font:650 32px/1.25 Sans">“Sorry, traffic was crazy”</div></div>
<div class="cards" style="--cols:2">
<div class="card mine" data-at="0"><b>Time stamp</b><span>Gold, the clip's real time, always in the same spot</span></div>
<div class="card mine" data-at="0"><b>Name line</b><span>White, six words or fewer</span></div>
<div class="card mine" data-at="1"><b>Hook</b><span>On screen from frame one, done by 2.5 seconds</span></div>
<div class="card mine" data-at="1"><b>End card</b><span>1.5 seconds: follow for the next one</span></div>
</div></div>`;
// Lengths of the arrival videos compared for the playbook, read on Dec 29, 2026.
const bars = [["Popular video A", 18], ["Popular video B", 34], ["Popular video C", 36], ["My first one", 80]]
  .map(([label, s], i) => `<div data-at="${i < 3 ? 1 : 2}" style="display:grid;grid-template-columns:330px 1fr;align-items:center;gap:24px;margin-bottom:26px"><span style="font-size:36px">${label}</span><div style="display:flex;align-items:center;gap:20px"><div style="height:62px;border-radius:0 12px 12px 0;width:${s * 13}px;background:${i < 3 ? "#1B3BDB" : "#FFB000"}"></div><b style="font:700 38px Display">${s} s</b></div></div>`)
  .join("");

export default {
  label: "Josh's Edits · How it works",
  scenes: [
    {
      type: "flow",
      title: "From raw clip to *finished video*",
      steps: [
        { label: "Cameras", detail: "Phone and a DJI camera", at: 0 },
        { label: "iCloud + OneDrive", detail: "Where the footage syncs", at: 0 },
        { label: "Working copies", detail: "Only the clips an edit needs", at: 1, mine: true },
        { label: "Edit scripts", detail: "Python and FFmpeg", at: 1, mine: true },
        { label: "Edits site", detail: "Cloudflare Worker and R2", at: 1, mine: true },
      ],
      note: "The original files are never changed.",
      noteAt: 2,
      beats: [
        { say: "Here's how a raw clip becomes a finished video. Footage comes from my phone and a DJI camera, and syncs through iCloud and OneDrive.", tts: "Here's how a raw clip becomes a finished video. Footage comes from my phone and a D J I camera, and syncs through iCloud and OneDrive." },
        { say: "Many files exist only in the cloud, so each edit downloads just the clips it needs." },
        { say: "The originals are never changed." },
      ],
    },
    {
      type: "cards",
      title: "The edit is *code*",
      cols: 3,
      items: [
        { label: "Python", detail: "Holds the shot list: file, start second, crop, caption", at: 0, mine: true },
        { label: "FFmpeg", detail: "Cuts, crops to vertical, converts HDR color, levels the sound", at: 1, mine: true },
        { label: "faster-whisper", detail: "Turns speech into text to find lines and write captions", at: 2, mine: true },
        { label: "Pillow", detail: "Draws the time stamps and name lines", at: 3, mine: true },
        { label: "OpenCV + NumPy", detail: "Photo grids, zooms and punch-ins", at: 3, mine: true },
        { label: "Beat timing", detail: "Cuts placed on the song's beat grid", at: 3, mine: true },
      ],
      beats: [
        { say: "The edit is code. A Python script holds the shot list: which file, which second, which caption." },
        { say: "It drives FFmpeg, which cuts, crops to vertical, fixes HDR color and levels the sound.", tts: "It drives F F mpeg, which cuts, crops to vertical, fixes H D R color, and levels the sound." },
        { say: "faster-whisper transcribes speech, to find the good lines and write captions.", tts: "Faster whisper transcribes speech, to find the good lines and write captions." },
        { say: "Other libraries draw the text and time the cuts to the beat." },
      ],
    },
    {
      type: "html",
      title: "One *design system* for every video",
      html: phone,
      beats: [
        { say: "The look is a system, so every video matches. A gold time stamp shows the clip's real time, with a short white line under it." },
        { say: "Every video opens on a hook and closes on the same end card." },
      ],
    },
    {
      type: "html",
      title: "The pacing came from *TikTok research*",
      html: `<div>${bars}</div><p class="note" data-at="3">New target for arrival videos: 20 to 35 seconds, 2.5 to 4 per person</p>`,
      beats: [
        { say: "The rules came from research. Claude studied popular party arrival videos on TikTok: the hook, the length, the pacing." },
        { say: "They ran eighteen to thirty-six seconds." },
        { say: "My first one ran eighty." },
        { say: "So the target became twenty to thirty-five. Trending sounds get checked again for each video." },
      ],
    },
    {
      type: "flow",
      title: "How Claude and I *work*",
      steps: [
        { label: "Plan", detail: "Hook, shots, length. I approve it", at: 0, mine: true },
        { label: "Edit", detail: "Claude writes and runs the scripts", at: 1 },
        { label: "Check", detail: "A script looks for black frames, freezes, silence and clipping", at: 1 },
        { label: "Review", detail: "I send notes until it's right", at: 2, mine: true },
        { label: "Post", detail: "Only when I say so", at: 2, mine: true },
      ],
      note: "My notes are saved to project memory, so the next edit starts from them.",
      noteAt: 3,
      beats: [
        { say: "Each new video follows the same loop. Claude proposes a plan, and I approve it." },
        { say: "Claude edits, and a script checks the file for black frames, frozen pictures, silence and clipped sound." },
        { say: "I review, send notes, and nothing is posted until I say so." },
        { say: "My notes are saved, so the next edit starts from what I already asked for." },
      ],
    },
    {
      type: "flow",
      title: "Publishing without *losing a version*",
      steps: [
        { label: "publish.py", detail: "Sends 16 MB parts, retries a failed one", at: 0, mine: true },
        { label: "Worker", detail: "Checks a pass that expires", at: 1, mine: true },
        { label: "R2 storage", detail: "Holds the video files", at: 1, mine: true },
        { label: "Library file", detail: "JSON, saved only if nobody else changed it first", at: 2, mine: true },
      ],
      note: "Same name, next version. Old versions stay available.",
      noteAt: 3,
      beats: [
        { say: "A publish script uploads the video in parts and retries any part that fails." },
        { say: "A Cloudflare Worker checks a short-lived pass, then stores the parts in R2.", tts: "A Cloudflare Worker checks a short lived pass, then stores the parts in R two." },
        { say: "The library is one JSON file. A write only succeeds if nobody else changed it first.", tts: "The library is one Jason file. A write only succeeds if nobody else changed it first." },
        { say: "Upload the same name again, and it becomes the next version." },
      ],
    },
  ],
};
