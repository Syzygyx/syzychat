# GitHub Actions Setup for SyzyChat Lambda

## Overview
This repository includes GitHub Actions workflows to automatically deploy and manage the SyzyChat Lambda function with secure API key handling.

## Required Secrets
Configure these secrets in your GitHub repository settings:

### AWS Credentials
- `AWS_ACCESS_KEY_ID` - Your AWS access key ID
- `AWS_SECRET_ACCESS_KEY` - Your AWS secret access key

### OpenRouter API Key
- `OPENROUTER_API_KEY` - Your OpenRouter API key (e.g., `sk-or-v1-...`)

## Workflows

### 1. Create Lambda Function (`create-lambda.yml`)
**Trigger**: Manual (workflow_dispatch)

**Purpose**: Creates a new Lambda function from scratch

**Steps**:
1. Creates IAM role for Lambda execution
2. Creates Lambda function with the provided code
3. Sets up environment variables with OpenRouter API key
4. Creates Function URL with CORS enabled
5. Updates frontend configuration with the new URL

**Usage**:
1. Go to Actions tab in GitHub
2. Select "Create SyzyChat Lambda Function"
3. Click "Run workflow"
4. Optionally customize function name and runtime

### 2. Deploy Lambda Function (`deploy-lambda.yml`)
**Trigger**: 
- Push to main branch (when `lambda-function.js` changes)
- Manual (workflow_dispatch)

**Purpose**: Updates existing Lambda function with new code

**Steps**:
1. Updates Lambda function code
2. Updates environment variables
3. Ensures Function URL exists
4. Tests the function
5. Updates frontend configuration

## Setup Instructions

### 1. Configure GitHub Secrets
1. Go to your repository settings
2. Navigate to "Secrets and variables" → "Actions"
3. Add the required secrets:
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`
   - `OPENROUTER_API_KEY`

### 2. Create Lambda Function (First Time)
1. Go to Actions tab
2. Select "Create SyzyChat Lambda Function"
3. Click "Run workflow"
4. Wait for completion

### 3. Automatic Deployments
After the initial setup, the Lambda function will automatically update when you push changes to `lambda-function.js`.

## Security Features

### ✅ Secure API Key Handling
- API key stored in Lambda environment variables
- Never exposed in frontend code
- Never transmitted over the network
- AWS handles secure storage

### ✅ CORS Configuration
- Properly configured for web access
- Allows POST and OPTIONS methods
- Allows Content-Type header
- Allows all origins (configurable)

### ✅ IAM Permissions
- Minimal required permissions
- Lambda execution role only
- No excessive access rights

## Monitoring

### Function URL
The workflow will output the Lambda Function URL, which you can use to test the function directly.

### Testing
```bash
curl -X POST "YOUR_LAMBDA_URL" \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello test"}'
```

### Expected Response
```json
{
  "success": true,
  "response": "Hello! How can I assist you today?",
  "agent": "syzychat_agent",
  "timestamp": "2025-10-13T01:34:08.846Z",
  "model": "openai/gpt-3.5-turbo",
  "usage": {
    "prompt_tokens": 126,
    "completion_tokens": 36,
    "total_tokens": 162,
    "cost": 0
  }
}
```

## Troubleshooting

### Common Issues

1. **AWS Credentials Error**
   - Verify `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` are correct
   - Ensure the AWS user has Lambda permissions

2. **OpenRouter API Key Error**
   - Verify `OPENROUTER_API_KEY` is valid
   - Check the key format (should start with `sk-or-v1-`)

3. **Function URL Not Working**
   - Check if CORS is properly configured
   - Verify the function is deployed correctly
   - Check CloudWatch logs for errors

4. **Frontend Not Updating**
   - Check if the workflow updated `set-config.js`
   - Verify the new URL is correct
   - Clear browser cache

### Logs
- GitHub Actions logs: Actions tab → Workflow runs
- Lambda logs: AWS CloudWatch → Log groups → `/aws/lambda/syzychat-ai-backend`

## Cost Considerations
- Lambda function: Pay per request (very low cost)
- OpenRouter API: Pay per token usage
- AWS charges: Minimal for small usage

## Next Steps
1. Run the "Create Lambda Function" workflow
2. Test the function URL
3. Verify the frontend works with the new backend
4. Monitor usage and costs