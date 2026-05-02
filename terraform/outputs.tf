output "amplify_app_id" {
  description = "The ID of the Amplify app"
  value       = aws_amplify_app.books_for_tube.id
}

output "amplify_default_domain" {
  description = "The default domain for the Amplify app"
  value       = aws_amplify_app.books_for_tube.default_domain
}

output "amplify_app_url" {
  description = "The URL of the deployed application"
  value       = "https://${var.branch_name}.${aws_amplify_app.books_for_tube.default_domain}"
}

output "amplify_branch_url" {
  description = "The specific branch URL"
  value       = "https://${aws_amplify_branch.main.branch_name}.${aws_amplify_app.books_for_tube.default_domain}"
}

output "custom_domain_url" {
  description = "Custom domain URL (if configured)"
  value       = var.custom_domain != "" ? "https://${var.custom_domain}" : "Not configured"
}

output "amplify_console_url" {
  description = "AWS Console URL for the Amplify app"
  value       = "https://${var.aws_region}.console.aws.amazon.com/amplify/home?region=${var.aws_region}#/${aws_amplify_app.books_for_tube.id}"
}

output "ssm_parameter_name" {
  description = "SSM Parameter name for Google Maps API key"
  value       = aws_ssm_parameter.google_maps_api_key.name
}
