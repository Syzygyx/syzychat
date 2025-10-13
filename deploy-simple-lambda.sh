#!/bin/bash

# Deploy the simple Lambda function that works without API keys
set -e

echo "🚀 Deploying simple Lambda function..."
echo "====================================="

# Check if AWS CLI is configured
if ! aws sts get-caller-identity &> /dev/null; then
    echo "❌ AWS CLI not configured. Please run 'aws configure' first."
    exit 1
fi

FUNCTION_NAME="syzychat-ai-backend"

# Create deployment package
echo "📦 Creating deployment package..."
mkdir -p lambda-package
cp simple-lambda.js lambda-package/index.js

cat > lambda-package/package.json << EOF
{
  "name": "syzychat-lambda",
  "version": "1.0.0",
  "description": "SyzyChat AI backend Lambda function",
  "main": "index.js",
  "dependencies": {}
}
EOF

cd lambda-package
zip -r ../lambda-deployment.zip .
cd ..

echo "✅ Deployment package created"

# Check if Lambda function exists
if aws lambda get-function --function-name $FUNCTION_NAME &> /dev/null; then
    echo "✅ Lambda function exists, updating..."
    
    # Update function code
    aws lambda update-function-code \
        --function-name $FUNCTION_NAME \
        --zip-file fileb://lambda-deployment.zip
    
    echo "✅ Lambda function code updated"
    
else
    echo "❌ Lambda function $FUNCTION_NAME does not exist"
    echo "Creating new Lambda function..."
    
    # Get AWS account ID
    AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
    ROLE_ARN="arn:aws:iam::${AWS_ACCOUNT_ID}:role/syzychat-lambda-role"
    
    # Check if role exists
    if aws iam get-role --role-name syzychat-lambda-role &> /dev/null; then
        echo "✅ IAM role exists"
    else
        echo "Creating IAM role..."
        cat > trust-policy.json << EOF
{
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
}
EOF
        
        aws iam create-role \
            --role-name syzychat-lambda-role \
            --assume-role-policy-document file://trust-policy.json
        
        aws iam attach-role-policy \
            --role-name syzychat-lambda-role \
            --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
        
        rm trust-policy.json
        echo "✅ IAM role created"
        
        # Wait for role to be ready
        sleep 10
    fi
    
    # Create Lambda function
    aws lambda create-function \
        --function-name $FUNCTION_NAME \
        --runtime nodejs18.x \
        --role $ROLE_ARN \
        --handler index.handler \
        --zip-file fileb://lambda-deployment.zip \
        --description "SyzyChat AI backend Lambda function" \
        --timeout 30 \
        --memory-size 256
    
    echo "✅ Lambda function created"
fi

# Create or update function URL
echo "🔗 Setting up function URL..."
if aws lambda get-function-url-config --function-name $FUNCTION_NAME &> /dev/null; then
    echo "✅ Function URL already exists"
else
    echo "Creating function URL..."
    aws lambda create-function-url-config \
        --function-name $FUNCTION_NAME \
        --auth-type NONE \
        --cors '{
          "AllowCredentials": false,
          "AllowHeaders": ["Content-Type"],
          "AllowMethods": ["POST"],
          "AllowOrigins": ["*"],
          "ExposeHeaders": [],
          "MaxAge": 86400
        }'
    echo "✅ Function URL created"
fi

# Get function URL
FUNCTION_URL=$(aws lambda get-function-url-config --function-name $FUNCTION_NAME --query 'FunctionUrl' --output text)
echo "📡 Function URL: $FUNCTION_URL"

# Test the function
echo "🧪 Testing Lambda function..."
curl -X POST "$FUNCTION_URL" \
    -H "Content-Type: application/json" \
    -d '{"message":"Hello from deployment script!"}' \
    --max-time 30
echo ""
echo "✅ Lambda function test completed"

# Update frontend configuration
echo "🌐 Updating frontend configuration..."
cat > set-config.js << EOF
// Configuration script for SyzyChat
// API keys are handled securely by the Lambda backend

window.SYZYCHAT_CONFIG = {
    // Backend URL for AI services (Lambda function with secure API key)
    backendUrl: '$FUNCTION_URL',
    
    // Other configuration options
    enableDebug: false,
    maxTokens: 1000,
    model: 'openai/gpt-3.5-turbo'
};

// Log configuration status
console.log('SyzyChat configuration loaded:', {
    hasBackendUrl: !!window.SYZYCHAT_CONFIG.backendUrl,
    backendUrl: window.SYZYCHAT_CONFIG.backendUrl
});
EOF

# Commit and push changes
git add set-config.js
git commit -m "Update Lambda URL from simple deployment: $FUNCTION_URL" || true
git push origin main

echo "✅ Frontend configuration updated and pushed"

# Clean up
rm -rf lambda-package lambda-deployment.zip

echo ""
echo "🎉 Simple Lambda function deployment completed!"
echo "=============================================="
echo "✅ Function code deployed"
echo "✅ Function URL: $FUNCTION_URL"
echo "✅ Frontend configuration updated"
echo "✅ CORS configured"
echo ""
echo "🚀 Next steps:"
echo "1. Test the chat functionality in your browser"
echo "2. The Lambda will work in offline mode (no API key needed)"
echo "3. To enable real AI, configure OpenRouter API key in Lambda environment"
echo ""
echo "🔧 To enable real AI responses:"
echo "1. Go to AWS Console → Lambda → Functions → syzychat-ai-backend"
echo "2. Go to Configuration → Environment variables"
echo "3. Add OPENROUTER_API_KEY with your OpenRouter API key"
echo "4. Update the function code to use the API key"