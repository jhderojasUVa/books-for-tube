# Terraform Configuration for AWS Deployment

This directory contains Infrastructure as Code (IaC) for deploying the Books for Tube application to AWS Amplify.

## Files

- `main.tf` - Provider and backend configuration
- `variables.tf` - Input variable definitions
- `amplify.tf` - AWS Amplify resources (app, branch, domain)
- `outputs.tf` - Output values (URLs, IDs)
- `terraform.tfvars.example` - Example variable values template
- `.gitignore` - Ignore sensitive files

## Quick Start

```bash
# 1. Copy and configure variables
cp terraform.tfvars.example terraform.tfvars
nano terraform.tfvars

# 2. Initialize Terraform
terraform init

# 3. Preview changes
terraform plan

# 4. Deploy
terraform apply
```

## Resources Created

- **AWS Amplify App** - Managed Next.js hosting with SSR support
- **Amplify Branch** - Main branch deployment with auto-build
- **SSM Parameter** - Secure storage for Google Maps API key
- **Domain Association** - (Optional) Custom domain configuration

## Requirements

- Terraform >= 1.0
- AWS Provider ~> 5.0
- AWS CLI configured
- GitHub repository with code
- GitHub Personal Access Token

## Variables

Required variables in `terraform.tfvars`:

```hcl
aws_region          = "us-east-1"
github_repository   = "username/repo"
github_access_token = "ghp_xxxxx"
google_maps_api_key = "your_key"
```

See `variables.tf` for all available variables.

## Outputs

After deployment, Terraform outputs:

- `amplify_app_url` - Application URL
- `amplify_app_id` - Amplify app ID
- `amplify_console_url` - AWS Console link
- `ssm_parameter_name` - API key parameter name

## Cost

AWS Amplify Free Tier:
- 1,000 build minutes/month
- 15 GB served/month
- 5 GB stored/month

Estimated cost after free tier: $0-20/month for typical usage.

## Documentation

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete deployment guide including:
- Prerequisites setup
- Step-by-step deployment
- Custom domain configuration
- Troubleshooting
- Security best practices
- Rollback procedures

## Security Notes

⚠️ **Never commit sensitive files:**
- `terraform.tfvars` (contains secrets)
- `*.tfstate` (may contain sensitive data)
- GitHub tokens or API keys

These are automatically ignored via `.gitignore`.

## Support

For issues:
1. Check [DEPLOYMENT.md](./DEPLOYMENT.md) troubleshooting section
2. Review Terraform plan output
3. Check AWS Amplify Console logs
4. Verify AWS CLI credentials

## License

ISC
