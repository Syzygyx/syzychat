#!/bin/bash

# Quick deploy to AWS App Runner
# Usage: OPENROUTER_API_KEY='your-key' ./quick-deploy.sh

set -e

if [ -z "$OPENROUTER_API_KEY" ]; then
    echo "❌ Please set OPENROUTER_API_KEY environment variable"
    echo "Usage: OPENROUTER_API_KEY='your-key' ./quick-deploy.sh"
    exit 1
fi

echo "🚀 Quick deploying to AWS App Runner..."

# Get AWS region
REGION=$(aws configure get region || echo "us-east-1")
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)

# Create service with minimal configuration
SERVICE_NAME="syzychat-$(date +%s)"

echo "📋 Creating service: $SERVICE_NAME"

aws apprunner create-service \
  --service-name "$SERVICE_NAME" \
  --source-configuration '{
    "CodeRepository": {
      "RepositoryUrl": "https://github.com/Syzygyx/syzychat",
      "SourceCodeVersion": {
        "Type": "BRANCH", 
        "Value": "main"
      },
      "CodeConfiguration": {
        "ConfigurationSource": "REPOSITORY",
        "CodeConfigurationValues": {
          "Runtime": "NODEJS_18",
          "BuildCommand": "npm install",
          "StartCommand": "node backend-proxy-example.js",
          "RuntimeEnvironmentVariables": {
            "NODE_ENV": "production",
            "OPENROUTER_API_KEY": "'"$OPENROUTER_API_KEY"'",
            "ALLOWED_ORIGINS": "https://syzygyx.github.io"
          }
        }
      }
    }
  }' \
  --output json > deployment.json

SERVICE_ARN=$(cat deployment.json | jq -r '.Service.ServiceArn')
echo "✅ Service created: $SERVICE_ARN"

echo "⏳ Waiting for deployment (this takes 5-10 minutes)..."
echo "🔍 Check status with: aws apprunner describe-service --service-arn $SERVICE_ARN"

# Try to get the URL after a short wait
sleep 60
SERVICE_URL=$(aws apprunner describe-service --service-arn "$SERVICE_ARN" --query 'Service.ServiceUrl' --output text 2>/dev/null || echo "Still deploying...")

if [ "$SERVICE_URL" != "Still deploying..." ]; then
    echo "🎉 Deployment complete!"
    echo "🌐 Backend URL: $SERVICE_URL"
    echo "🔍 Health check: $SERVICE_URL/health"
    echo ""
    echo "📋 Update frontend with:"
    echo "node update-frontend-for-backend.js $SERVICE_URL"
else
    echo "⏳ Still deploying... Check back in a few minutes with:"
    echo "aws apprunner describe-service --service-arn $SERVICE_ARN"
fi

rm deployment.json