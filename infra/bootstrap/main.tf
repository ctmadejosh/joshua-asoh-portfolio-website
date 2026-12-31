# One-time setup, run by hand (from AWS CloudShell or your laptop) BEFORE the
# pipeline can deploy anything. It creates the two things a pipeline needs
# but cannot create for itself:
#
#   1. An S3 bucket for Terraform state (the record of what Terraform built).
#   2. A trust link (OIDC) so GitHub Actions can sign in to AWS with short-lived
#      credentials instead of long-lived access keys stored as secrets.
#
# This folder keeps its own state in a local file (terraform.tfstate) because
# the state bucket doesn't exist yet when it runs. Keep that file safe, or
# simply re-import if it's lost; it's small and rarely changes.

terraform {
  required_version = ">= 1.10"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = var.region
  default_tags {
    tags = { Project = "juasoh", ManagedBy = "terraform", Stack = "bootstrap" }
  }
}

data "aws_caller_identity" "current" {}

locals {
  state_bucket = "juasoh-terraform-state-${data.aws_caller_identity.current.account_id}"
  repo         = "${var.github_owner}/${var.github_repo}"
}

# ---------------------------------------------------------------------------
# 1. Terraform state bucket
# ---------------------------------------------------------------------------

resource "aws_s3_bucket" "state" {
  #checkov:skip=CKV_AWS_18:Access logging needs a second bucket and mostly records Terraform's own reads; CloudTrail already records who changed the bucket.
  #checkov:skip=CKV2_AWS_62:Nothing needs to react to state file writes.
  #checkov:skip=CKV_AWS_144:Cross-region replication doubles the cost for a single small file that versioning already protects.
  #checkov:skip=CKV_AWS_145:Encrypted with S3-managed keys (AES-256); a customer-managed KMS key adds cost for no gain on a single-user account.
  bucket = local.state_bucket
  # The state is the only record of what Terraform manages; don't let a
  # `terraform destroy` here take it out by accident.
  lifecycle {
    prevent_destroy = true
  }
}

# Keep every previous version of the state, so a bad apply can be rolled back.
resource "aws_s3_bucket_versioning" "state" {
  bucket = aws_s3_bucket.state.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "state" {
  bucket = aws_s3_bucket.state.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

# Old state versions are kept 90 days for rollback, then deleted, so the
# bucket doesn't grow forever. The current version is never expired.
resource "aws_s3_bucket_lifecycle_configuration" "state" {
  bucket = aws_s3_bucket.state.id
  rule {
    id     = "expire-old-state-versions"
    status = "Enabled"
    filter {}
    noncurrent_version_expiration {
      noncurrent_days = 90
    }
    abort_incomplete_multipart_upload {
      days_after_initiation = 7
    }
  }
}

# State can contain sensitive values; it must never be public.
resource "aws_s3_bucket_public_access_block" "state" {
  bucket                  = aws_s3_bucket.state.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# Refuse any request that isn't over HTTPS.
resource "aws_s3_bucket_policy" "state" {
  bucket = aws_s3_bucket.state.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Sid       = "DenyInsecureTransport"
      Effect    = "Deny"
      Principal = "*"
      Action    = "s3:*"
      Resource  = [aws_s3_bucket.state.arn, "${aws_s3_bucket.state.arn}/*"]
      Condition = { Bool = { "aws:SecureTransport" = "false" } }
    }]
  })
}

# ---------------------------------------------------------------------------
# 2. GitHub Actions -> AWS with OIDC (no stored keys)
# ---------------------------------------------------------------------------
# GitHub issues each workflow run a signed token that says which repo, branch,
# and environment it is. AWS checks that token against the rules below and,
# if it matches, hands back credentials that expire within the hour.

resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

# --- Who may sign in -------------------------------------------------------
# Both roles accept only a run of this repository (by its permanent ID, not
# just its name) on the main branch. Pull requests get no AWS access at all:
# a PR can change the workflow and the Terraform it runs, so any credentials
# its jobs could reach would belong to whoever wrote the PR.
#
# tests/iam.tftest.hcl checks these rules on every pull request.

locals {
  oidc = "token.actions.githubusercontent.com"
  trusted_runs = {
    plan   = "repo:${local.repo}:ref:refs/heads/main"
    deploy = "repo:${local.repo}:environment:production"
  }
}

data "aws_iam_policy_document" "trust" {
  for_each = local.trusted_runs

  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]
    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github.arn]
    }
    condition {
      test     = "StringEquals"
      variable = "${local.oidc}:aud"
      values   = ["sts.amazonaws.com"]
    }
    condition {
      test     = "StringEquals"
      variable = "${local.oidc}:sub"
      values   = [each.value]
    }
    condition {
      test     = "StringEquals"
      variable = "${local.oidc}:repository_id"
      values   = [var.github_repo_id]
    }
    # For the deploy role this is on top of the production approval: a branch
    # that edits the workflow can't deploy, even if its run gets approved.
    condition {
      test     = "StringEquals"
      variable = "${local.oidc}:ref"
      values   = ["refs/heads/main"]
    }
  }
}

