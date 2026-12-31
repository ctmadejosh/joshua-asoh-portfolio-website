#!/usr/bin/env bash
# One-time setup so the admin page's Sites tab can read Google Analytics.
# Run it in Google Cloud Shell (https://shell.cloud.google.com), signed in with
# the Google account that owns the Analytics property:
#
#   bash setup-ga-access.sh <your 12-digit AWS account ID>
#
# It creates a free Google Cloud project with a read-only robot account, and
# lets exactly one AWS role (the admin Lambda's) act as that robot. No key is
# created, so there's nothing to store or leak. Safe to run again.
set -euo pipefail

aws_account="${1:-}"
[[ "$aws_account" =~ ^[0-9]{12}$ ]] || { echo "Usage: bash setup-ga-access.sh <12-digit AWS account ID>" >&2; exit 1; }

role="juasoh-contact-admin-lambda"
pool="aws"
provider="admin-lambda"
account="analytics-reader"

# Project IDs are unique across all of Google, so reuse ours or make a new one.
project="$(gcloud projects list --filter='labels.purpose=juasoh-analytics' --format='value(projectId)' --limit=1)"
if [[ -z "$project" ]]; then
  project="juasoh-analytics-$RANDOM"
  gcloud projects create "$project" --name="juasoh analytics" --labels=purpose=juasoh-analytics
fi
number="$(gcloud projects describe "$project" --format='value(projectNumber)')"
gcloud services enable analyticsdata.googleapis.com iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com --project="$project"

email="$account@$project.iam.gserviceaccount.com"
gcloud iam service-accounts describe "$email" --project="$project" >/dev/null 2>&1 ||
  gcloud iam service-accounts create "$account" --display-name="Reads juasoh.com analytics" --project="$project"

gcloud iam workload-identity-pools describe "$pool" --location=global --project="$project" >/dev/null 2>&1 ||
  gcloud iam workload-identity-pools create "$pool" --location=global --project="$project"
gcloud iam workload-identity-pools providers describe "$provider" --workload-identity-pool="$pool" --location=global --project="$project" >/dev/null 2>&1 ||
  gcloud iam workload-identity-pools providers create-aws "$provider" --workload-identity-pool="$pool" --location=global \
    --account-id="$aws_account" --project="$project"

# Only this one role may act as the robot, not the whole AWS account. A new
# account can take a few seconds to exist everywhere, hence the retries.
member="principalSet://iam.googleapis.com/projects/$number/locations/global/workloadIdentityPools/$pool/attribute.aws_role/arn:aws:sts::$aws_account:assumed-role/$role"
for try in 1 2 3 4 5; do
  gcloud iam service-accounts add-iam-policy-binding "$email" --role=roles/iam.workloadIdentityUser \
    --member="$member" --project="$project" >/dev/null && break
  [[ "$try" == 5 ]] && exit 1
  sleep 10
done

cat <<DONE

Done. Two things left:

1. Google Analytics -> Admin -> Property access management -> + -> Add users
   Email: $email
   Role:  Viewer (untick "Notify new users by email")

2. GitHub -> repo Settings -> Secrets and variables -> Actions -> Variables
   GCP_WIF_PROVIDER    projects/$number/locations/global/workloadIdentityPools/$pool/providers/$provider
   GA_SERVICE_ACCOUNT  $email

Then run the contact-backend workflow and approve it.
DONE
