// A drawing of the site's page, not a screenshot: the real one shows friends' faces.
const row = (name, count, open) => `<div style="border-top:2px solid #2A3050;padding:26px 0"><b style="font:750 34px Sans;color:#fff">${name}</b><div style="font:500 24px 'JetBrains Mono';color:#A3AAC8;margin-top:4px">${count}</div>${open ? `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-top:20px">${["#3a1d2b", "#1E2338", "#2b2412"].map((c) => `<div style="height:170px;border-radius:14px;background:linear-gradient(160deg,${c},#141829);display:grid;place-items:center"><i style="border:solid transparent;border-width:16px 0 16px 26px;border-left-color:#FFB800"></i></div>`).join("")}</div><div style="background:#6E7BFF;color:#0B0D17;font:650 26px Sans;border-radius:12px;padding:14px;text-align:center;margin-top:18px">Save to phone</div>` : ""}</div>`;
const page = `<div class="split" style="grid-template-columns:520px 1fr;gap:110px">
<div data-at="0" style="background:#0B0D17;border-radius:48px;border:10px solid #11151F;height:760px;padding:52px 38px;overflow:hidden"><div style="font:800 62px/1 Sans;color:#fff;letter-spacing:-.04em;margin-bottom:34px">Josh's Edits</div>${row("Friendsmas 2026", "3 edits", true)}${row("Friendsgiving 2026", "6 edits")}</div>
<div><h2 data-at="0">So I built *one page* for them</h2><ul class="points"><li data-at="0">Every finished edit I share, sorted by event</li><li data-at="0">Watch, or save it straight to a phone</li><li data-at="0">A new cut replaces the old one, and the old one is kept</li></ul></div></div>`.replace("*one page*", '<span class="hl">one page</span>');

export default {
  label: "Case study · Josh's Edits",
  scenes: [
    {
      type: "big",
      eyebrow: "The problem",
      title: "My clips were *everywhere* except where I needed them.",
      sub: "Filmed on a phone, edited on a computer, posted from a phone",
      subAt: 1,
      beats: [
        { say: "My clips are scattered across my phone, iCloud and OneDrive." },
        { say: "And a video edited on a computer has to get back to my phone to be posted." },
      ],
    },
    {
      type: "html",
      html: page,
      beats: [{ say: "So I built one page for finished videos: sorted by event, ready to watch or save." }],
    },
    {
      type: "flow",
      title: "Behind it: an editing workflow I run *with Claude*",
      steps: [
        { label: "I direct", detail: "The clips, the story, the look", at: 0, mine: true },
        { label: "Claude edits", detail: "Writes and runs the code that cuts the video", at: 1 },
        { label: "I review", detail: "Notes, then another cut", at: 2, mine: true },
        { label: "I approve", detail: "Nothing is posted without my yes", at: 2, mine: true },
      ],
      beats: [
        { say: "Behind it is a workflow I run with Claude. I direct." },
        { say: "Claude writes the code that cuts the video." },
        { say: "I send notes until it's right." },
      ],
    },
    {
      type: "big",
      eyebrow: "The result",
      title: "*Nine* finished edits from two parties, all in one place.",
      sub: "As of December 2026",
      beats: [{ say: "So far, that's nine finished edits from two parties, all in one place." }],
    },
  ],
};
