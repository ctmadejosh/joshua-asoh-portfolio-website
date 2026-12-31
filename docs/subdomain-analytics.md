# The Sites tab: every subdomain and its visitors

`juasoh.com/inbox` → **Sites** lists every juasoh.com subdomain with its link, a note, whether I want it shown on the public site, and how many people visit it. Only I can open it.

## The 30-second version

> Each site sends its page views to **one Google Analytics property**, and Google records the **hostname** with each view. When I open the tab, a **Lambda** asks Google for one report split by hostname and matches it to my list of sites, which is stored in **DynamoDB**. The list is data, not code, because this repository is public and some of those sites aren't meant to be found.

```mermaid
flowchart LR
    V[Visitor on any subdomain] -- "page view + hostname" --> GA[(Google Analytics)]
    B[Me on /inbox, signed in] -- "GET /sites, GET /traffic" --> AG[API Gateway<br/>token check] --> L[admin Lambda<br/>is it me?]
    L --> D[(DynamoDB<br/>juasoh-contact-sites)]
    L -- "1. proof of its AWS role" --> G[Google sign-in]
    G -- "2. one-hour read-only token" --> L
    L -- "3. one report, split by hostname" --> GA
```

## How data is stored

`juasoh-contact-sites`, one item per site:

| Field | Notes |
|---|---|
| `host` | **Partition key**, such as `example.juasoh.com` |
| `name`, `note` | Up to 80 and 300 characters |
| `decision` | `undecided`, `show` or `private`. A note to myself: it publishes nothing |
| `public_stats` | Whether its visitor totals are public |

Visitor numbers aren't stored, apart from the [public totals](#public-visitor-numbers). Google keeps them, and the Lambda remembers the last answer for 15 minutes.

## How the numbers are worked out

- One `batchRunReports` call asks for four reports: totals for the last 28 days and the 28 before, views per day, top pages, and where visits came from.
- `www.juasoh.com` counts towards `juasoh.com`. Hostnames that aren't ours, such as translation proxies, are dropped.
- A subdomain that gets visits but isn't on the list is offered with an **Add** button, so a new site can't go unnoticed once it has the tag.
- Visitors who block analytics aren't counted. On juasoh.com, neither are visitors who haven't allowed cookies, so real numbers there are higher, maybe much higher.

## Bounce rate

Each site shows how many visits ended straight away, against a goal of **under 30%**. It's Google's definition: a visit counts as a bounce when it lasted under 10 seconds, saw one page, and had no key event.

**It's only right if each page is counted once.** If a page is counted twice, every visit looks like two pages and almost nothing counts as a bounce. Two things keep it right:

- **The first page of a visit is counted by Google, not by this site.** Google sends that view even when told not to (`send_page_view: false`), so `src/lib/analytics.ts` skips its own.
- **Later pages are counted by this site, not by Google.** In Google Analytics → Admin → Data streams → Enhanced measurement → Page views → advanced settings, **"Page changes based on browser history events" must be off**.

Numbers from before January 2027 were counted twice, so their bounce rate looks far too low.

My own visits aren't counted on juasoh.com: signing in to the admin page marks that browser (`src/lib/analytics.ts`).

## Public visitor numbers

`GET https://aws.juasoh.com/stats` returns 28-day totals for the sites this repository already links to. `?site=<address>` returns one other site, if I ticked **Show visitor numbers publicly** for it.

- **Totals only.** Visitors and visits, nothing about any one person, and nothing at all under 10 visitors.
- **Unlisted sites stay unlisted.** A site that isn't public gets the same 404 as one that doesn't exist.
- **The public function can't reach the private list.** Once an hour the admin Lambda copies the public totals to their own table, `juasoh-contact-public-stats`, and the public one can read only that.
- **Another site can show its own number** by asking from its server (a Cloudflare Worker, for example). Browsers on other addresses are refused by CORS.

## Why there's no Google key

The usual way is to download a key file for a Google robot account and store it as a secret. That key never expires and works from anywhere. Instead, this uses **Workload Identity Federation**: the Lambda signs a "who am I?" request to AWS, Google checks the answer with AWS, and only the admin Lambda's role gets a one-hour, read-only token. Nothing is stored, so nothing can leak.

## One-time setup (about 5 minutes)

1. Open [Google Cloud Shell](https://shell.cloud.google.com) with the Google account that owns the Analytics property, and run:
   ```bash
   curl -sO https://raw.githubusercontent.com/ctmadejosh/joshua-asoh-portfolio-website/main/scripts/setup-ga-access.sh
   bash setup-ga-access.sh <your 12-digit AWS account ID>
   ```
2. Do the two things it prints: give the robot account **Viewer** access in Google Analytics, and save two repository variables in GitHub.
3. Run the `contact-backend` workflow and approve it.

Until then the list works and the tab says analytics isn't connected.

## Adding the tag to a subdomain

Put this in the page's `<head>`. It's the same measurement ID everywhere; the hostname tells the sites apart.

```html
<script async src="https://www.googletagmanager.com/gtag/js?id=G-G1XFK5MDXR"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  gtag("js", new Date());
  gtag("config", "G-G1XFK5MDXR");
</script>
```

If the site sends a Content-Security-Policy header, it must allow the script and `https://*.google-analytics.com`, `https://*.analytics.google.com` and `https://*.googletagmanager.com` (see `public/_headers`).

## Keeping a subdomain unlisted

- No sitemap, and no link from a public page or this repository.
- Send `X-Robots-Tag: noindex, nofollow`, so search engines skip it even if someone links to it.
- **Its name can still be looked up.** Cloudflare issues a certificate for each custom domain, and certificates are published in public [Certificate Transparency logs](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#certificates). Anything that must stay private needs a login, such as Cloudflare Access.
