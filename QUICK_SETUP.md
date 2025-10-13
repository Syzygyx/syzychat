# Quick Setup Guide for SyzyChat Lambda

## 🚀 Two Setup Options

### Option 1: Full Automated Setup (Recommended)
Run the complete setup script that handles everything:

```bash
./setup-aws-gh.sh
```

**What it does:**
- Creates AWS IAM user and policies
- Creates Lambda function with proper permissions
- Sets up GitHub secrets
- Updates frontend configuration
- Tests the deployment

**Requirements:**
- AWS CLI configured with admin permissions
- GitHub CLI authenticated
- OpenRouter API key

### Option 2: GitHub Secrets Only
If you prefer to handle AWS setup manually:

```bash
./setup-github-secrets.sh
```

**What it does:**
- Sets up GitHub secrets only
- You handle AWS Lambda creation manually

## 📋 Prerequisites

### Required Tools
```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Install GitHub CLI
curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
sudo apt update
sudo apt install gh

# Install jq (for JSON processing)
sudo apt install jq
```

### Required Accounts
1. **AWS Account** - For Lambda function hosting
2. **OpenRouter Account** - For AI API access
3. **GitHub Account** - For repository and secrets

## 🔑 Getting Your Keys

### AWS Credentials
1. Go to AWS Console → IAM → Users
2. Create a new user or use existing
3. Attach policies: `AWSLambdaFullAccess`, `IAMFullAccess`
4. Create access keys
5. Note down: Access Key ID and Secret Access Key

### OpenRouter API Key
1. Go to https://openrouter.ai/
2. Sign up/Login
3. Go to API Keys section
4. Create new API key
5. Copy the key (starts with `sk-or-v1-`)

## 🚀 Running the Setup

### Full Setup (Option 1)
```bash
# Make sure you're in the SyzyChat repository
cd /path/to/syzychat

# Run the full setup
./setup-aws-gh.sh
```

The script will:
1. Ask for your AWS credentials
2. Ask for your OpenRouter API key
3. Create all AWS resources
4. Configure GitHub secrets
5. Deploy the Lambda function
6. Update the frontend

### GitHub Secrets Only (Option 2)
```bash
# Run the GitHub secrets setup
./setup-github-secrets.sh
```

Then manually:
1. Go to AWS Console
2. Create Lambda function named `syzychat-ai-backend`
3. Upload `lambda-function.js`
4. Set environment variable `OPENROUTER_API_KEY`
5. Create Function URL with CORS enabled

## ✅ Verification

### Check GitHub Secrets
```bash
gh secret list
```

Should show:
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `OPENROUTER_API_KEY`

### Test Lambda Function
```bash
# Get the function URL from AWS Console or GitHub Actions
curl -X POST "YOUR_LAMBDA_URL" \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello test"}'
```

Expected response:
```json
{
  "success": true,
  "response": "Hello! How can I assist you today?",
  "agent": "syzychat_agent",
  "timestamp": "2025-10-13T01:34:08.846Z",
  "model": "openai/gpt-3.5-turbo"
}
```

### Test Frontend
1. Open `https://syzygyx.github.io/syzychat/chat.html`
2. Type a message
3. Press Enter or click Send
4. Should get AI response

## 🔧 Troubleshooting

### Common Issues

**AWS CLI not configured:**
```bash
aws configure
# Enter your AWS credentials
```

**GitHub CLI not authenticated:**
```bash
gh auth login
# Follow the prompts
```

**Lambda function not working:**
- Check AWS CloudWatch logs
- Verify environment variable is set
- Check function URL configuration

**Frontend not getting responses:**
- Check browser console for errors
- Verify Lambda URL in `set-config.js`
- Test Lambda function directly

### Getting Help

1. **Check logs:**
   - GitHub Actions: Actions tab → Workflow runs
   - AWS Lambda: CloudWatch → Log groups

2. **Verify configuration:**
   - AWS Console → Lambda → Functions
   - GitHub → Settings → Secrets and variables

3. **Test components:**
   - Lambda function directly
   - Frontend configuration
   - Network requests in browser

## 🎯 Next Steps

After successful setup:

1. **Test the chat** - Send messages and verify AI responses
2. **Monitor usage** - Check AWS costs and Lambda metrics
3. **Customize** - Modify `lambda-function.js` for different behavior
4. **Deploy updates** - Push changes to automatically update Lambda

## 📚 Additional Resources

- [AWS Lambda Documentation](https://docs.aws.amazon.com/lambda/)
- [OpenRouter API Documentation](https://openrouter.ai/docs)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [SyzyChat Repository](https://github.com/Syzygyx/syzychat)