# --- Terraform state ---------------------------------------------------------
# State can hold sensitive values, and whoever can write it can make the next
# apply do things nobody reviewed. So: one named file, and only the deploy
# role may write it.

locals {
  state_key    = "contact/terraform.tfstate" # "key" in infra/contact/versions.tf
  state_object = "${aws_s3_bucket.state.arn}/${local.state_key}"
}

data "aws_iam_policy_document" "state_read" {
  statement {
    sid       = "FindState"
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.state.arn]
    condition {
      test     = "StringLike"
      variable = "s3:prefix"
      # "env:/" is where Terraform looks for other workspaces on every init.
      values = [local.state_key, "${local.state_key}.tflock", "env:/"]
    }
  }
  statement {
    sid       = "ReadState"
    actions   = ["s3:GetObject"]
    resources = [local.state_object]
  }
}

data "aws_iam_policy_document" "state_write" {
  source_policy_documents = [data.aws_iam_policy_document.state_read.json]
  statement {
    sid       = "WriteState"
    actions   = ["s3:PutObject"] # no DeleteObject: Terraform never deletes its state
    resources = [local.state_object]
  }
  statement {
    sid       = "LockState"
    actions   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
    resources = ["${local.state_object}.tflock"]
  }
}

# --- What the contact stack is called ----------------------------------------

locals {
  account = data.aws_caller_identity.current.account_id
  arn = {
    apis       = "arn:aws:apigateway:${var.region}::/*"
    functions  = "arn:aws:lambda:${var.region}:${local.account}:function:juasoh-contact*"
    tables     = "arn:aws:dynamodb:${var.region}:${local.account}:table/juasoh-contact-*"
    certs      = "arn:aws:acm:${var.region}:${local.account}:certificate/*"
    identities = "arn:aws:ses:${var.region}:${local.account}:identity/*"
    logs       = "arn:aws:logs:${var.region}:${local.account}:log-group:/aws/*/juasoh-contact*"
    alarms     = "arn:aws:cloudwatch:${var.region}:${local.account}:alarm:juasoh-contact-*"
    topics     = "arn:aws:sns:${var.region}:${local.account}:juasoh-contact-*"
    budgets    = "arn:aws:budgets::${local.account}:budget/juasoh-*"
    pools      = "arn:aws:cognito-idp:${var.region}:${local.account}:userpool/*"
    rules      = "arn:aws:events:${var.region}:${local.account}:rule/juasoh-contact-*"
    roles      = "arn:aws:iam::${local.account}:role/juasoh-contact-*"
    keys       = "arn:aws:kms:${var.region}:${local.account}:key/*"
  }
}

# Reading how the stack is set up, which every plan and apply starts with.
# Settings only: nothing here can read a contact message, a log line, or an
# object in S3. (AWS's own ReadOnlyAccess policy can read all three.)
data "aws_iam_policy_document" "read_settings" {
  #checkov:skip=CKV_AWS_356:The "*" statement holds only list and describe actions that AWS doesn't let you limit to a resource.
  statement {
    sid = "ListOnly"
    actions = [
      "logs:DescribeLogGroups", "logs:DescribeResourcePolicies", "logs:DescribeMetricFilters",
      "cognito-idp:DescribeUserPoolDomain", "cloudwatch:DescribeAlarms",
    ]
    resources = ["*"]
  }
  statement {
    sid = "ReadStackSettings"
    actions = [
      "apigateway:GET",
      "lambda:GetFunction", "lambda:GetFunctionCodeSigningConfig", "lambda:GetFunctionConfiguration",
      "lambda:GetPolicy", "lambda:ListVersionsByFunction", "lambda:ListTags",
      "dynamodb:DescribeTable", "dynamodb:DescribeTimeToLive", "dynamodb:DescribeContinuousBackups",
      "dynamodb:ListTagsOfResource",
      "acm:DescribeCertificate", "acm:ListTagsForCertificate",
      "ses:GetEmailIdentity", "ses:ListTagsForResource",
      "logs:ListTagsForResource", "logs:ListTagsLogGroup",
      "cloudwatch:ListTagsForResource",
      "sns:GetTopicAttributes", "sns:GetSubscriptionAttributes", "sns:ListTagsForResource",
      "budgets:ViewBudget", "budgets:ListTagsForResource",
      "cognito-idp:DescribeUserPool", "cognito-idp:GetUserPoolMfaConfig", "cognito-idp:DescribeUserPoolClient",
      "cognito-idp:AdminGetUser", "cognito-idp:ListTagsForResource",
      "events:DescribeRule", "events:ListTargetsByRule", "events:ListTagsForResource",
      "iam:GetRole", "iam:GetRolePolicy", "iam:ListRolePolicies", "iam:ListAttachedRolePolicies",
      "iam:ListInstanceProfilesForRole",
      "kms:DescribeKey", # which key encrypts a table; can't use the key
    ]
    resources = values(local.arn)
  }
}

