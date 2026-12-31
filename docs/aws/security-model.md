# Who can reach what

The access rules behind juasoh.com: which address is open to whom, what each AWS role may do and why, and how GitHub gets into AWS. The rules live in `infra/`, and `infra/bootstrap/tests/iam.tftest.hcl` checks the important ones on every pull request that touches the backend.

## API routes

Everything is behind API Gateway at `aws.juasoh.com`, limited to 2 requests a second (bursts of 5). CORS only decides which web pages may read an answer in a browser. It isn't what keeps anything private.

| Route | Who | Code | What stops misuse |
|---|---|---|---|
| `GET /health` | Anyone | `handler.py` | Returns only `{"ok": true}` |
| `POST /contact` | Anyone | `handler.py` | Size and field checks, honeypot, 5 messages an hour per connection, 50 emails a day |
| `GET /status` | Anyone | `status.py` | Fixed list of public fields (a test checks it), cached for 60 seconds |
| `GET /stats` | Anyone | `status.py` | Only visitor totals I've marked public. Any other site gets the same "not found" as one that doesn't exist |
| `GET /messages`, `DELETE /messages/{id}` | Me | `admin.py` | Sign-in checked by API Gateway, then my user ID checked again in the code |
| `GET /costs` | Me | `admin.py` | Same |
| `GET /sites`, `POST /sites`, `DELETE /sites/{host}`, `GET /traffic` | Me | `admin.py`, `sites.py` | Same |

The `/inbox` page itself is public HTML with no data in it. Hiding it is tidiness; the sign-in is the protection.

## How GitHub gets into AWS

```mermaid
flowchart LR
    PR[Pull request] --> T[Tests and scans<br/>no AWS access]
    M[main branch] --> P[Plan<br/>reads settings and state]
    P --> A{I approve} --> D[Deploy<br/>changes this stack]
```

No keys are stored. GitHub signs a short-lived statement of which repository, branch and environment a job runs in, and AWS checks it before giving out credentials that last up to an hour.

| Role | AWS accepts it only from | Can | Can't |
|---|---|---|---|
| `juasoh-github-plan` | This repository's `main` branch | Read this stack's settings and its Terraform state | Change anything; read messages, logs or other files |
| `juasoh-github-deploy` | The same, in the `production` environment, after my approval | Change this stack's own resources; write its state | Read messages directly; touch other state files; create a role without the ceiling below |

**Why pull requests get nothing.** A pull request can change the workflow and the Terraform it runs, so any access its jobs had would belong to whoever wrote it. The trade-off: the list of changes shows up after merging, not before. It's still before anything changes, because the deploy waits for approval.

**Why the plan can't write state.** Terraform trusts its state file, so being able to write it is close to being able to deploy. The plan runs with `-lock=false`, because taking the lock means writing.

**The ceiling.** The deploy role writes the Lambdas' own permissions. Without a limit it could write a role that's allowed to do everything, then use it. So AWS only lets it create or change a role that carries the `juasoh-stack-boundary` policy, and it can't edit or remove that policy.

## What the deploy role's permissions are for

| Statement | For | Limited to |
|---|---|---|
| `ReadStackSettings`, `ListOnly` | Comparing AWS with the code, on every run | This stack's names; the list actions can't be limited |
| `ManageOwnResources` | Functions, logs, alarms, alert topic, budget, tables, schedules | Names starting `juasoh-contact` (the budget: `juasoh-`). Tables can be changed, but not read |
| `ManageUnnamedResources` | API Gateway, the TLS certificate, email identities | This account and region, because AWS picks the names |
| `InboxLogin` | The Cognito pool and its one user | User pools in this account. No action that signs in, reads tokens or sets a password |
| `NoResourceToName` | Requesting a certificate, creating the pool, API Gateway's access logs | Can't be limited: these exist before there's a name, or AWS doesn't support it |
| `OwnRoles`, `OwnRolesInsideBoundary` | The Lambdas' roles | Roles named `juasoh-contact-*`; creating one or changing its permissions needs the boundary |
| `PassOwnRolesToLambda` | Giving each function its role | Those roles, to Lambda only |
| `ServiceLinkedRoleForApiGateway` | API Gateway's own logging role | That one service |
| State access | Terraform's record and its lock | `contact/terraform.tfstate` and its `.tflock` |

`lambda:*` stays a wildcard, on this stack's functions only: replacing a function's code already gives full control of that function, so listing the actions wouldn't add protection.

## What each function may do

| Function | May |
|---|---|
| Contact form | Add a message, count a sender, send email from the site's address |
| Private inbox | Read and delete messages, manage the sites list, publish visitor totals, read billing figures |
| Status page | Read metrics and the public visitor totals |
| Uptime check | Write metrics in one namespace |

Each also writes its own logs and traces.

## What this doesn't cover

- **An approved deploy is trusted.** It can replace the inbox function's code, and that function can read messages. The approval, and the plan before it, are the control.
- **Settings kept outside this repository:** who must approve the `production` environment, branch rules on `main`, and account-level AWS sign-in. Check those in GitHub and AWS.
- **A flood from many addresses at once** gets past the per-connection limit. The overall limit, the daily email limit and an alarm contain it.
