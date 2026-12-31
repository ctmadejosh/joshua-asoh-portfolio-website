# AgentFlow

A learning project: a small platform that runs several AI agents together. Python, FastAPI, async throughout. The code isn't in a public repository yet.

**Status:** the core engine is built. Native tool use, a model-based router and metrics are planned, not done.

## The 60-second version

> A request comes in and a **router** picks the right agent from rules in a config file. Bigger jobs run as a **workflow**: steps with dependencies, run in parallel where they can be, each with a timeout and an optional fallback. Every decision is published as an event, so one run can be traced from start to finish. It uses a **mock language model by default**, so it runs with no API key.

```mermaid
flowchart LR
  A[FastAPI] --> P[Platform] --> R[Policy router] --> AG[Agent] --> T[Tool] --> X[Public API]
  P --> O[Orchestrator: steps, timeouts, fallbacks] --> AG
  P & R & O & AG -. events .-> E[Event bus: logs and traces]
  C[Config] --> P
```

## Design decisions

| Decision | Why |
|---|---|
| Agents are created from config by a factory | Adding one doesn't touch the router or the API |
| Routing rules and language models are swappable | Tests use a mock, and Claude is an option |
| Components publish events and never log directly | Logs and traces are just listeners. A broken one can't break a run |
| Errors say whether they can be retried | Timeouts, 429s and 5xx are retried with backoff. Bad input fails at once |
| A step can name a fallback agent, or let the rest continue | One failed service gives a partial answer instead of none |
| Agents keep no state between runs | Many workflows can run at once. A test runs 25 together and checks nothing leaks |

## Data flow and storage

Agents call three free public APIs: Frankfurter for exchange rates, Open-Meteo for weather, and Wikipedia for summaries. Config can be changed while it's running: the whole file is checked first, then swapped in one step, and a bad change is refused.

## Tests

The suite runs offline. Outside services are faked at the HTTP layer, so the real retry code still runs. It fails below 80% coverage.
