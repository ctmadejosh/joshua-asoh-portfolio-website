# Mụta Igbo

Live at [igbo.juasoh.com](https://igbo.juasoh.com). Case study: [juasoh.com/work/muta-igbo](https://juasoh.com/work/muta-igbo). The code isn't in a public repository yet.

## The 60-second version

> It's a **static page** plus one small endpoint. The lessons, flashcards and pronunciation guide all run in the browser, and progress is saved there too. The only server code is a **translator**: a Cloudflare Worker that asks an AI model for JSON in a fixed shape, checks it, caches it for up to 30 days, and falls back to a second model if the first one fails.

```mermaid
flowchart LR
  B[Browser: lessons, cards, progress] -- "POST /api/translate" --> W[Worker]
  W --> C{Cached?}
  C -- yes --> B
  C -- no --> M1[Model 1]
  M1 -- "fails or bad format" --> M2[Model 2]
  M1 --> V[Check the JSON]
  M2 --> V
  V --> K[(Cache, 30 days)] --> B
```

## Where data lives

| Data | Where |
|---|---|
| Lessons: 120+ phrases in 8 units, typical replies, 5 times of day | In the page |
| Streak, flashcards, saved phrases | The visitor's browser (`localStorage`) |
| Past translations | Cloudflare's cache, up to 30 days |

There's no database and no account.

## How practice works

Each card has a level, and each level has a wait: 1, 3, 7, 16, then 35 days. Knowing a card moves it up. A word counts as known from the second level.

## How pronunciation works

1. Remove tone marks and split the word into letters, treating `ch gb gh gw kp kw nw ny sh` as single sounds.
2. Group them into syllables. An `n` or `m` that isn't followed by a vowel is its own beat.
3. Respell each syllable for an English reader, for example `ọ` as "aw".

It's done by rule, so a new translation gets the same guide as a built-in phrase. It doesn't mark pitch, which Igbo uses to tell words apart.

## The translator

- **Input:** up to 200 characters. The model works out which language it is.
- **Output:** the Igbo, the English, the literal meaning, a tip, and a likely reply. If either half of the reply is missing, both are dropped.
- **Cache key:** the text in lower case with extra spaces removed. The cache is per Cloudflare location, so it's a saving, not a guarantee.
- **Limits:** about 20 requests a minute per visitor. The counter is in memory per server instance, so it stops accidents rather than a determined attacker.
- **Free allowance used up:** the app says so and suggests trying the next day.

## Trade-offs

- **Browser storage:** nothing personal to protect, but progress doesn't move between devices.
- **AI translation:** covers anything, but it can be wrong. Check anything important with a fluent speaker.

## Build your own

Put the lessons in a static page. Add a Worker with a Workers AI binding and one route. Ask for JSON only, set a low temperature, check every field before returning it, and cache the good answers.
