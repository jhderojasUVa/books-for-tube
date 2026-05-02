# AWS Deployment Guide

This guide explains how to deploy the Books for Tube application to AWS Amplify using Terraform.

## Prerequisites

### 1. AWS Account Setup
- AWS account with appropriate permissions
- AWS CLI installed and configured
- IAM user with Amplify and SSM permissions

### 2. Install Terraform
```bash
# macOS
brew install terraform

# Windows
choco install terraform

# Linux
wget https://releases.hashicorp.com/terraform/1.7.0/terraform_1.7.0_linux_amd64.zip
unzip terraform_1.7.0_linux_amd64.zip
sudo mv terraform /usr/local/bin/
```

Verify installation:
```bash
terraform version
```

### 3. GitHub Setup
1. Create a GitHub repository for this project
2. Push your code to the repository
3. Create a Personal Access Token:
   - Go to GitHub Settings → Developer settings → Personal access tokens
   - Generate new token (classic)
   - Select scopes: `repo`, `admin:repo_hook`
   - Save the token securely

### 4. Google Maps API Key
- Obtain your API key from Google Cloud Console
- Enable Directions API
- Note the key for Terraform configuration

## Deployment Steps

### Step 1: Configure AWS Credentials

```bash
# Configure AWS CLI
aws configure

# Or set environment variables
export AWS_ACCESS_KEY_ID="your_access_key"
export AWS_SECRET_ACCESS_KEY="your_secret_key"
export AWS_DEFAULT_REGION="us-east-1"
```

### Step 2: Prepare Terraform Variables

```bash
cd terraform

# Copy the example variables file
cp terraform.tfvars.example terraform.tfvars

# Edit terraform.tfvars with your values
nano terraform.tfvars
```

Required values in `terraform.tfvars`:
```hcl
aws_region          = "us-east-1"
environment         = "production"
github_repository   = "your-username/books-for-tube"
github_access_token = "ghp_your_github_token"
google_maps_api_key = "your_google_maps_api_key"
amplify_app_name    = "books-for-tube"
branch_name         = "main"
```

### Step 3: Initialize Terraform

```bash
cd terraform
terraform init
```

This will:
- Download the AWS provider
- Initialize the backend
- Prepare the working directory

### Step 4: Plan the Deployment

```bash
terraform plan
```

Review the output to see what resources will be created:
- AWS Amplify App
- Amplify Branch (main)
- SSM Parameter (for API key)
- Optional: Custom domain association

### Step 5: Deploy to AWS

```bash
terraform apply
```

Type `yes` when prompted to confirm.

This will:
1. Create the Amplify app
2. Connect to your GitHub repository
3. Configure build settings for Next.js
4. Set environment variables
5. Deploy the main branch
6. Store API key in SSM Parameter Store

**Deployment takes 5-10 minutes** for the first build.

### Step 6: Verify Deployment

After successful deployment, Terraform will output:

```
Outputs:

amplify_app_id = "d1234abcdefgh"
amplify_app_url = "https://main.d1234abcdefgh.amplifyapp.com"
amplify_console_url = "https://us-east-1.console.aws.amazon.com/amplify/..."
```

Visit the `amplify_app_url` to see your deployed application!

## Post-Deployment

### Monitor Build Status

Check build status in AWS Console:
```bash
# Get console URL from Terraform output
terraform output amplify_console_url
```

Or use AWS CLI:
```bash
aws amplify list-apps --region us-east-1
```

### View Build Logs

If the build fails, check logs in the AWS Amplify Console or:
```bash
APP_ID=$(terraform output -raw amplify_app_id)
aws amplify list-jobs --app-id $APP_ID --branch-name main --region us-east-1
```

### Update Environment Variables

To update environment variables:

1. Edit `terraform.tfvars`
2. Run `terraform apply`

Or update directly in AWS Console:
- Go to Amplify Console
- Select your app
- Environment variables → Manage variables

### Trigger Manual Build

```bash
APP_ID=$(terraform output -raw amplify_app_id)
aws amplify start-job --app-id $APP_ID --branch-name main --job-type RELEASE --region us-east-1
```

