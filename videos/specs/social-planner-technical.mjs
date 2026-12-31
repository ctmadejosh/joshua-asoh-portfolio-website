export default {
  label: "Social planner · How it works",
  scenes: [
    {
      type: "flow",
      title: "One Worker, *two jobs*",
      steps: [
        { label: "Browser + timer", detail: "Page requests, and a cron run every minute", at: 0 },
        { label: "Cloudflare Worker", detail: "The API and the scheduler", at: 0, mine: true },
        { label: "D1 + R2", detail: "SQL database, and storage for media", at: 1, mine: true },
        { label: "Four networks", detail: "Instagram, Threads, LinkedIn, TikTok", at: 1 },
      ],
      beats: [
        { say: "The planner is one Cloudflare Worker with two jobs. It answers web requests, and a timer wakes it every minute to publish whatever is due." },
        { say: "Posts live in D1, a SQL database. Photos and videos live in R2.", tts: "Posts live in D one, a sequel database. Photos and videos live in R two." },
      ],
    },
    {
      type: "html",
      title: "A post is *split by network*",
      html: `<div class="split" style="grid-template-columns:.8fr 1.2fr">
<div class="card" data-at="0"><b><code>posts</code></b><span>1 row: the caption, the media, the time</span></div>
<div class="cards" style="--cols:2">
<div class="card mine" data-at="0"><b>Instagram</b><span>posted</span></div><div class="card mine" data-at="0"><b>Threads</b><span>posted</span></div>
<div class="card warn" data-at="1"><b>LinkedIn</b><span>failed: retry only this one</span></div><div class="card mine" data-at="0"><b>TikTok</b><span>sent to finish in the app</span></div></div></div>
<p class="note" data-at="0">Each one is its own row in <code>targets</code>, with its own status, error and retry count.</p>`,
      beats: [
        { say: "One post is one row. Each network it goes to is a separate row, with its own status." },
        { say: "So if LinkedIn fails, the others are untouched, and only LinkedIn is retried." },
      ],
    },
    {
      type: "flow",
      title: "Publishing is a *state machine*",
      steps: [
        { label: "Waiting", detail: "Until 5 minutes before", at: 0 },
        { label: "Working", detail: "Upload, then poll until it's processed", at: 1, mine: true },
        { label: "Publishing", detail: "Claimed at the post time", at: 2, mine: true },
        { label: "Posted", detail: "The network confirmed", at: 2, mine: true },
      ],
      note: "Progress is saved after every step, so the next run picks up where the last one stopped.",
      noteAt: 1,
      beats: [
        { say: "Networks take time to process a video, and a Worker shouldn't sit and wait. So publishing is a small state machine." },
        { say: "Each minute it does a little work, saves its progress and stops. Uploads start five minutes early." },
        { say: "At the post time, it claims the post and publishes." },
      ],
    },
    {
      type: "code",
      title: "Two runs, *one winner*",
      lines: [
        { text: "UPDATE targets" },
        { text: "SET lock = :now_plus_4_min" },
        { text: "WHERE id = :id" },
        { text: "  AND lock < :now", at: 1 },
        { text: "  AND status IN ('waiting','working')" },
        { text: "RETURNING *", at: 1 },
        { text: "" },
        { text: "-- every later write also needs" },
        { text: "WHERE id = :id AND lock = :mine", at: 2 },
      ],
      points: [
        { text: "Runs can overlap", at: 0 },
        { text: "The check and the lock are one statement", at: 1 },
        { text: "A slow run can't overwrite a newer one", at: 2 },
      ],
      beats: [
        { say: "Two runs can overlap, and both could try to send the same post." },
        { say: "One SQL statement checks the lock and takes it, so only one run gets the row.", tts: "One sequel statement checks the lock and takes it, so only one run gets the row." },
        { say: "Every later write must match that lock, so a slow run can't overwrite a newer one." },
      ],
    },
    {
      type: "cards",
      title: "When a network *doesn't answer*",
      cols: 3,
      items: [
        { label: "Before publishing", detail: "Nothing is public yet. Retry after 1, 2, 4 and 8 minutes", at: 0, mine: true },
        { label: "Refused", detail: "Mark it failed and show the reason", at: 1 },
        { label: "Timeout or crash", detail: "It may be live. Mark it unsure, never resend, ask me", at: 2, tone: "warn" },
      ],
      note: "At-most-once: a missed post can be fixed, a duplicate can't be hidden.",
      noteAt: 3,
      beats: [
        { say: "Errors are handled by when they happen. Before publishing, nothing is public, so it's safe to retry." },
        { say: "A clear refusal is marked as failed." },
        { say: "But after a timeout, the post might be live. It's marked unsure, and never resent on its own." },
        { say: "That's at-most-once publishing. I'd rather fix a missed post than explain a duplicate." },
      ],
    },
    {
      type: "cards",
      title: "Tested by *breaking it*",
      cols: 3,
      items: [
        { label: "57 checks", detail: "The real Worker, run locally with fake networks", at: 0, mine: true },
        { label: "Failures replayed", detail: "Timeouts, crashes and overlapping runs", at: 0, mine: true },
        { label: "Encrypted tokens", detail: "AES-256-GCM, with the key kept outside the database", at: 1, mine: true },
      ],
      note: "Not proven yet: posting to real accounts. That's next.",
      noteAt: 2,
      beats: [
        { say: "Fifty-seven automated checks run the real Worker against fake networks, replaying timeouts, crashes and overlaps." },
        { say: "Account tokens are encrypted, and the key is kept outside the database." },
        { say: "What tests can't prove is how the real networks behave. That's the next step." },
      ],
    },
  ],
};
