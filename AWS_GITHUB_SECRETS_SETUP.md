# Setup AWS GitHub Secrets for App Runner Deployment

This guide shows how to set up the required AWS credentials as GitHub Secrets for automatic deployment.

## Prerequisites

- AWS Account with App Runner permissions
- GitHub repository admin access
- AWS CLI configured locally

## Step 1: Create AWS IAM User for GitHub Actions

### 1.1 Create IAM User
```bash
# Create user for GitHub Actions
aws iam create-user --user-name syzychat-github-actions

# Create access key
aws iam create-access-key --user-name syzychat-github-actions
```

**Save the Access Key ID and Secret Access Key!**

### 1.2 Attach Required Policies
```bash
# Attach App Runner full access policy
aws iam attach-user-policy \
  --user-name syzychat-github-actions \
  --policy-arn arn:aws:iam::aws:policy/AppRunnerFullAccess

# Attach IAM read access (for service discovery)
aws iam attach-user-policy \
  --user-name syzychat-github-actions \
  --policy-arn arn:aws:iam::aws:policy/IAMReadOnlyAccess
```

## Step 2: Add GitHub Secrets

Go to your repository: https://github.com/Syzygyx/syzychat/settings/secrets/actions

### 2.1 Add AWS Credentials
Click "New repository secret" and add:

- **Name**: `AWS_ACCESS_KEY_ID`
- **Value**: The Access Key ID from Step 1.1

- **Name**: `AWS_SECRET_ACCESS_KEY`  
- **Value**: The Secret Access Key from Step 1.1

- **Name**: `AWS_REGION`
- **Value**: `us-east-1` (or your preferred region)

### 2.2 Verify Existing Secrets
Make sure you have:
- **Name**: `OPENROUTER_API_KEY`
- **Value**: Your OpenRouter API key

## Step 3: Test the Deployment

### 3.1 Trigger Deployment
The deployment will automatically trigger when you push to main, or you can:

1. Go to Actions tab in your repository
2. Click "Deploy to AWS App Runner"
3. Click "Run workflow"

### 3.2 Monitor Deployment
1. Watch the workflow logs
2. Look for the "Service URL" in the output
3. Test the backend: `curl YOUR_SERVICE_URL/health`

## Step 4: Update Frontend

Once deployed, update the frontend to use the secure backend:

```bash
# Get the service URL from the deployment logs
node update-frontend-for-backend.js YOUR_SERVICE_URL

# Commit and push
git add .
git commit -m "Use secure AWS backend"
git push origin main
```

## Security Notes

- ✅ AWS credentials are stored securely in GitHub Secrets
- ✅ API key is only used during deployment, never exposed
- ✅ Each deployment creates a new service (you can clean up old ones)
- ✅ Services run in AWS with proper security controls

## Troubleshooting

### Common Issues

1. **Permission Denied**
   - Check IAM policies are attached correctly
   - Verify AWS credentials in GitHub Secrets

2. **Service Creation Failed**
   - Check CloudWatch logs for detailed errors
   - Verify the repository URL is correct

3. **Service Won't Start**
   - Check the backend-proxy-example.js file
   - Verify all dependencies are in package.json

### Clean Up Old Services

```bash
# List all services
aws apprunner list-services

# Delete old services
aws apprunner delete-service --service-arn YOUR_SERVICE_ARN
```

## Cost Management

- Each deployment creates a new service
- Old services continue running (and costing money)
- Clean up unused services regularly
- Monitor costs in AWS Billing dashboard

## Next Steps

1. Set up the AWS credentials as GitHub Secrets
2. Push to main to trigger deployment
3. Get the service URL from the workflow logs
4. Update the frontend to use the secure backend
5. Your chat is now secure! 🔒