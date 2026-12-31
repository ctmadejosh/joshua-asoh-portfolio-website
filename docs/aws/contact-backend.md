# The contact backend on AWS: how it works

The contact form on juasoh.com sends messages to an API Joshua built and runs on AWS, at **`https://aws.juasoh.com`**. This guide explains every piece: what it does, why it's there, what it costs, and how to set it up. It's written so you can explain it in an interview.

## The 30-second version

> When someone submits the form, their browser sends the message to **API Gateway** at `aws.juasoh.com`. API Gateway checks the request (where it came from, how often) and hands it to a **Lambda** function. The function validates the message, **saves it to DynamoDB**, then **emails it to me through SES** with Reply-To set to the sender. **CloudWatch** watches for errors and emails me through **SNS** if anything breaks. Everything is defined in **Terraform** and deployed by a **GitHub Actions** pipeline that signs in to AWS with **OIDC**, so no AWS keys are stored anywhere.

```mermaid
flowchart LR
    V[Visitor's browser<br/>juasoh.com/contact] -- "POST /contact (JSON)" --> AG[API Gateway<br/>aws.juasoh.com]
    AG -- "checks CORS + rate limit" --> L[Lambda<br/>Python 3.13]
    L -- "1. save" --> D[(DynamoDB<br/>messages)]
    L -- "2. email" --> S[SES] --> J[Joshua's inbox]
    L -. logs .-> CW[CloudWatch<br/>logs + alarms]
    AG -. 5xx errors .-> CW
    CW -- alarm --> SNS[SNS] --> J
    GH[GitHub Actions] -- "OIDC: no stored keys" --> TF[Terraform] -- builds --> AG & L & D & S & CW
```

## Where everything lives

| Path | What it is |
|---|---|
| `services/contact/handler.py` | The Lambda function: about 150 lines of Python. |
| `services/contact/test_handler.py` | 38 unit tests, run with fake DynamoDB and SES, so no AWS account is needed. |
| `services/contact/admin.py` + `test_admin.py` | The private admin Lambda (messages and costs) and its 22 tests. |
| `services/contact/sites.py` + `test_sites.py` | The Sites tab: the private list of subdomains and their Google Analytics numbers. See [subdomain-analytics.md](../subdomain-analytics.md). |
| `services/contact/status_check.py`, `status.py` + `test_status.py` | The 5-minute uptime checker, the public status API, and their 12 tests. |
| `infra/bootstrap/` | One-time setup you run by hand: the Terraform state bucket, the GitHub→AWS trust (OIDC), and what each GitHub role may do. `tests/` checks those rules. |
| `docs/aws/security-model.md` | Who can reach what, and why each permission exists. |
| `infra/contact/` | The backend itself, one file per concern: `api.tf`, `lambda.tf`, `storage_email.tf`, `domain.tf`, `monitoring.tf`, `admin.tf` (the private inbox). |
| `.github/workflows/contact-backend.yml` | The CI/CD pipeline. |
| `src/components/ContactForm.tsx` | The website side: posts to the API, with an email fallback. |
| `src/pages/InboxPage.tsx`, `src/lib/inboxAuth.ts` | The private inbox page at juasoh.com/inbox and its sign-in. |

## Each AWS service, and why

### API Gateway (HTTP API): the front door
It gives the backend a public HTTPS address (`aws.juasoh.com`) and does the boring-but-important work before any code runs:
- **TLS (HTTPS):** with a free certificate from **ACM** (AWS Certificate Manager), and old TLS versions refused (`TLS_1_2`).
- **CORS:** browsers only let pages on `juasoh.com`, `www.juasoh.com` (and `localhost` for development) read the API's answers. API Gateway answers the browser's "preflight" check itself, so it never reaches the Lambda or costs anything.
- **Throttling:** at most 2 requests per second, with bursts of 5. A bot hammering the form gets `429 Too Many Requests` and can't run up the bill. Everyone shares this limit, so the Lambda also counts messages per sender (below).
- **Access logs:** one JSON line per request (IP, route, status, latency) in CloudWatch.

*Why an HTTP API, not a REST API?* It's the newer, simpler flavour, about 70% cheaper, and has everything this needs.