# --- Plan role: used on main, before the deploy approval. Can read the
# stack's settings and its state, and change nothing.

resource "aws_iam_role" "plan" {
  name                 = "juasoh-github-plan"
  description          = "GitHub Actions: terraform plan on main (read-only)"
  assume_role_policy   = data.aws_iam_policy_document.trust["plan"].json
  max_session_duration = 3600
}

resource "aws_iam_role_policy" "plan" {
  name   = "read-settings"
  role   = aws_iam_role.plan.id
  policy = data.aws_iam_policy_document.read_settings.json
}

resource "aws_iam_role_policy" "plan_state" {
  name   = "terraform-state"
  role   = aws_iam_role.plan.id
  policy = data.aws_iam_policy_document.state_read.json
}

# --- Permissions boundary: the most any role made by the pipeline can do.
# The deploy role writes the Lambdas' own policies, so without a ceiling it
# could write one that allows everything, attach it to a function, and run it.
# With this, a policy like that still only gets what's listed here.

data "aws_iam_policy_document" "boundary" {
  #checkov:skip=CKV_AWS_356:The "*" statement holds only actions AWS doesn't let you limit to a resource. The functions' own policies narrow them further.
  #checkov:skip=CKV_AWS_111:Same reason: writing metrics and traces has no resource to name.
  statement {
    sid = "StackData"
    actions = [
      "dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem",
      "dynamodb:Query", "dynamodb:Scan",
    ]
    resources = [local.arn.tables]
  }
  statement {
    sid       = "SendEmail"
    actions   = ["ses:SendEmail"]
    resources = [local.arn.identities]
  }
  statement {
    sid       = "WriteLogs"
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = [local.arn.logs]
  }
  statement {
    sid       = "ReadBudget"
    actions   = ["budgets:ViewBudget"]
    resources = [local.arn.budgets]
  }
  statement {
    sid = "MetricsAndTraces"
    actions = [
      "cloudwatch:ListMetrics", "cloudwatch:GetMetricStatistics", "cloudwatch:PutMetricData",
      "xray:PutTraceSegments", "xray:PutTelemetryRecords",
    ]
    resources = ["*"]
  }
}

resource "aws_iam_policy" "boundary" {
  # infra/contact finds this policy by its name.
  name        = "juasoh-stack-boundary"
  description = "The most that any role created by the contact-backend pipeline can do"
  policy      = data.aws_iam_policy_document.boundary.json
}

# --- Deploy role: used only by jobs running in the GitHub "production"
# environment, which requires a manual approval before the job starts.

resource "aws_iam_role" "deploy" {
  name                 = "juasoh-github-deploy"
  description          = "GitHub Actions: terraform apply for the contact backend (production environment only)"
  assume_role_policy   = data.aws_iam_policy_document.trust["deploy"].json
  max_session_duration = 3600
}

