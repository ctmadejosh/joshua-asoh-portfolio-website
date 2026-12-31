# Social planner

Case study: [juasoh.com/work/social-planner](https://juasoh.com/work/social-planner). The code is in a private repository for now.

## The 60-second version

> One Cloudflare Worker does two jobs: it answers web requests, and a timer wakes it every minute to publish anything that's due. State lives in D1, a SQL database, and media lives in R2. Publishing takes several slow steps and a Worker can't sit and wait, so each post is a small **state machine**: do a little work, save progress, stop. The rule that matters most is **never post twice**. If a network doesn't confirm a post, it's marked "unsure" and never resent automatically.

**Status, December 30, 2026:** the tests run against stand-ins for the networks. No real account has been connected, so real posting is unproven.

```mermaid
flowchart LR
  B[Planner page] -->|JSON API| W[Worker]
  C[Timer, every minute] --> W
  W --> D[(D1: posts, targets, stats, inbox)]
  W --> R[(R2: photos and videos)]
  W --> N[Instagram, Threads, LinkedIn, TikTok]
  W --> P[Web Push reminder]
```

## Data model

A **post** is separate from its **targets**. `posts` holds the content and time. `targets` has one row per network, with its own status, progress, error, retry count and lock. One post to four networks is one post row and four target rows, so a LinkedIn failure doesn't touch Instagram.

## Data flow

1. **Upload.** The browser sends the file in 10 MB parts, streamed into R2. A failed part is tried up to three times.
2. **Schedule.** The server checks the time, each network's caption limit, the file and the account, then writes the post and its targets in one transaction.
3. **Publish.** Every minute, up to eight due targets each take a small step. Preparation starts five minutes early.

```mermaid
stateDiagram-v2
  [*] --> waiting
  waiting --> working: 5 minutes before
  working --> publishing: claimed, at the post time
  publishing --> posted: confirmed
  publishing --> failed: clearly refused
  publishing --> unsure: no clear answer
  working --> failed: refused, or out of retries
```

## How it avoids posting twice

1. **A lock.** One SQL `UPDATE … WHERE lock < now … RETURNING` checks and takes the lock, so only one run gets the row.
2. **A fencing token.** Later writes must match that lock's value. A slow run that lost its lock can't overwrite a newer one.
3. **A last claim.** Just before going public, the row is claimed only if the lock still holds and the post is still scheduled.

This is at-most-once publishing. A timeout doesn't say whether a post went out, so I chose a missed post I can fix over a duplicate I can't hide.

## How an account gets connected

The planner uses **OAuth 2.0**, so it never sees a network's password. Each network needs a free developer app. Its ID and secret are entered once on the planner's Accounts page and encrypted before they're saved.

```mermaid
sequenceDiagram
  actor Me
  participant W as Planner (Worker)
  participant N as Network
  participant D as D1
  Me->>W: Tap Connect
  W-->>Me: Redirect to the network, with a random state (also in a 15-minute cookie)
  Me->>N: Sign in and approve the permissions
  N-->>Me: Redirect back with a one-time code and the state
  Me->>W: Code and state
  W->>W: Stop unless the state matches the cookie
  W->>N: Code, app ID and app secret
  N-->>W: Access token
  W->>D: Token, encrypted with AES-256-GCM, and its expiry
```

- **State check:** without it, someone could trick my browser into finishing *their* sign-in and link their account to my planner.
- **The exchange happens on the server**, so the app secret and the token never reach the browser. The page only learns whether an account is connected, its name and when it expires.
- **Decrypted only in memory**, when the Worker calls that network.

| Network | What it needs | Permissions asked for | When the token runs low |
|---|---|---|---|
| Instagram | A Creator or Business account | Publish, stats, comments, messages | Renewed within 10 days of expiry |
| Threads | A Threads account | Publish, stats, replies | Renewed within 10 days of expiry |
| TikTok | An app that TikTok accepts | Send a video to my drafts inbox, list videos, basic stats | Renewed with a refresh token when under an hour is left |
| LinkedIn | A personal profile | Post as me, basic profile | No renewal here. A notification asks me to reconnect 5 days before |

Facebook can be connected too, only to look up public numbers for other Instagram accounts.

**Disconnecting** deletes the saved token. The network keeps its own list of approved apps, so removing the planner there as well ends its access completely.

**Adding a network** means one new entry: its sign-in address, the permissions, how to trade the code for a token, and how to renew it if it can. The rest of the flow is shared.

## Queue and caching

- **Queue:** the `targets` table. Posts have to be edited, cancelled and shown on a calendar, so they'd be in a table anyway.
- **Background sync:** one job at a time, most overdue first, because the free plan allows 50 outside requests per run.
- **Caching:** private data is never cached.

## Security

- Account tokens are encrypted with AES-256-GCM. The key is a Cloudflare secret, outside the database and the code.
- The password is stored as a salted PBKDF2 hash, and sign-in is rate limited.
- Browser writes must come from the site itself. SQL values are always bound parameters.
- Claude can add drafts only. The server refuses to let it schedule or post.

## Tests

120 checks run the real Worker in Miniflare with every network replaced. They cover overlapping runs, a crash in the middle of publishing, a network that never answers, and a post pulled back at the last second. They can't prove that the real networks behave as documented.

## Known limits

- TikTok's rules reject apps made for personal use, so the fallback is a phone reminder.
- LinkedIn gives personal apps no stats or inbox.
- Tests run by hand before a deploy, not in the pipeline.

## Build your own

Create a Worker with a D1 database, an R2 bucket and a one-minute cron trigger. Start with the two tables above and one network. Write the "never answers" test before the happy path, because it shapes the design.
