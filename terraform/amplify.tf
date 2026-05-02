# AWS Amplify App
resource "aws_amplify_app" "books_for_tube" {
  name       = var.amplify_app_name
  repository = "https://github.com/${var.github_repository}"

  # GitHub OAuth token for repository access
  access_token = var.github_access_token

  # Build settings for Next.js with test gates
  build_spec = <<-EOT
    version: 1
    frontend:
      phases:
        preBuild:
          commands:
            - npm ci
        build:
          commands:
            - echo "Running tests before build..."
            - npm run test:run
            - echo "✅ All tests passed"
            - echo "Building Next.js application..."
            - npm run build
            - echo "✅ Build successful"
      artifacts:
        baseDirectory: .next
        files:
          - '**/*'
      cache:
        paths:
          - node_modules/**/*
  EOT

  # Environment variables
  environment_variables = {
    GOOGLE_MAPS_API_KEY = var.google_maps_api_key
    NODE_ENV            = "production"
    NEXT_PUBLIC_ENV     = var.environment
  }

  # Enable auto-branch creation (optional)
  enable_auto_branch_creation = false
  enable_branch_auto_build    = true
  enable_branch_auto_deletion = false

  # Platform for SSR support
  platform = "WEB_COMPUTE"

  # Custom rules for routing
  custom_rule {
    source = "/<*>"
    status = "404-200"
    target = "/index.html"
  }

  custom_rule {
    source = "</^[^.]+$|\\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>"
    status = "200"
    target = "/index.html"
  }
}

# Deploy specific branch
resource "aws_amplify_branch" "main" {
  app_id      = aws_amplify_app.books_for_tube.id
  branch_name = var.branch_name

  enable_auto_build = true

  # Environment variables specific to this branch (if needed)
  environment_variables = {
    BRANCH_ENV = var.branch_name
  }

  framework = "Next.js - SSR"
  stage     = "PRODUCTION"
}

# Optional: Custom domain
resource "aws_amplify_domain_association" "custom_domain" {
  count = var.custom_domain != "" ? 1 : 0

  app_id      = aws_amplify_app.books_for_tube.id
  domain_name = var.custom_domain

  # Wait for DNS propagation
  wait_for_verification = true

  sub_domain {
    branch_name = aws_amplify_branch.main.branch_name
    prefix      = ""
  }

  sub_domain {
    branch_name = aws_amplify_branch.main.branch_name
    prefix      = "www"
  }
}

# Optional: Store API key in SSM Parameter Store for better security
resource "aws_ssm_parameter" "google_maps_api_key" {
  name        = "/books-for-tube/${var.environment}/google-maps-api-key"
  description = "Google Maps API key for Books for Tube application"
  type        = "SecureString"
  value       = var.google_maps_api_key

  tags = {
    Application = var.amplify_app_name
    Environment = var.environment
  }
}