# What the deploy role may change: this stack's own resources, by name where
# AWS allows it. docs/aws/security-model.md lists what each line is for.
data "aws_iam_policy_document" "deploy" {
  #checkov:skip=CKV_AWS_109:Deploying sets policies on the stack's own functions, topic and roles. Every one is limited by name, and roles also by the permissions boundary.
  #checkov:skip=CKV_AWS_111:The "*" statements hold only create actions for resources that have no name yet, and API Gateway's log delivery, which AWS doesn't let you limit.
  #checkov:skip=CKV_AWS_356:Same reason.
  source_policy_documents = [data.aws_iam_policy_document.read_settings.json]

  statement {
    sid = "ManageOwnResources"
    actions = [
      "lambda:*",
      "logs:CreateLogGroup", "logs:DeleteLogGroup", "logs:PutRetentionPolicy", "logs:DeleteRetentionPolicy",
      "logs:PutMetricFilter", "logs:DeleteMetricFilter",
      "logs:TagResource", "logs:UntagResource",
      "cloudwatch:PutMetricAlarm", "cloudwatch:DeleteAlarms", "cloudwatch:TagResource", "cloudwatch:UntagResource",
      "sns:CreateTopic", "sns:DeleteTopic", "sns:SetTopicAttributes", "sns:Subscribe", "sns:Unsubscribe",
      "sns:SetSubscriptionAttributes", "sns:TagResource", "sns:UntagResource",
      "budgets:ModifyBudget", "budgets:TagResource", "budgets:UntagResource",
      # Tables, but not what's in them.
      "dynamodb:CreateTable", "dynamodb:UpdateTable", "dynamodb:DeleteTable", "dynamodb:UpdateTimeToLive",
      "dynamodb:UpdateContinuousBackups", "dynamodb:TagResource", "dynamodb:UntagResource",
      "events:PutRule", "events:DeleteRule", "events:EnableRule", "events:DisableRule",
      "events:PutTargets", "events:RemoveTargets", "events:TagResource", "events:UntagResource",
    ]
    resources = [
      local.arn.functions, local.arn.logs, local.arn.alarms, local.arn.topics,
      local.arn.budgets, local.arn.tables, local.arn.rules,
    ]
  }
  statement {
    # AWS picks these resources' names (random IDs), so they can only be
    # limited to this account and region.
    sid = "ManageUnnamedResources"
    actions = [
      "apigateway:POST", "apigateway:PUT", "apigateway:PATCH", "apigateway:DELETE",
      "acm:DeleteCertificate", "acm:AddTagsToCertificate", "acm:RemoveTagsFromCertificate",
      "ses:CreateEmailIdentity", "ses:DeleteEmailIdentity", "ses:PutEmailIdentity*",
      "ses:TagResource", "ses:UntagResource",
    ]
    resources = [local.arn.apis, local.arn.certs, local.arn.identities]
  }
  statement {
    # The private inbox's login. Listed one by one (not cognito-idp:*) so the
    # deploy role can manage the pool and its one user, but can't sign in as
    # anyone, read tokens, or change passwords.
    sid = "InboxLogin"
    actions = [
      "cognito-idp:UpdateUserPool", "cognito-idp:DeleteUserPool", "cognito-idp:SetUserPoolMfaConfig",
      "cognito-idp:CreateUserPoolClient", "cognito-idp:UpdateUserPoolClient", "cognito-idp:DeleteUserPoolClient",
      "cognito-idp:CreateUserPoolDomain", "cognito-idp:UpdateUserPoolDomain", "cognito-idp:DeleteUserPoolDomain",
      "cognito-idp:AdminCreateUser", "cognito-idp:AdminDeleteUser",
      "cognito-idp:AdminUpdateUserAttributes", "cognito-idp:AdminEnableUser", "cognito-idp:AdminDisableUser",
      "cognito-idp:TagResource", "cognito-idp:UntagResource",
    ]
    resources = [local.arn.pools]
  }
  statement {
    sid = "NoResourceToName"
    actions = [
      "acm:RequestCertificate", "cognito-idp:CreateUserPool",
      # API Gateway's access logs. AWS checks these against the caller.
      "logs:CreateLogDelivery", "logs:GetLogDelivery", "logs:UpdateLogDelivery", "logs:DeleteLogDelivery",
      "logs:ListLogDeliveries", "logs:PutResourcePolicy",
    ]
    resources = ["*"]
  }
  statement {
    sid = "OwnRoles"
    actions = [
      "iam:DeleteRole", "iam:UpdateRole", "iam:UpdateRoleDescription", "iam:UpdateAssumeRolePolicy",
      "iam:TagRole", "iam:UntagRole", "iam:DeleteRolePolicy",
    ]
    resources = [local.arn.roles]
  }
  statement {
    # Creating a role or changing what it can do is allowed only while the
    # boundary is on it. Nothing here can take a boundary off or edit it.
    sid       = "OwnRolesInsideBoundary"
    actions   = ["iam:CreateRole", "iam:PutRolePolicy", "iam:PutRolePermissionsBoundary"]
    resources = [local.arn.roles]
    condition {
      test     = "StringEquals"
      variable = "iam:PermissionsBoundary"
      values   = [aws_iam_policy.boundary.arn]
    }
  }
  statement {
    sid       = "PassOwnRolesToLambda"
    actions   = ["iam:PassRole"]
    resources = [local.arn.roles]
    condition {
      test     = "StringEquals"
      variable = "iam:PassedToService"
      values   = ["lambda.amazonaws.com"]
    }
  }
  statement {
    sid       = "ServiceLinkedRoleForApiGateway"
    actions   = ["iam:CreateServiceLinkedRole"]
    resources = ["arn:aws:iam::${local.account}:role/aws-service-role/ops.apigateway.amazonaws.com/*"]
    condition {
      test     = "StringEquals"
      variable = "iam:AWSServiceName"
      values   = ["ops.apigateway.amazonaws.com"]
    }
  }
}

resource "aws_iam_role_policy" "deploy" {
  name   = "contact-backend"
  role   = aws_iam_role.deploy.id
  policy = data.aws_iam_policy_document.deploy.json
}

resource "aws_iam_role_policy" "deploy_state" {
  name   = "terraform-state"
  role   = aws_iam_role.deploy.id
  policy = data.aws_iam_policy_document.state_write.json
}
