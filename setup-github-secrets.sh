#!/bin/bash

# Setup GitHub secrets for SyzyChat Lambda deployment
# This script only configures GitHub secrets, assumes AWS is already set up

set -e

echo "🐙 Setting up GitHub secrets for SyzyChat Lambda deployment"
echo "=========================================================="

# Check if required tools are installed
check_tool() {
    if ! command -v $1 &> /dev/null; then
        echo "❌ $1 is not installed. Please install it first."
        exit 1
    fi
}

echo "🔍 Checking required tools..."
check_tool "gh"

# Get repository information
echo "📊 Getting repository information..."
REPO_NAME=$(gh repo view --json name --jq '.name')
REPO_OWNER=$(gh repo view --json owner --jq '.owner.login')
echo "Repository: $REPO_OWNER/$REPO_NAME"

# Get AWS credentials from user
echo "🔑 AWS Credentials Setup"
echo "Please enter your AWS Access Key ID:"
read AWS_ACCESS_KEY_ID

echo "Please enter your AWS Secret Access Key:"
read -s AWS_SECRET_ACCESS_KEY

# Validate AWS credentials format
if [[ ! $AWS_ACCESS_KEY_ID =~ ^AKIA[0-9A-Z]{16}$ ]]; then
    echo "❌ Invalid AWS Access Key ID format. Should start with 'AKIA' and be 20 characters long."
    exit 1
fi

if [[ ${#AWS_SECRET_ACCESS_KEY} -ne 40 ]]; then
    echo "❌ Invalid AWS Secret Access Key format. Should be 40 characters long."
    exit 1
fi

echo "✅ AWS credentials format validated"

# Get OpenRouter API key from user
echo "🔐 OpenRouter API Key Setup"
echo "Please enter your OpenRouter API key (starts with sk-or-v1-):"
read -s OPENROUTER_API_KEY

if [[ ! $OPENROUTER_API_KEY =~ ^sk-or-v1- ]]; then
    echo "❌ Invalid OpenRouter API key format. Should start with 'sk-or-v1-'"
    exit 1
fi

echo "✅ OpenRouter API key format validated"

# Set GitHub secrets
echo "🔐 Setting GitHub secrets..."

echo "Setting AWS_ACCESS_KEY_ID..."
gh secret set AWS_ACCESS_KEY_ID --body "$AWS_ACCESS_KEY_ID" --repo "$REPO_OWNER/$REPO_NAME"

echo "Setting AWS_SECRET_ACCESS_KEY..."
gh secret set AWS_SECRET_ACCESS_KEY --body "$AWS_SECRET_ACCESS_KEY" --repo "$REPO_OWNER/$REPO_NAME"

echo "Setting OPENROUTER_API_KEY..."
gh secret set OPENROUTER_API_KEY --body "$OPENROUTER_API_KEY" --repo "$REPO_OWNER/$REPO_NAME"

echo "✅ GitHub secrets configured"

# List current secrets
echo "📋 Current GitHub secrets:"
gh secret list --repo "$REPO_OWNER/$REPO_NAME"

echo ""
echo "🎉 GitHub secrets setup completed!"
echo "================================="
echo "✅ AWS_ACCESS_KEY_ID configured"
echo "✅ AWS_SECRET_ACCESS_KEY configured"
echo "✅ OPENROUTER_API_KEY configured"
echo ""
echo "🚀 Next steps:"
echo "1. Go to Actions tab in GitHub"
echo "2. Select 'Create SyzyChat Lambda Function'"
echo "3. Click 'Run workflow'"
echo "4. Wait for the Lambda function to be created"
echo "5. Test the chat functionality"
echo ""
echo "📚 Documentation:"
echo "- See GITHUB_ACTIONS_SETUP.md for detailed instructions"
echo "- Check AWS CloudWatch logs if there are any issues"