/**
 * Posts: shorter, first-person writing that isn't a case study. Each one gets
 * a page at /notes/<slug>, a row on /notes, and an item in the RSS feed.
 * Public-safe like everything else on the site: nothing about employer
 * internals, and nothing invented.
 */
export type PostSection = {
  title: string;
  body: string[];
  bullets?: string[];
};

export type Post = {
  slug: string;
  title: string;
  /** One or two sentences: the /notes summary, meta description, and lede. */
  summary: string;
  /** YYYY-MM-DD. */
  published: string;
  /** Short label above the title, e.g. "Learning in public · 2026". */
  context: string;
  tags: string[];
  sections: PostSection[];
};

export const posts: Post[] = [
  {
    slug: "building-agentflow-part-1",
    title: "Building a multi-agent platform to learn how agents actually work",
    summary:
      "I started AgentFlow, a learning project, to understand the plumbing under agent frameworks instead of calling one. Part 1 is the core engine: routing, tools, a workflow runner, and the tests around them.",
    published: "2026-12-13",
    context: "Learning in public · 2026",
    tags: ["Python", "FastAPI", "AI agents", "Design patterns", "Testing"],
    sections: [
      {
        title: "Why build one from scratch",
        body: [
          "Agents are showing up in every tool I use, and most of them hide the interesting parts: how a request gets to the right agent, what happens when an API is down, and how you can tell afterwards what the system decided. I work on developer platforms, so those are exactly the questions I care about.",
          "So in December I started AgentFlow, following a structured project brief in three parts: the core agent engine, an AI provider layer, and deployment on AWS. The rule I set for myself was no agent framework. Every piece is code I wrote and can explain.",
        ],
      },
      {
        title: "What part 1 does",
        body: [
          "A request comes in over a FastAPI endpoint. A policy router checks it against rules in priority order and picks an agent, with a fallback agent when nothing matches. The agent calls a tool, and the tool calls a real API. Today there are three, all free and keyless: Frankfurter for exchange rates, Open-Meteo for weather, and Wikipedia for summaries.",
          "For anything multi-step, an orchestrator runs a workflow as a graph of steps. Steps that don't depend on each other run in parallel, a semaphore caps how many agents are in flight, and each step has a timeout. The LLM is a mock by default, so the whole thing runs without an API key; Claude can be switched on in the config.",
        ],
      },
      {
        title: "Four patterns, each for a reason",
        body: ["I wanted every pattern to earn its place, not to be there because a textbook said so."],
        bullets: [
          "Factory for agents: agent types register themselves and are built from YAML, so adding one never touches the router or the API.",
          "Strategy for routing and for the LLM: a rule holds a match strategy (keyword or regex now, an LLM classifier later), and tests swap in the mock LLM without any special cases.",
          "Observer for observability: components publish events and never call a logger directly. Logs and run traces are just subscribers, and a broken subscriber can't break a run.",
          "Template Method for agents: the base class handles timing, events and errors once, so each agent only writes the part that's actually different.",
        ],
      },
      {
        title: "Designing for failure first",
        body: [
          "Every error carries a flag that says whether it's worth retrying. Timeouts, rate limits and server errors are retried with exponential backoff and jitter; bad input fails fast. One retry helper serves every tool.",
          "A workflow step can name a fallback agent, so if Wikipedia is down the step can ask the LLM instead. A step can also be marked to continue on error, which returns a partial result, skips what depended on it, and records why. Config can be changed at runtime through a PATCH endpoint, but the whole config is re-validated first and swapped in one go, so a bad change leaves the running system alone.",
        ],
      },
      {
        title: "Testing without the network",
        body: [
          "The external APIs are faked at the HTTP transport layer, so the tests still exercise the real request and retry code with no network at all. Part 1 ended with 74 tests at 99% coverage, and the suite fails if coverage drops under 80%.",
          "My favorite test runs 25 workflows at the same time and checks that no state leaks between them. Agents hold no state after they're built and each run gets its own context, and that test is what proves it.",
        ],
      },
      {
        title: "What I traded away",
        body: ["Each of those choices has a cost, and I'd rather name them than pretend they were free."],
        bullets: [
          "No framework: I understand every piece, but I also have to write and maintain what a framework would have given me.",
          "Rules before a model for routing: keyword and regex rules are fast, free and easy to test, but they miss a request that's worded in a way I didn't expect.",
          "Events over direct logging: a broken listener can't break a run, but the code is harder to follow, because nothing in a component shows who is listening.",
          "A mock model by default: tests are quick and repeatable, but they say nothing about how good a real model's answers would be.",
          "Partial results over all-or-nothing: one failed service doesn't sink the run, but whoever reads the answer has to notice that part of it is missing.",
        ],
      },
      {
        title: "What's next",
        body: [
          "Part 2 is the AI provider layer: one interface over Anthropic, OpenAI and an open-source model, native tool use so the model can pick tools itself, and retrieval-augmented generation with a vector store. Part 3 takes it to AWS with Docker, Kubernetes and Terraform, which lines up with the AWS certification I'm studying for.",
          "One lesson I already took from the plan: EKS bills by the hour. I'll develop on a local cluster, apply the Terraform to AWS only for a demo window, tear it down afterwards, and set a budget alert before any of it.",
        ],
      },
    ],
  },
];

export const getPost = (slug: string | undefined) => posts.find((post) => post.slug === slug);

export const postMinutes = (post: Post) => {
  const text = [post.summary, ...post.sections.flatMap((s) => [s.title, ...s.body, ...(s.bullets ?? [])])].join(" ");
  return Math.max(1, Math.round(text.split(/\s+/).length / 220));
};
