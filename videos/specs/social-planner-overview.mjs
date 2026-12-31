export default {
  label: "Case study · Social planner",
  scenes: [
    {
      type: "big",
      eyebrow: "The problem",
      title: "One video. *Four apps.* Four sets of rules.",
      sub: "Instagram, TikTok, Threads and LinkedIn",
      beats: [{ say: "Posting one video to Instagram, TikTok, Threads and LinkedIn means four apps, with four sets of rules." }],
    },
    {
      type: "shot",
      title: "So I built *my own planner*",
      tag: "Sample data",
      images: [{ src: "planner-plan.jpg" }, { src: "planner-stats.jpg", at: 1 }, { src: "planner-inbox.jpg", at: 2 }],
      points: [
        { text: "Schedule once for every network", at: 0 },
        { text: "Stats in one place", at: 1 },
        { text: "One inbox for comments and messages", at: 2 },
      ],
      beats: [
        { say: "So I built my own planner. I write a post once and schedule it everywhere." },
        { say: "It gathers the stats each network shares," },
        { say: "and puts comments and messages in one inbox." },
      ],
    },
    {
      type: "cards",
      title: "The rule behind it: *never post twice*",
      cols: 3,
      items: [
        { label: "Confirmed", detail: "Marked as posted", at: 0, mine: true },
        { label: "Refused", detail: "Marked as failed, with the reason", at: 0 },
        { label: "No clear answer", detail: "It stops and asks me", at: 1, tone: "warn" },
      ],
      beats: [
        { say: "One rule shaped it: never post twice." },
        { say: "If a network doesn't confirm a post, the planner stops and asks me." },
      ],
    },
    {
      type: "big",
      eyebrow: "Where it stands",
      title: "Live, and tested against *simulated* networks.",
      sub: "Next: connecting real accounts, one network at a time",
      subAt: 1,
      beats: [{ say: "It's live, and tested against simulated networks." }, { say: "Connecting my real accounts is the next step." }],
    },
  ],
};
