#!/bin/bash

echo "🚀 Deploying SyzyChat to AWS Lambda using AWS CLI..."

# Check if API key is set
if [ -z "$OPENROUTER_API_KEY" ]; then
    echo "❌ OPENROUTER_API_KEY not set. Please set it first:"
    echo "   export OPENROUTER_API_KEY='your-api-key-here'"
    exit 1
fi

# Create deployment package
echo "📦 Creating deployment package..."
mkdir -p lambda-package
cp lambda-handler.js lambda-package/
cp package-lambda.json lambda-package/package.json

cd lambda-package
npm install --production
zip -r ../syzychat-lambda.zip .
cd ..

# Create IAM role for Lambda
echo "🔐 Creating IAM role..."
ROLE_ARN=$(aws iam create-role \
    --role-name syzychat-lambda-role \
    --assume-role-policy-document '{
        "Version": "2012-10-17",
        "Statement": [
            {
                "Effect": "Allow",
                "Principal": {
                    "Service": "lambda.amazonaws.com"
                },
                "Action": "sts:AssumeRole"
            }
        ]
    }' \
    --query 'Role.Arn' \
    --output text 2>/dev/null || aws iam get-role --role-name syzychat-lambda-role --query 'Role.Arn' --output text)

# Attach basic execution policy
aws iam attach-role-policy \
    --role-name syzychat-lambda-role \
    --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole

# Wait for role to be ready
echo "⏳ Waiting for IAM role to be ready..."
sleep 10

# Create Lambda function
echo "🚀 Creating Lambda function..."
FUNCTION_NAME="syzychat-backend-$(date +%s)"

aws lambda create-function \
    --function-name "$FUNCTION_NAME" \
    --runtime nodejs18.x \
    --role "$ROLE_ARN" \
    --handler lambda-handler.handler \
    --zip-file fileb://syzychat-lambda.zip \
    --environment Variables="{
        OPENROUTER_API_KEY=$OPENROUTER_API_KEY,
        ALLOWED_ORIGINS=https://syzygyx.github.io,https://localhost:3000
    }" \
    --timeout 30 \
    --memory-size 256

# Create API Gateway
echo "🌐 Creating API Gateway..."
API_ID=$(aws apigatewayv2 create-api \
    --name syzychat-api \
    --protocol-type HTTP \
    --cors-configuration '{
        "AllowOrigins": ["https://syzygyx.github.io"],
        "AllowHeaders": ["Content-Type", "X-Amz-Date", "Authorization", "X-Api-Key"],
        "AllowMethods": ["GET", "POST", "OPTIONS"],
        "AllowCredentials": true
    }' \
    --query 'ApiId' \
    --output text)

# Create Lambda integration
INTEGRATION_ID=$(aws apigatewayv2 create-integration \
    --api-id "$API_ID" \
    --integration-type AWS_PROXY \
    --integration-uri "arn:aws:lambda:us-east-1:$(aws sts get-caller-identity --query Account --output text):function:$FUNCTION_NAME" \
    --query 'IntegrationId' \
    --output text)

# Create routes
aws apigatewayv2 create-route \
    --api-id "$API_ID" \
    --route-key "ANY /{proxy+}" \
    --target "integrations/$INTEGRATION_ID"

aws apigatewayv2 create-route \
    --api-id "$API_ID" \
    --route-key "ANY /" \
    --target "integrations/$INTEGRATION_ID"

# Deploy API
aws apigatewayv2 create-deployment \
    --api-id "$API_ID" \
    --stage-name prod

# Get API URL
API_URL="https://$API_ID.execute-api.us-east-1.amazonaws.com/prod"

echo ""
echo "✅ Lambda deployment complete!"
echo "🌐 Your Lambda API URL: $API_URL"
echo ""
echo "📝 Next steps:"
echo "1. Update frontend: node update-frontend-for-backend.js $API_URL"
echo "2. Test your chat!"
echo ""
echo "🔧 To test the health endpoint:"
echo "curl $API_URL/health"

# Clean up
rm -rf lambda-package syzychat-lambda.zip