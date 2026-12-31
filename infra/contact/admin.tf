# ---------------------------------------------------------------------------
# Private inbox: lets Joshua (and only Joshua) read and delete messages, and
# see what this AWS account costs, at juasoh.com/inbox.
# ---------------------------------------------------------------------------
#
#   Browser ──sign in──> Cognito (password + authenticator app code)
#      │                    │ issues a short-lived access token (JWT)
#      └── GET/DELETE /messages  Authorization: Bearer <token>
#                │
#          API Gateway JWT authorizer: rejects any request whose token
#          wasn't issued by this user pool for this app (never reaches Lambda)
#                │
#          admin Lambda: also checks the token belongs to Joshua's user,
#          then reads or deletes in DynamoDB
#
# The admin Lambda is separate from the public contact Lambda on purpose:
# the public function stays write-only, so a bug in the form handler can never
# leak messages. Only this function can read or delete, and only behind login.

# --- Cognito: the login system -------------------------------------------

resource "aws_cognito_user_pool" "admin" {
  name = "${local.name}-admin"

  # Nobody can sign up. The only account is created below by Terraform.
  admin_create_user_config {
    allow_admin_create_user_only = true
  }

  username_attributes      = ["email"]
  auto_verified_attributes = ["email"]

  # Password AND a 6-digit code from an authenticator app on every sign-in.
  mfa_configuration = "ON"
  software_token_mfa_configuration {
    enabled = true
  }

  password_policy {
    minimum_length                   = 12
    require_lowercase                = true
    require_uppercase                = true
    require_numbers                  = true
    require_symbols                  = true
    temporary_password_validity_days = 7
  }

  account_recovery_setting {
    recovery_mechanism {
      name     = "verified_email"
      priority = 1
    }
  }

  # Stops `terraform destroy` (or a console click) from deleting the login.
  deletion_protection = "ACTIVE"
}

# Cognito's hosted sign-in page lives at
# https://juasoh-inbox.auth.us-east-1.amazoncognito.com. It handles the
# password, the first-time authenticator setup (QR code) and resets, so the
# website never sees a password.
resource "aws_cognito_user_pool_domain" "admin" {
  domain       = var.inbox_auth_domain_prefix
  user_pool_id = aws_cognito_user_pool.admin.id
}

# The website's "app" in Cognito. It's a public client (no secret: anything
# shipped to a browser is public) and uses the authorization-code flow with
# PKCE, which is the recommended flow for single-page apps.
resource "aws_cognito_user_pool_client" "inbox" {
  name         = "${local.name}-inbox"
  user_pool_id = aws_cognito_user_pool.admin.id

  generate_secret                      = false
  allowed_oauth_flows_user_pool_client = true
  allowed_oauth_flows                  = ["code"]
  allowed_oauth_scopes                 = ["openid", "email"]
  supported_identity_providers         = ["COGNITO"]
  callback_urls                        = var.inbox_urls
  logout_urls                          = var.inbox_urls
  explicit_auth_flows                  = ["ALLOW_REFRESH_TOKEN_AUTH"]

  # Tokens are short-lived: an hour of access, then sign in again.
  access_token_validity  = 1
  id_token_validity      = 1
  refresh_token_validity = 1
  token_validity_units {
    access_token  = "hours"
    id_token      = "hours"
    refresh_token = "days"
  }

  enable_token_revocation       = true
  prevent_user_existence_errors = "ENABLED"
}

# The one account. Cognito emails a temporary password to this address; the
# first sign-in asks for a new password and sets up the authenticator app.
resource "aws_cognito_user" "owner" {
  user_pool_id = aws_cognito_user_pool.admin.id
  username     = var.recipient_email
  attributes = {
    email          = var.recipient_email
    email_verified = "true"
  }
  desired_delivery_mediums = ["EMAIL"]

  # Cognito manages the password from here on; don't fight it.
  lifecycle {
    ignore_changes = [temporary_password, password]
  }
}

# --- API Gateway: the protected routes ------------------------------------

resource "aws_apigatewayv2_authorizer" "inbox" {
  api_id           = aws_apigatewayv2_api.contact.id
  name             = "cognito-inbox"
  authorizer_type  = "JWT"
  identity_sources = ["$request.header.Authorization"]

  # API Gateway checks the token's signature, expiry, issuer (this user pool)
  # and audience (this app) before the request ever reaches Lambda.
  jwt_configuration {
    issuer   = "https://${aws_cognito_user_pool.admin.endpoint}"
    audience = [aws_cognito_user_pool_client.inbox.id]
  }
}

