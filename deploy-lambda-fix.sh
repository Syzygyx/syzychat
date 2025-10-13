#!/bin/bash

# Deploy the fixed Lambda function
# This script updates the existing Lambda function with the fixed code

set -e

echo "🔧 Deploying fixed Lambda function..."
echo "===================================="

# Check if AWS CLI is configured
if ! aws sts get-caller-identity &> /dev/null; then
    echo "❌ AWS CLI not configured. Please run 'aws configure' first."
    exit 1
fi

# Get OpenRouter API key from user
echo "🔐 OpenRouter API Key Setup"
echo "Please enter your OpenRouter API key (starts with sk-or-v1-):"
read -s OPENROUTER_API_KEY

if [[ ! $OPENROUTER_API_KEY =~ ^sk-or-v1- ]]; then
    echo "❌ Invalid OpenRouter API key format. Should start with 'sk-or-v1-'"
    exit 1
fi

echo "✅ OpenRouter API key format validated"

# Create deployment package
echo "📦 Creating deployment package..."
mkdir -p lambda-package
cp lambda-function-fixed.js lambda-package/lambda-function.js

cat > lambda-package/package.json << EOF
{
  "name": "syzychat-lambda",
  "version": "1.0.0",
  "description": "SyzyChat AI backend Lambda function",
  "main": "lambda-function.js",
  "dependencies": {}
}
EOF

cd lambda-package
zip -r ../lambda-deployment.zip .
cd ..

echo "✅ Deployment package created"

# Check if Lambda function exists
FUNCTION_NAME="syzychat-ai-backend"
if aws lambda get-function --function-name $FUNCTION_NAME &> /dev/null; then
    echo "✅ Lambda function exists, updating..."
    
    # Update function code
    aws lambda update-function-code \
        --function-name $FUNCTION_NAME \
        --zip-file fileb://lambda-deployment.zip
    
    echo "✅ Lambda function code updated"
    
    # Update environment variables
    aws lambda update-function-configuration \
        --function-name $FUNCTION_NAME \
        --environment Variables="{OPENROUTER_API_KEY=$OPENROUTER_API_KEY}"
    
    echo "✅ Environment variables updated"
    
    # Get function URL
    FUNCTION_URL=$(aws lambda get-function-url-config --function-name $FUNCTION_NAME --query 'FunctionUrl' --output text 2>/dev/null || echo "")
    
    if [ -n "$FUNCTION_URL" ]; then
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
        git commit -m "Update Lambda URL from deployment fix: $FUNCTION_URL" || true
        git push origin main
        
        echo "✅ Frontend configuration updated and pushed"
    else
        echo "⚠️ No function URL found"
    fi
    
else
    echo "❌ Lambda function $FUNCTION_NAME does not exist"
    echo "Please run the full setup script first: ./setup-aws-gh.sh"
    exit 1
fi

# Clean up
rm -rf lambda-package lambda-deployment.zip

echo ""
echo "🎉 Lambda function deployment completed!"
echo "======================================="
echo "✅ Function code updated"
echo "✅ Environment variables updated"
if [ -n "$FUNCTION_URL" ]; then
    echo "✅ Function URL: $FUNCTION_URL"
    echo "✅ Frontend configuration updated"
fi
echo ""
echo "🚀 Next steps:"
echo "1. Test the chat functionality in your browser"
echo "2. Check AWS CloudWatch logs if there are any issues"
echo "3. Monitor the function performance"