### Lambda: the code
`handler.py` runs only when a request arrives. You pay per request, not for a server sitting idle. On `POST /contact` it:
1. **Checks the honeypot:** a hidden field people never fill in. If a bot filled it, the function answers "success" (so the bot doesn't learn) and does nothing.
2. **Validates:** all fields required and trimmed, length limits, a sane email address, no line breaks or control characters in the name or subject. That last one blocks *email header injection*, where an attacker sneaks extra headers like `Bcc:` into the email.
3. **Counts it:** one connection can send 5 messages an hour (then `429`), and 50 a day are emailed (the rest wait in the inbox). The count is in its own small table, `juasoh-contact-limits`, under a one-way hash of the address and the hour, and expires by itself. If the counter breaks, messages still get through.
4. **Scores it for spam:** the honeypot misses outreach services that paste the same pitch into real contact forms ("your site isn't ranking on Google, reply with your number"). Each cold-pitch pattern (SEO, ranking claims, asking for a phone number, backlinks, a "review of your website"...) adds a point, and so do a placeholder subject like "subject" and more than 3 links. A form sent under 3 seconds after it appeared (`elapsed_ms`, sent by the website) adds two. That number comes from the browser and can be faked, so it only catches careless bots; the count above is the real limit. At 2 points the message is saved with its `spam_reasons` and shown in `/inbox` as *Likely spam*, logged as `SPAM_FILTERED`, and **not emailed**. Quote requests skip the pitch patterns, since a client can fairly mention SEO for their own site.
5. **Saves to DynamoDB first, then emails.** If SES has a problem, the message is still safe. The failure is logged as `EMAIL_SEND_FAILED`, which triggers an alarm.
6. **Never leaks internals:** any unexpected error returns a generic 500, and the stack trace goes only to the logs.

Settings worth knowing: **Python 3.13**, **ARM (Graviton)** (about 20% cheaper than x86), **128 MB** memory (the minimum), a **10 s** timeout, and **X-Ray tracing** (a timing breakdown of every request: API Gateway → Lambda → DynamoDB/SES).

### DynamoDB: the record of every message
A NoSQL table with one item per message (`id`, name, email, subject, message, time, IP, user agent).
- **On-demand billing:** fractions of a cent per write; no capacity to manage.
- **Point-in-time recovery:** restore the table to any second in the last 35 days.
- **Automatic deletion (TTL):** each message is deleted about a year after it was sent, as [juasoh.com/privacy](https://juasoh.com/privacy) promises.
- **Deletion protection:** stops an accidental `terraform destroy` or console click from wiping it.

To read messages: AWS console → DynamoDB → Tables → `juasoh-contact-messages` → *Explore items*.

### SES (Simple Email Service): the notification email
Sends `[juasoh.com] <subject>` from `contact@juasoh.com` to your inbox, with **Reply-To set to the visitor**, so hitting Reply in your mail app writes back to them.
- **Domain verification (DKIM):** three DNS records prove you own `juasoh.com` and cryptographically sign each email, so it lands in the inbox rather than spam.
- **The sandbox:** new AWS accounts can only send *to* verified addresses. Every email goes to you, and your address is verified, so you **don't need production access**.

### IAM: least privilege
The Lambda's role can do exactly five things: `PutItem` on the messages table (it can't read or delete messages), `UpdateItem` on the limits table, `SendEmail` from its two verified identities, write its own logs, and send X-Ray traces. If the code were ever compromised, that's all an attacker could do. Every role in the stack also carries a **permissions boundary**, a ceiling set in `infra/bootstrap` that the pipeline can't raise. The full map is in [security-model.md](security-model.md).

### CloudWatch + SNS: knowing when something breaks
Four alarms email you (after you confirm the SNS subscription):

| Alarm | Fires when |
|---|---|
| `juasoh-contact-lambda-errors` | The function crashed or timed out. |
| `juasoh-contact-api-5xx` | Visitors got a server error (and fell back to email). |
| `juasoh-contact-email-send-failed` | A message was saved but not emailed. A *log metric filter* turns `EMAIL_SEND_FAILED` log lines into a metric. |
| `juasoh-contact-flood` | 10 or more messages were refused or held back in 5 minutes. |

"No traffic" counts as OK, so a quiet week doesn't page you. Logs are kept 30 days.

### AWS Budgets: no surprise bills
It emails you if the account's monthly bill passes 80% of $5, or is *forecast* to pass $5. It watches the whole account, which on a personal account is the safest net.

### Cognito: the private inbox's login
`juasoh.com/inbox` lists every message and can delete them, for me only:

```mermaid
flowchart LR
    B[Browser<br/>juasoh.com/inbox] -- "1. sign in: password + authenticator code" --> C[Cognito<br/>hosted login]
    C -- "2. short-lived token (1 hour)" --> B
    B -- "3. GET/DELETE /messages + token" --> AG[API Gateway<br/>JWT authorizer]
    AG -- "token valid?" --> A[admin Lambda<br/>is it Joshua?] -- "Scan / DeleteItem" --> D[(DynamoDB)]
```

- **No sign-up.** The user pool only allows accounts created by an admin; Terraform creates exactly one (mine).
- **Two factors.** Every sign-in needs the password and a 6-digit code from an authenticator app (TOTP MFA).
- **The website never sees the password.** Cognito's hosted page handles it. The page uses the OAuth authorization-code flow with **PKCE**: it proves it started the sign-in, so a stolen code is useless.
- **Checked twice.** API Gateway's **JWT authorizer** rejects a missing, expired or forged token before Lambda runs. The admin Lambda then checks the token belongs to my user (`OWNER_SUB`), so even another account in the pool would get 403.
- **A separate Lambda.** The public form's function stays write-only (`PutItem`). Only the admin function can `Scan` and `DeleteItem`, and only behind login. Every read and delete is logged.
- **Costs, for free.** The same page has a **Costs** tab (`GET /costs`). It reads **CloudWatch billing metrics** (estimated month-to-date charges per service) and **AWS Budgets** (total, forecast, limit). Both are free to read, unlike the Cost Explorer API ($0.01 a call). One-time switch: Billing and Cost Management → Billing preferences → Alert preferences → **Receive CloudWatch billing alerts**.
- **Analytics.** The **Analytics** tab embeds a Data Studio (formerly Looker Studio) report of the site's Google Analytics data. Google only shows that data to accounts the report is shared with; none of it passes through AWS.
- **Sites.** The **Sites** tab lists every subdomain with its visitors ([how it works](../subdomain-analytics.md)). The Lambda reads Google Analytics with a short-lived token and no stored key.
- **Hidden.** The page isn't linked, is `noindex`, is disallowed in `robots.txt` and is left out of the sitemap and analytics. That's tidiness, not security: the security is the login.

### Uptime checks and the public status page
`juasoh.com/status` shows live uptime, response times, recent deploys and this month's AWS cost (`infra/contact/status.tf`):

```mermaid
flowchart LR
    EB[EventBridge<br/>every 5 min] --> C[status-check Lambda] -- "GET" --> W[juasoh.com] & A[aws.juasoh.com/health]
    C -- "Up, LatencyMs" --> CW[(CloudWatch<br/>juasoh/Status)]
    CW -- "down 2 checks in a row" --> SNS[SNS] --> J[alert email]
    B[Browser<br/>juasoh.com/status] -- "GET /status (public)" --> S[status Lambda] -- read --> CW
    B -- "recent runs on main" --> GH[GitHub Actions API]
```

- **Synthetic checks, not traffic.** The checker requests both endpoints every 5 minutes whether or not anyone visits, and checks the response body too (the page title, `{"ok": true}`), not just the status code.
- **Alarms** email me (SNS) when a target fails two checks in a row (10 minutes), and again when it recovers.
- **Public but harmless.** `GET /status` has no login. It's read-only (`cloudwatch:GetMetricStatistics` only), cached for 60 seconds and throttled, and it shows one cost total, never the per-service breakdown.
- **$0.** Four custom metrics and two more alarms stay inside CloudWatch's free 10 + 10; the checks fit Lambda's free tier; scheduled EventBridge rules are free.

## Infrastructure as code (Terraform)

Everything above is defined in `infra/contact/*.tf`, so the whole backend can be reviewed in a PR, re-created from scratch, or destroyed with one command. Practices worth calling out:
- **Remote state with locking:** Terraform's record of what it built lives in a versioned, encrypted, private S3 bucket. `use_lockfile` makes it write a lock object while it runs, so two deploys can never collide (no DynamoDB lock table needed on Terraform 1.10+).
- **Pinned versions:** `.terraform.lock.hcl` pins the exact AWS provider build for Linux, Mac and Windows.
- **Default tags:** every resource is tagged `Project=juasoh`, `Stack=contact`, `ManagedBy=terraform`, so the console and bill can be filtered.
- **Security scanning:** Checkov checks the Terraform against more than a hundred AWS best-practice rules. The 21 rules that don't fit a small public contact form are skipped with a **written reason** next to the resource (for example, a VPC would cost about $32/month and add nothing). Explaining a skip is the professional way to handle a scanner finding, rather than silencing it.

## CI/CD (GitHub Actions)

`.github/workflows/contact-backend.yml` runs whenever `services/contact/` or `infra/contact/` changes:

| When | Job | What it does |
|---|---|---|
| Every PR and push | **Test and scan** | Lambda unit tests, `terraform fmt` and `validate`, the access-rule tests, and the Checkov scan. No AWS access. |
| Merge to `main` | **Plan** | `terraform plan` against real AWS with a **read-only** role. The run's summary page lists what will change, so read it before approving. |
| Merge to `main` | **Deploy** | Waits for **your approval** (the GitHub `production` environment), then `terraform apply` and a smoke test of `/health`. |

**OIDC instead of access keys.** GitHub gives each run a signed token saying which repo, branch and environment it is. AWS checks it against rules in `infra/bootstrap` and returns credentials that expire within the hour.
- **Pull requests** get nothing. A PR can change the workflow itself, so any access its jobs had would belong to whoever wrote the PR.
- **The `main` branch** can get the read-only plan role, which sees settings but not messages, logs or files.
- **The approved `production` environment, on `main`,** can get the deploy role.

No AWS keys are stored in GitHub, so there are none to leak or rotate.

## What it costs

At portfolio traffic (a few messages a month), almost everything sits inside AWS's free tier:

| Service | Typical cost |
|---|---|
| API Gateway, Lambda, DynamoDB, SES, SNS, X-Ray | $0 at this volume (pennies even if the free tier has expired) |
| CloudWatch logs (30-day retention) | ~$0 |
| ACM certificate | Free |
| Cognito (one user) | $0: the first 10,000 monthly users are free |
| S3 state bucket | < $0.01 |
| **Total** | **≈ $0–1/month** |

The budget alert and the API throttling are there so this stays true.

## Setting it up (one time, about 30 minutes)

You need an AWS account and access to the Cloudflare dashboard for juasoh.com.

1. **Bootstrap** from [AWS CloudShell](https://console.aws.amazon.com/cloudshell) (a terminal in the AWS console that is already signed in to your account, in region **us-east-1**):
   ```bash
   # Install Terraform (HashiCorp's repo for Amazon Linux)
   sudo yum install -y yum-utils
   sudo yum-config-manager --add-repo https://rpm.releases.hashicorp.com/AmazonLinux/hashicorp.repo
   sudo yum -y install terraform

   git clone https://github.com/ctmadejosh/joshua-asoh-portfolio-website.git
   cd joshua-asoh-portfolio-website/infra/bootstrap
   terraform init
   terraform apply   # review the plan, then type "yes"
   ```
   It prints `TF_STATE_BUCKET`, `AWS_PLAN_ROLE_ARN` and `AWS_DEPLOY_ROLE_ARN`. CloudShell clears installed software between sessions, but keeps your home folder, including this folder's `terraform.tfstate`.
2. **GitHub settings** (in the repo):
   - **Variables:** under *Settings → Secrets and variables → Actions → Variables*, add the three values above.
   - **Secrets:** under the *Secrets* tab next to it, add `CONTACT_RECIPIENT_EMAIL` and `CONTACT_ALERT_EMAIL` (your email), and `AWS_ACCOUNT_ID` (the 12-digit number). This repository's logs are public, and GitHub hides only secrets in them.
   - **Environment:** under *Settings → Environments*, create **`production`** and add yourself as a **required reviewer**.
3. **First deploy:** re-run the `contact-backend` workflow on `main` (*Actions → contact-backend → Run workflow*) and approve it. The *Show outputs* step lists the DNS records to add.
4. **Verify:**
   - **Cloudflare DNS:** add each record from the output under *juasoh.com → DNS*, with **Proxy status set to "DNS only" (grey cloud)**. AWS has to see these records directly.
   - **Two emails:** click the link in the **SES verification email** (to your inbox) and the **SNS subscription confirmation**.
5. **Attach `aws.juasoh.com`:** set the repo variable `CONTACT_CUSTOM_DOMAIN_READY` to `true` and run the workflow again. It waits for the certificate, attaches the domain, switches off the default AWS URL, and prints one last CNAME (`aws.juasoh.com → d-xxxx.execute-api…`). Add it in Cloudflare (DNS only).
6. **Check it:**
   ```bash
   curl https://aws.juasoh.com/health
   ```
   That should print `{"ok": true}`. Then send yourself a message from juasoh.com/contact.

Until step 6 is done, the website's form simply falls back to opening the visitor's email app, so it's safe to deploy the website first.

### Adding the private inbox (one time)
The deploy role needs permission to manage Cognito, so re-run the bootstrap first:

1. In [AWS CloudShell](https://console.aws.amazon.com/cloudshell) (us-east-1), reinstall Terraform if it's gone (CloudShell clears installed software, but keeps your home folder):
   ```bash
   sudo yum install -y yum-utils && sudo yum-config-manager --add-repo https://rpm.releases.hashicorp.com/AmazonLinux/hashicorp.repo && sudo yum -y install terraform
   ```
   ```bash
   cd ~/joshua-asoh-portfolio-website && git pull && cd infra/bootstrap && terraform init && terraform apply
   ```
   The plan should show one change: the deploy role's policy gains the Cognito permissions.
2. Run the `contact-backend` workflow and approve it. It creates the login and the inbox routes, and Cognito emails you a **temporary password**.
3. Put the `inbox_client_id` output into `src/data/site.ts` (`INBOX_AUTH.clientId`) and deploy the site.
4. Open `juasoh.com/inbox` → **Sign in** with your email and the temporary password. Cognito asks for a new password, then shows a QR code: scan it with an authenticator app (Google Authenticator, Microsoft Authenticator, 1Password…) and enter the 6-digit code.

### Adding the status page (one time)
The 5-minute schedule is an EventBridge rule, which the deploy role can't manage yet. In CloudShell:
```bash
cd ~/joshua-asoh-portfolio-website && git checkout -q main && git pull -q && cd infra/bootstrap && terraform init && terraform apply
```
The plan should show one change: the deploy role gains `events:*Rule*`/`*Targets*` permissions on rules named `juasoh-contact-*`. Then merge the change and approve the deploy.

### Tightening the access rules (one time)
**Order matters: do this before approving the next deploy.** Until it's done, the Plan step on `main` can't read the state the new way and the deploy won't start, so nothing breaks; it just waits.

1. In CloudShell, from this version of the code:
   ```bash
   cd ~/joshua-asoh-portfolio-website && git checkout -q main && git pull -q && cd infra/bootstrap && terraform init && terraform plan
   ```
   Expect about **2 to add, 5 to change, 1 to destroy**: the `juasoh-stack-boundary` policy and the plan role's own policy are added, both roles and three of their policies change, and the `ReadOnlyAccess` attachment is removed. **Stop if it wants to create the bucket or the roles:** that means the state file is missing.
2. `terraform apply`, then *Actions → contact-backend → Run workflow* on `main`. Read the Plan summary, then approve.

To undo it, check out the previous commit in CloudShell and apply `infra/bootstrap` again.

## Running it locally
```bash
python -m unittest discover -s services/contact -v   # Lambda tests, no AWS needed
terraform -chdir=infra/bootstrap init -backend=false && terraform -chdir=infra/bootstrap test   # access rules, no AWS needed
cd infra/contact && terraform init -backend=false && terraform validate
```
To try the website against the API before the custom domain exists, build with `VITE_CONTACT_API_URL=https://<id>.execute-api.us-east-1.amazonaws.com/contact`.

## Tearing it down
DynamoDB has deletion protection on purpose. To remove everything:
1. Set `deletion_protection_enabled = false` in `storage_email.tf` and apply.
2. Run `terraform destroy` in `infra/contact`.

The state bucket in `infra/bootstrap` has `prevent_destroy` for the same reason.

## Ideas for the next step
- **AWS WAF** in front of the API, with managed bot rules (about $5+/month; worth it only if spam appears).
- **A CloudWatch dashboard** showing requests, errors and latency in one view.
- **Hosting the website itself on S3 + CloudFront**, built by the same pipeline.