resource "aws_apigatewayv2_integration" "admin" {
  api_id                 = aws_apigatewayv2_api.contact.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.admin.invoke_arn
  payload_format_version = "2.0"
  timeout_milliseconds   = 25000 # the costs route reads several billing series
}

resource "aws_apigatewayv2_route" "list_messages" {
  api_id             = aws_apigatewayv2_api.contact.id
  route_key          = "GET /messages"
  target             = "integrations/${aws_apigatewayv2_integration.admin.id}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.inbox.id
}

resource "aws_apigatewayv2_route" "delete_message" {
  api_id             = aws_apigatewayv2_api.contact.id
  route_key          = "DELETE /messages/{id}"
  target             = "integrations/${aws_apigatewayv2_integration.admin.id}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.inbox.id
}

resource "aws_apigatewayv2_route" "costs" {
  api_id             = aws_apigatewayv2_api.contact.id
  route_key          = "GET /costs"
  target             = "integrations/${aws_apigatewayv2_integration.admin.id}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.inbox.id
}

# The Sites tab: the private list of subdomains, and Google Analytics numbers.
resource "aws_apigatewayv2_route" "sites" {
  for_each = toset(["GET /sites", "POST /sites", "DELETE /sites/{host}", "GET /traffic"])

  api_id             = aws_apigatewayv2_api.contact.id
  route_key          = each.key
  target             = "integrations/${aws_apigatewayv2_integration.admin.id}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.inbox.id
}

resource "aws_lambda_permission" "admin_sites" {
  for_each = {
    sites   = "*/sites*"
    traffic = "GET/traffic"
  }

  statement_id  = "AllowSitesFromApiGateway-${each.key}"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.admin.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.contact.execution_arn}/*/${each.value}"
}

resource "aws_lambda_permission" "admin_costs" {
  statement_id  = "AllowCostsFromApiGateway"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.admin.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.contact.execution_arn}/*/GET/costs"
}

resource "aws_lambda_permission" "admin_api" {
  statement_id  = "AllowInvokeFromApiGateway"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.admin.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.contact.execution_arn}/*/*/messages*"
}

# Once an hour, copy the visitor totals I've made public to their own table,
# where the public GET /stats can read them. This function does it because its
# role is the only one Google lets read the analytics.
resource "aws_cloudwatch_event_rule" "publish_stats" {
  name                = "${local.name}-publish-stats"
  description         = "Refreshes the public visitor totals"
  schedule_expression = "rate(1 hour)"
}

resource "aws_cloudwatch_event_target" "publish_stats" {
  rule  = aws_cloudwatch_event_rule.publish_stats.name
  arn   = aws_lambda_function.admin.arn
  input = jsonencode({ task = "publish_stats" })
}

resource "aws_lambda_permission" "publish_stats_schedule" {
  statement_id  = "AllowPublishStatsFromSchedule"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.admin.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.publish_stats.arn
}

# --- Lambda: the admin function --------------------------------------------

data "archive_file" "admin" {
  type        = "zip"
  output_path = "${path.module}/.build/admin.zip"

  dynamic "source" {
    for_each = toset(["admin.py", "sites.py"])
    content {
      filename = source.value
      content  = file("${path.module}/../../services/contact/${source.value}")
    }
  }
}

resource "aws_cloudwatch_log_group" "admin" {
  #checkov:skip=CKV_AWS_158:Logs hold no secrets; CloudWatch encrypts at rest by default. A customer-managed KMS key adds ~$1/month for no real gain here.
  #checkov:skip=CKV_AWS_338:30 days is enough to see who read or deleted what; longer retention costs more for logs nobody will read.
  name              = "/aws/lambda/${local.name}-admin"
  retention_in_days = var.log_retention_days
}

