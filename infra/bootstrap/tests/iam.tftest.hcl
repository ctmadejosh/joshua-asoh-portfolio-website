# Checks who can get into AWS and what they can do there, without an AWS
# account. Run with: terraform -chdir=infra/bootstrap test
#
# Every resource is overridden, so "apply" below creates nothing: it only works
# out what the policies would say.
#
# These fail if a change lets pull requests sign in, opens the Terraform
# state to more than its one file, or lets the pipeline give itself more
# access. If one fails, fix the change, not the test.

provider "aws" {
  region                      = "us-east-1"
  access_key                  = "test"
  secret_key                  = "test"
  skip_credentials_validation = true
  skip_requesting_account_id  = true
  skip_metadata_api_check     = true
}

override_data {
  target = data.aws_caller_identity.current
  values = { account_id = "111122223333" }
}

override_resource {
  target = aws_s3_bucket.state
  values = { arn = "arn:aws:s3:::state" }
}

override_resource {
  target = aws_iam_openid_connect_provider.github
  values = { arn = "arn:aws:iam::111122223333:oidc-provider/token.actions.githubusercontent.com" }
}

override_resource {
  target = aws_iam_policy.boundary
  values = { arn = "arn:aws:iam::111122223333:policy/juasoh-stack-boundary" }
}

# The rest are overridden only so that nothing is sent to AWS.
override_resource { target = aws_s3_bucket_versioning.state }
override_resource { target = aws_s3_bucket_server_side_encryption_configuration.state }
override_resource { target = aws_s3_bucket_lifecycle_configuration.state }
override_resource { target = aws_s3_bucket_public_access_block.state }
override_resource { target = aws_s3_bucket_policy.state }
override_resource { target = aws_iam_role.plan }
override_resource { target = aws_iam_role.deploy }
override_resource { target = aws_iam_role_policy.plan }
override_resource { target = aws_iam_role_policy.plan_state }
override_resource { target = aws_iam_role_policy.deploy }
override_resource { target = aws_iam_role_policy.deploy_state }

run "only_main_can_sign_in" {
  command = apply

  assert {
    condition = alltrue([
      for role in [aws_iam_role.plan, aws_iam_role.deploy] : alltrue([
        for s in jsondecode(role.assume_role_policy).Statement :
        toset(keys(s.Condition)) == toset(["StringEquals"]) &&
        s.Condition.StringEquals["token.actions.githubusercontent.com:aud"] == "sts.amazonaws.com" &&
        s.Condition.StringEquals["token.actions.githubusercontent.com:ref"] == "refs/heads/main" &&
        s.Condition.StringEquals["token.actions.githubusercontent.com:repository_id"] == var.github_repo_id
      ])
    ])
    error_message = "Both roles must accept only this repository's main branch, matched exactly (no wildcards)."
  }

  assert {
    condition = (
      [for s in jsondecode(aws_iam_role.plan.assume_role_policy).Statement : s.Condition.StringEquals["token.actions.githubusercontent.com:sub"]]
      == ["repo:ctmadejosh/joshua-asoh-portfolio-website:ref:refs/heads/main"] &&
      [for s in jsondecode(aws_iam_role.deploy.assume_role_policy).Statement : s.Condition.StringEquals["token.actions.githubusercontent.com:sub"]]
      == ["repo:ctmadejosh/joshua-asoh-portfolio-website:environment:production"]
    )
    error_message = "The plan role trusts main, and the deploy role trusts the approved production environment. Nothing else, and never pull_request."
  }
}

