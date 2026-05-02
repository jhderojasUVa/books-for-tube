variable "aws_region" {
  description = "AWS region for deployment"
  type        = string
  default     = "us-east-1"
}

variable "environment" {
  description = "Environment name (e.g., production, staging)"
  type        = string
  default     = "production"
}

variable "github_repository" {
  description = "GitHub repository in format: owner/repo"
  type        = string
}

variable "github_access_token" {
  description = "GitHub personal access token for Amplify connection"
  type        = string
  sensitive   = true
}

variable "google_maps_api_key" {
  description = "Google Maps API key for production"
  type        = string
  sensitive   = true
}

variable "amplify_app_name" {
  description = "Name of the Amplify application"
  type        = string
  default     = "books-for-tube"
}

variable "branch_name" {
  description = "Git branch to deploy"
  type        = string
  default     = "main"
}

variable "custom_domain" {
  description = "Custom domain for the application (optional)"
  type        = string
  default     = ""
}
