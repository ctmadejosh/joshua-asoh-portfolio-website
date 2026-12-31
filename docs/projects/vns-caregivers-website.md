# VNS Caregivers website

Live at [vnscaregivers.com](https://vnscaregivers.com). Case study: [juasoh.com/work/vns-caregivers-website](https://juasoh.com/work/vns-caregivers-website). The code belongs to the business and stays private, because the same repository holds staff documents.

## The 60-second version

> The public pages are **plain HTML**, joined together by a small build script. One **Cloudflare Worker** runs in front of them: it forwards old links, protects the staff area, takes in forms and runs the office portal. Records live in **D1**, a SQL database. Every form is **saved first and emailed second**, so an email failure can't lose a message.

```mermaid
flowchart LR
  V[Visitor] --> W[Worker]
  W --> P[Static pages]
  W -- "form: save first" --> D[(D1)]
  D -- "then" --> E[Email to the office]
  S[Office staff] -- "sign-in" --> A[Cloudflare Access] --> W
  D -- nightly --> B[(R2 backups)] --> T[Practice restore]
```

## Data flow: a contact form

1. The Worker cleans the fields and checks for spam.
2. The message is saved. Suspected spam is saved with the reason and isn't emailed, so a real message caught by mistake can be found.
3. Real messages are emailed to the office. If that fails, an hourly job tries again.

## What's stored

Form messages, hiring candidates, new-hire checklists, signing records, payroll dates, help tickets, user permissions and an activity log. The online application doesn't ask for Social Security or bank details.

## Office portal

- **Sign-in** is handled by Cloudflare Access, and the Worker checks its token on every request.
- **Permissions** are per person and per area (view, add, edit, delete), enforced on the server. The page only hides what someone can't use.
- **Electronic signatures** use a private link that expires. The record keeps the signature, the time and a fingerprint of exactly what was signed. Forms with their own signing rules, such as the I-9, stay on paper.

## Shipping changes

1. A pull request gets its own preview with a separate test database and no email.
2. Unit tests run the server code against a real SQLite database. The check fails under 90% line coverage.
3. Browser tests open every page on a computer and a phone, and screenshots show what changed.
4. Database changes may only add things, so an automatic release can't delete data.
5. After a release, the live site is checked. If it isn't answering, the previous version goes back.

## Keeping it healthy

- An outside monitor checks the site every five minutes.
- A burst of errors sends an alert email.
- Each nightly backup is loaded into a practice database to prove it restores.

## Moving off Weebly

30 old page addresses and 17 old file links forward to their new homes, so bookmarks and search results keep working.

## Trade-offs

- **No framework:** fast pages and little to maintain, but shared parts need a build script.
- **One Worker for everything:** one thing to deploy and test. If the portal grew a lot, I'd split it out.
