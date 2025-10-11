#!/bin/bash

# Deploy SyzyChat Backend to AWS App Runner
# Usage: ./deploy-to-aws.sh

set -e

echo "🚀 Deploying SyzyChat Backend to AWS App Runner..."

# Check if AWS CLI is configured
if ! aws sts get-caller-identity > /dev/null 2>&1; then
    echo "❌ AWS CLI not configured. Please run 'aws configure' first."
    exit 1
fi

# Get current AWS account and region
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
REGION=$(aws configure get region)
echo "📋 AWS Account: $ACCOUNT_ID"
echo "📋 AWS Region: $REGION"

# Check if OPENROUTER_API_KEY is set
if [ -z "$OPENROUTER_API_KEY" ]; then
    echo "❌ OPENROUTER_API_KEY environment variable not set."
    echo "Please set it with: export OPENROUTER_API_KEY='your-api-key'"
    exit 1
fi

echo "✅ API key found (length: ${#OPENROUTER_API_KEY})"

# Create the App Runner service
echo "🔧 Creating App Runner service..."

SERVICE_NAME="syzychat-backend-$(date +%s)"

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
            "PORT": "3000",
            "OPENROUTER_API_KEY": "'"$OPENROUTER_API_KEY"'",
            "ALLOWED_ORIGINS": "https://syzygyx.github.io,https://localhost:3000"
          }
        }
      }
    }
  }' \
  --instance-configuration '{
    "Cpu": "0.25 vCPU",
    "Memory": "0.5 GB"
  }' \
  --auto-scaling-configuration-arn "arn:aws:apprunner:'$REGION':'$ACCOUNT_ID':autoscalingconfiguration/DefaultConfiguration/1/00000000000000000000000000000001" \
  --output table

echo ""
echo "⏳ Service creation initiated. This may take 5-10 minutes..."
echo "📋 Service Name: $SERVICE_NAME"

# Wait for service to be created and get the URL
echo "🔍 Waiting for service to be ready..."

while true; do
    STATUS=$(aws apprunner describe-service --service-arn "arn:aws:apprunner:$REGION:$ACCOUNT_ID:service/$SERVICE_NAME" --query 'Service.Status' --output text 2>/dev/null || echo "CREATING")
    
    case $STATUS in
        "RUNNING")
            echo "✅ Service is running!"
            break
            ;;
        "CREATE_FAILED")
            echo "❌ Service creation failed!"
            aws apprunner describe-service --service-arn "arn:aws:apprunner:$REGION:$ACCOUNT_ID:service/$SERVICE_NAME" --query 'Service.Status' --output text
            exit 1
            ;;
        "CREATING"|"OPERATION_IN_PROGRESS")
            echo "⏳ Status: $STATUS - waiting..."
            sleep 30
            ;;
        *)
            echo "⏳ Status: $STATUS - waiting..."
            sleep 30
            ;;
    esac
done

# Get the service URL
SERVICE_URL=$(aws apprunner describe-service --service-arn "arn:aws:apprunner:$REGION:$ACCOUNT_ID:service/$SERVICE_NAME" --query 'Service.ServiceUrl' --output text)

echo ""
echo "🎉 Deployment successful!"
echo "🌐 Service URL: $SERVICE_URL"
echo "🔍 Health Check: $SERVICE_URL/health"
echo ""
echo "📋 Next steps:"
echo "1. Test the backend: curl $SERVICE_URL/health"
echo "2. Update frontend: node update-frontend-for-backend.js $SERVICE_URL"
echo "3. Commit and push the updated frontend"
echo ""
echo "🔒 Your API key is now secure on the backend!"