resource "aws_lambda_function" "admin" {
  #checkov:skip=CKV_AWS_116:API Gateway calls this synchronously; a dead-letter queue only applies to async invocations.
  #checkov:skip=CKV_AWS_117:The function talks only to DynamoDB's public endpoint. A VPC would need a NAT gateway (~$32/month) and add nothing.
  #checkov:skip=CKV_AWS_115:New AWS accounts have a 10-execution concurrency quota and Lambda refuses reservations that leave under 10 unreserved. API Gateway throttling caps concurrency instead.
  #checkov:skip=CKV_AWS_272:Code signing guards against tampered deploy artifacts in multi-team pipelines; here Terraform zips the reviewed source directly.
  #checkov:skip=CKV_AWS_173:The environment variables are names and IDs, not secrets (Google sign-in uses the role itself, with no key); Lambda encrypts them at rest with an AWS-managed key anyway.
  function_name = "${local.name}-admin"
  description   = "juasoh.com private inbox: messages, costs and sites (behind Cognito login)"
  role          = aws_iam_role.admin.arn

  filename         = data.archive_file.admin.output_path
  source_code_hash = data.archive_file.admin.output_base64sha256
  handler          = "admin.handler"
  runtime          = "python3.13"
  architectures    = ["arm64"]
  memory_size      = 128
  timeout          = 20

  environment {
    variables = {
      TABLE_NAME = aws_dynamodb_table.messages.name
      # The Cognito user ID ("sub") allowed in. A valid token for any other
      # user in the pool still gets 403.
      OWNER_SUB = aws_cognito_user.owner.sub
      # For the costs view: which budget to read.
      ACCOUNT_ID  = data.aws_caller_identity.current.account_id
      BUDGET_NAME = aws_budgets_budget.monthly.name
      # For the Sites tab. The last two are empty until the one-time Google
      # setup is done (docs/subdomain-analytics.md); the tab then says so.
      SITES_TABLE_NAME        = aws_dynamodb_table.sites.name
      PUBLIC_STATS_TABLE_NAME = aws_dynamodb_table.public_stats.name
      GA_PROPERTY_ID          = var.ga_property_id
      GCP_WIF_PROVIDER        = var.gcp_wif_provider
      GA_SERVICE_ACCOUNT      = var.ga_service_account
    }
  }

  tracing_config {
    mode = "Active"
  }

  logging_config {
    log_format = "Text"
    log_group  = aws_cloudwatch_log_group.admin.name
  }

  depends_on = [aws_cloudwatch_log_group.admin, aws_iam_role_policy.admin]
}

resource "aws_iam_role" "admin" {
  name                 = "${local.name}-admin-lambda"
  assume_role_policy   = data.aws_iam_policy_document.lambda_trust.json
  permissions_boundary = local.permissions_boundary
}

data "aws_iam_policy_document" "admin" {
  #checkov:skip=CKV_AWS_356:CloudWatch ListMetrics and GetMetricStatistics don't support resource-level permissions, so "*" is the only option; both are read-only.
  statement {
    # Billing metrics: estimated month-to-date charges per service. Read-only,
    # and free (GetMetricStatistics is in CloudWatch's free API allowance).
    sid       = "ReadBillingMetrics"
    actions   = ["cloudwatch:ListMetrics", "cloudwatch:GetMetricStatistics"]
    resources = ["*"]
  }
  statement {
    sid       = "ReadMonthlyBudget"
    actions   = ["budgets:ViewBudget"]
    resources = ["arn:aws:budgets::${data.aws_caller_identity.current.account_id}:budget/${aws_budgets_budget.monthly.name}"]
  }
  statement {
    sid       = "ReadAndDeleteMessages"
    actions   = ["dynamodb:Scan", "dynamodb:DeleteItem"]
    resources = [aws_dynamodb_table.messages.arn]
  }
  statement {
    sid       = "ManageSitesList"
    actions   = ["dynamodb:Scan", "dynamodb:PutItem", "dynamodb:DeleteItem"]
    resources = [aws_dynamodb_table.sites.arn, aws_dynamodb_table.public_stats.arn]
  }
  statement {
    sid       = "SendXRayTraces"
    actions   = ["xray:PutTraceSegments", "xray:PutTelemetryRecords"]
    resources = ["*"] # X-Ray doesn't support resource-level permissions
  }
  statement {
    sid       = "WriteOwnLogs"
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.admin.arn}:*"]
  }
}

resource "aws_iam_role_policy" "admin" {
  name   = "inbox"
  role   = aws_iam_role.admin.id
  policy = data.aws_iam_policy_document.admin.json
}