run "state_is_one_file" {
  command = apply

  assert {
    condition = alltrue([
      for s in jsondecode(aws_iam_role_policy.deploy_state.policy).Statement :
      s.Action == "s3:ListBucket" ? can(s.Condition.StringLike["s3:prefix"]) : contains([
        "arn:aws:s3:::state/contact/terraform.tfstate",
        "arn:aws:s3:::state/contact/terraform.tfstate.tflock",
      ], s.Resource)
    ])
    error_message = "State access must name the contact state and its lock file, never the whole bucket."
  }

  assert {
    condition = alltrue([
      for s in jsondecode(aws_iam_role_policy.deploy_state.policy).Statement :
      !contains(flatten([s.Action]), "s3:DeleteObject") || endswith(s.Resource, ".tflock")
    ])
    error_message = "Only the lock file may be deleted, never the state."
  }

  assert {
    condition = toset(flatten([
      for s in jsondecode(aws_iam_role_policy.plan_state.policy).Statement : s.Action
    ])) == toset(["s3:ListBucket", "s3:GetObject"])
    error_message = "The plan role must not be able to write the state."
  }
}

run "plan_role_only_reads_settings" {
  command = apply

  assert {
    condition = alltrue([
      for a in flatten([for s in jsondecode(aws_iam_role_policy.plan.policy).Statement : s.Action]) :
      can(regex("^[a-z-]+:(Get|List|Describe|View|AdminGetUser$)|^apigateway:GET$", a)) && !strcontains(a, "*")
    ])
    error_message = "The plan role may only have read actions, each written out in full."
  }

  assert {
    condition = length(setintersection(
      flatten([for s in jsondecode(aws_iam_role_policy.plan.policy).Statement : s.Action]),
      [
        "dynamodb:GetItem", "dynamodb:BatchGetItem", "dynamodb:Query", "dynamodb:Scan", "dynamodb:GetRecords",
        "logs:GetLogEvents", "logs:FilterLogEvents", "logs:StartQuery", "logs:GetQueryResults", "s3:GetObject",
      ]
    )) == 0
    error_message = "The plan role must not be able to read contact messages, logs or files."
  }
}

run "deploy_role_cannot_raise_its_own_access" {
  command = apply

  assert {
    condition = alltrue([
      for s in jsondecode(aws_iam_role_policy.deploy.policy).Statement :
      try(s.Condition.StringEquals["iam:PermissionsBoundary"], "") == "arn:aws:iam::111122223333:policy/juasoh-stack-boundary"
      if length(setintersection(flatten([s.Action]), [
        "iam:CreateRole", "iam:PutRolePolicy", "iam:AttachRolePolicy", "iam:PutRolePermissionsBoundary",
      ])) > 0
    ])
    error_message = "The pipeline may create roles, or change what they can do, only with the permissions boundary on them."
  }

  assert {
    condition = alltrue([
      for a in flatten([for s in jsondecode(aws_iam_role_policy.deploy.policy).Statement : s.Action]) :
      !can(regex("^(\\*|iam:.*\\*|iam:(DeleteRolePermissionsBoundary|CreatePolicy.*|SetDefaultPolicyVersion|DeletePolicy.*|.*User.*|.*AccessKey.*)|sts:.*)$", a))
    ])
    error_message = "The deploy role must not be able to edit or remove the boundary, or manage users and keys."
  }

  assert {
    condition = alltrue([
      for s in jsondecode(aws_iam_role_policy.deploy.policy).Statement :
      s.Condition.StringEquals["iam:PassedToService"] == "lambda.amazonaws.com" && s.Resource == "arn:aws:iam::111122223333:role/juasoh-contact-*"
      if contains(flatten([s.Action]), "iam:PassRole")
    ])
    error_message = "PassRole must be limited to this stack's roles, and to Lambda."
  }

  assert {
    condition = alltrue([
      for s in jsondecode(aws_iam_role_policy.deploy.policy).Statement :
      !anytrue([for a in flatten([s.Action]) : strcontains(a, "*")])
      if contains(flatten([s.Resource]), "*")
    ])
    error_message = "A wildcard action must never be combined with every resource."
  }

  assert {
    condition = alltrue([
      for a in flatten([for s in jsondecode(aws_iam_policy.boundary.policy).Statement : s.Action]) :
      !can(regex("^(\\*|iam:|sts:|s3:|lambda:)", a)) && !strcontains(a, "*")
    ])
    error_message = "The boundary must stay a short list of what the functions need, with no access to IAM, S3 or Lambda."
  }
}
