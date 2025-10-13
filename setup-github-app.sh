#!/bin/bash

echo "🔧 Setting up GitHub App for AWS App Runner"
echo "============================================="
echo ""

# Check if GitHub CLI is installed
if ! command -v gh &> /dev/null; then
    echo "❌ GitHub CLI is not installed. Please install it first:"
    echo "   brew install gh"
    exit 1
fi

# Check if user is logged in
if ! gh auth status &> /dev/null; then
    echo "❌ Not logged in to GitHub. Please log in first:"
    echo "   gh auth login"
    exit 1
fi

echo "✅ GitHub CLI is ready"
echo ""

echo "📋 GitHub App Setup Instructions:"
echo "1. Go to: https://github.com/settings/apps/new"
echo "2. Fill in the following details:"
echo ""
echo "   GitHub App name: SyzyChat App Runner"
echo "   Homepage URL: https://syzygyx.github.io/syzychat"
echo "   User authorization callback URL: https://console.aws.amazon.com/apprunner/"
echo "   Webhook URL: (leave blank)"
echo "   Webhook secret: (leave blank)"
echo ""
echo "3. Under 'Repository permissions':"
echo "   - Contents: Read"
echo "   - Metadata: Read"
echo "   - Pull requests: Read"
echo ""
echo "4. Under 'Account permissions':"
echo "   - (leave all as 'No access')"
echo ""
echo "5. Under 'Subscribe to events':"
echo "   - (leave all unchecked)"
echo ""
echo "6. Click 'Create GitHub App'"
echo ""
echo "7. After creating, you'll get:"
echo "   - App ID (note this down)"
echo "   - Client ID (note this down)"
echo "   - Client secret (note this down)"
echo "   - Private key (download and note the path)"
echo ""

read -p "Press Enter when you have created the GitHub App and have the credentials..."

echo ""
echo "🔑 Now let's add the GitHub App credentials to GitHub Secrets:"
echo ""

# Get App ID
read -p "Enter the GitHub App ID: " APP_ID
if [ -z "$APP_ID" ]; then
    echo "❌ App ID is required"
    exit 1
fi

# Get Client ID
read -p "Enter the GitHub App Client ID: " CLIENT_ID
if [ -z "$CLIENT_ID" ]; then
    echo "❌ Client ID is required"
    exit 1
fi

# Get Client Secret
read -p "Enter the GitHub App Client Secret: " CLIENT_SECRET
if [ -z "$CLIENT_SECRET" ]; then
    echo "❌ Client Secret is required"
    exit 1
fi

# Get Private Key path
read -p "Enter the path to the private key file: " PRIVATE_KEY_PATH
if [ ! -f "$PRIVATE_KEY_PATH" ]; then
    echo "❌ Private key file not found: $PRIVATE_KEY_PATH"
    exit 1
fi

echo ""
echo "📝 Adding credentials to GitHub Secrets..."

# Add secrets to GitHub
gh secret set GITHUB_APP_ID --body "$APP_ID"
gh secret set GITHUB_APP_CLIENT_ID --body "$CLIENT_ID"
gh secret set GITHUB_APP_CLIENT_SECRET --body "$CLIENT_SECRET"

# Read and add private key
PRIVATE_KEY=$(cat "$PRIVATE_KEY_PATH")
gh secret set GITHUB_APP_PRIVATE_KEY --body "$PRIVATE_KEY"

echo "✅ GitHub App credentials added to secrets"
echo ""

echo "🚀 Now you can deploy using:"
echo "   ./quick-deploy.sh"
echo ""
echo "Or trigger the GitHub Actions workflow:"
echo "   gh workflow run deploy-aws.yml"
echo ""

echo "🎉 Setup complete! Your GitHub App is ready for AWS App Runner."