## Custom Domain Setup (Optional)

### Step 1: Update Terraform Variables

In `terraform.tfvars`:
```hcl
custom_domain = "books-for-tube.com"
```

### Step 2: Apply Changes

```bash
terraform apply
```

### Step 3: Configure DNS

Terraform will output DNS records to add to your domain registrar:

1. Go to your domain registrar (e.g., GoDaddy, Namecheap)
2. Add the CNAME records provided by Amplify
3. Wait for DNS propagation (up to 48 hours)

### Step 4: Verify Domain

Check verification status:
```bash
APP_ID=$(terraform output -raw amplify_app_id)
aws amplify get-domain-association --app-id $APP_ID --domain-name books-for-tube.com --region us-east-1
```

## Updating the Application

### Method 1: Git Push (Automatic)

Amplify auto-deploys on every push to the main branch:

```bash
git add .
git commit -m "Update feature"
git push origin main
```

Amplify will automatically:
1. Detect the push
2. Run the build
3. Deploy the new version

### Method 2: Manual Deployment

```bash
# Trigger a new build
APP_ID=$(terraform output -raw amplify_app_id)
aws amplify start-job --app-id $APP_ID --branch-name main --job-type RELEASE
```

## Rollback

### To Previous Version

In AWS Amplify Console:
1. Go to your app
2. Click on "Deployments"
3. Find the previous successful deployment
4. Click "Redeploy this version"

### Complete Teardown

To destroy all infrastructure:

```bash
terraform destroy
```

⚠️ **Warning:** This will delete the Amplify app and all deployments!

## Cost Estimation

### AWS Amplify Free Tier
- 1,000 build minutes/month
- 15 GB served/month
- 5 GB stored/month

### Pricing After Free Tier
- Build minutes: $0.01/minute
- Data transfer: $0.15/GB
- Storage: $0.023/GB/month

**Estimated monthly cost:**
- Low traffic (1k visitors): $0-5
- Medium traffic (10k visitors): $10-20

### Set Up Billing Alerts

```bash
aws budgets create-budget \
  --account-id YOUR_ACCOUNT_ID \
  --budget file://budget.json \
  --notifications-with-subscribers file://notifications.json
```

## Troubleshooting

### Build Fails

1. Check build logs in Amplify Console
2. Verify environment variables are set correctly
3. Test build locally: `npm run build`
4. Check Node.js version matches (20+)

### API Key Not Working

1. Verify environment variable is set:
   ```bash
   aws amplify get-branch --app-id APP_ID --branch-name main
   ```
2. Check SSM Parameter:
   ```bash
   aws ssm get-parameter --name "/books-for-tube/production/google-maps-api-key" --with-decryption
   ```
3. Trigger a new build to apply changes

### Terraform State Issues

If state is corrupted:
```bash
# Backup current state
cp terraform.tfstate terraform.tfstate.backup

# Import existing resources
terraform import aws_amplify_app.books_for_tube APP_ID
```

### Domain Not Working

1. Verify DNS records are correctly configured
2. Check domain association status in Amplify Console
3. Wait for DNS propagation (up to 48 hours)
4. Force SSL certificate renewal if needed

## Security Best Practices

1. **Never commit secrets**
   - Keep `terraform.tfvars` in `.gitignore`
   - Use environment variables or AWS Secrets Manager

2. **Restrict GitHub token**
   - Limit token scope to necessary permissions
   - Rotate tokens regularly

3. **Enable AWS CloudTrail**
   - Monitor API calls
   - Set up alerts for suspicious activity

4. **Use least privilege IAM**
   - Create dedicated IAM user for Terraform
   - Grant only required permissions

5. **Enable MFA**
   - Require MFA for AWS Console access
   - Use MFA for sensitive operations

## Support

For issues or questions:
- Check AWS Amplify documentation: https://docs.aws.amazon.com/amplify/
- Terraform AWS Provider docs: https://registry.terraform.io/providers/hashicorp/aws/
- GitHub Issues: [Your repo issues page]

## License

ISC
