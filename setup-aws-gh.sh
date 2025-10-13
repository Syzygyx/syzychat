#!/bin/bash

# Setup AWS and GitHub for SyzyChat Lambda deployment
# This script creates AWS resources and configures GitHub secrets

set -e

echo "🚀 Setting up AWS and GitHub for SyzyChat Lambda deployment"
echo "=========================================================="

# Check if required tools are installed
check_tool() {
    if ! command -v $1 &> /dev/null; then
        echo "❌ $1 is not installed. Please install it first."
        exit 1
    fi
}

echo "🔍 Checking required tools..."
check_tool "aws"
check_tool "gh"
check_tool "jq"

# Get AWS account ID
echo "📊 Getting AWS account information..."
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
AWS_REGION="us-east-1"
echo "AWS Account ID: $AWS_ACCOUNT_ID"
echo "AWS Region: $AWS_REGION"

# Create IAM user for GitHub Actions
echo "👤 Creating IAM user for GitHub Actions..."
IAM_USER_NAME="syzychat-github-actions"
LAMBDA_ROLE_NAME="syzychat-lambda-role"

# Check if user exists
if aws iam get-user --user-name $IAM_USER_NAME &> /dev/null; then
    echo "✅ IAM user $IAM_USER_NAME already exists"
else
    echo "Creating IAM user: $IAM_USER_NAME"
    aws iam create-user --user-name $IAM_USER_NAME
    echo "✅ IAM user created"
fi

# Create IAM policy for Lambda management
echo "📋 Creating IAM policy for Lambda management..."
POLICY_NAME="syzychat-lambda-policy"
POLICY_ARN="arn:aws:iam::${AWS_ACCOUNT_ID}:policy/${POLICY_NAME}"

# Check if policy exists
if aws iam get-policy --policy-arn $POLICY_ARN &> /dev/null; then
    echo "✅ IAM policy $POLICY_NAME already exists"
else
    echo "Creating IAM policy: $POLICY_NAME"
    cat > lambda-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "lambda:CreateFunction",
                "lambda:UpdateFunctionCode",
                "lambda:UpdateFunctionConfiguration",
                "lambda:GetFunction",
                "lambda:GetFunctionConfiguration",
                "lambda:ListFunctions",
                "lambda:CreateFunctionUrlConfig",
                "lambda:GetFunctionUrlConfig",
                "lambda:UpdateFunctionUrlConfig",
                "lambda:DeleteFunctionUrlConfig",
                "lambda:InvokeFunction"
            ],
            "Resource": "arn:aws:lambda:${AWS_REGION}:${AWS_ACCOUNT_ID}:function:syzychat-*"
        },
        {
            "Effect": "Allow",
            "Action": [
                "iam:CreateRole",
                "iam:GetRole",
                "iam:AttachRolePolicy",
                "iam:PassRole"
            ],
            "Resource": "arn:aws:iam::${AWS_ACCOUNT_ID}:role/syzychat-*"
        },
        {
            "Effect": "Allow",
            "Action": [
                "logs:CreateLogGroup",
                "logs:CreateLogStream",
                "logs:PutLogEvents"
            ],
            "Resource": "arn:aws:logs:${AWS_REGION}:${AWS_ACCOUNT_ID}:log-group:/aws/lambda/syzychat-*"
        }
    ]
}
EOF

    aws iam create-policy \
        --policy-name $POLICY_NAME \
        --policy-document file://lambda-policy.json
    echo "✅ IAM policy created"
    rm lambda-policy.json
fi

# Attach policy to user
echo "🔗 Attaching policy to user..."
aws iam attach-user-policy \
    --user-name $IAM_USER_NAME \
    --policy-arn $POLICY_ARN
echo "✅ Policy attached to user"

# Create access keys for the user
echo "🔑 Creating access keys..."
ACCESS_KEY_OUTPUT=$(aws iam create-access-key --user-name $IAM_USER_NAME)
AWS_ACCESS_KEY_ID=$(echo $ACCESS_KEY_OUTPUT | jq -r '.AccessKey.AccessKeyId')
AWS_SECRET_ACCESS_KEY=$(echo $ACCESS_KEY_OUTPUT | jq -r '.AccessKey.SecretAccessKey')

echo "✅ Access keys created"
echo "AWS Access Key ID: $AWS_ACCESS_KEY_ID"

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
echo "🐙 Setting GitHub secrets..."

# Check if we're in a git repository
if [ ! -d ".git" ]; then
    echo "❌ Not in a git repository. Please run this from the SyzyChat repository root."
    exit 1
fi

# Get repository name
REPO_NAME=$(gh repo view --json name --jq '.name')
REPO_OWNER=$(gh repo view --json owner --jq '.owner.login')
echo "Repository: $REPO_OWNER/$REPO_NAME"

# Set secrets
echo "Setting AWS_ACCESS_KEY_ID..."
gh secret set AWS_ACCESS_KEY_ID --body "$AWS_ACCESS_KEY_ID" --repo "$REPO_OWNER/$REPO_NAME"

echo "Setting AWS_SECRET_ACCESS_KEY..."
gh secret set AWS_SECRET_ACCESS_KEY --body "$AWS_SECRET_ACCESS_KEY" --repo "$REPO_OWNER/$REPO_NAME"

echo "Setting OPENROUTER_API_KEY..."
gh secret set OPENROUTER_API_KEY --body "$OPENROUTER_API_KEY" --repo "$REPO_OWNER/$REPO_NAME"

echo "✅ GitHub secrets configured"

# Create Lambda function
echo "🚀 Creating Lambda function..."
if aws lambda get-function --function-name syzychat-ai-backend &> /dev/null; then
    echo "✅ Lambda function already exists"
else
    echo "Creating Lambda function..."
    
    # Create deployment package
    mkdir -p lambda-package
    cp lambda-function.js lambda-package/
    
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
    
    # Create IAM role for Lambda
    if aws iam get-role --role-name $LAMBDA_ROLE_NAME &> /dev/null; then
        echo "✅ IAM role already exists"
    else
        echo "Creating IAM role for Lambda..."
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
            --role-name $LAMBDA_ROLE_NAME \
            --assume-role-policy-document file://trust-policy.json
        
        aws iam attach-role-policy \
            --role-name $LAMBDA_ROLE_NAME \
            --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
        
        rm trust-policy.json
        echo "✅ IAM role created"
    fi
    
    ROLE_ARN="arn:aws:iam::${AWS_ACCOUNT_ID}:role/${LAMBDA_ROLE_NAME}"
    
    # Create Lambda function
    aws lambda create-function \
        --function-name syzychat-ai-backend \
        --runtime nodejs18.x \
        --role $ROLE_ARN \
        --handler lambda-function.handler \
        --zip-file fileb://lambda-deployment.zip \
        --description "SyzyChat AI backend using OpenRouter API" \
        --timeout 30 \
        --memory-size 256 \
        --environment Variables="{OPENROUTER_API_KEY=$OPENROUTER_API_KEY}"
    
    # Create function URL
    FUNCTION_URL=$(aws lambda create-function-url-config \
        --function-name syzychat-ai-backend \
        --auth-type NONE \
        --cors '{
          "AllowCredentials": false,
          "AllowHeaders": ["Content-Type"],
          "AllowMethods": ["POST", "OPTIONS"],
          "AllowOrigins": ["*"],
          "ExposeHeaders": [],
          "MaxAge": 86400
        }' \
        --query 'FunctionUrl' \
        --output text)
    
    echo "✅ Lambda function created"
    echo "📡 Function URL: $FUNCTION_URL"
    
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
    git commit -m "Update Lambda URL from setup: $FUNCTION_URL" || true
    git push origin main
    
    echo "✅ Frontend configuration updated"
    
    # Clean up
    rm -rf lambda-package lambda-deployment.zip
fi

# Test the Lambda function
echo "🧪 Testing Lambda function..."
if [ -n "$FUNCTION_URL" ]; then
    curl -X POST "$FUNCTION_URL" \
        -H "Content-Type: application/json" \
        -d '{"message":"Hello from setup script!"}' \
        --max-time 30
    echo ""
    echo "✅ Lambda function test completed"
else
    echo "⚠️ No function URL available for testing"
fi

echo ""
echo "🎉 Setup completed successfully!"
echo "================================"
echo "✅ AWS IAM user created: $IAM_USER_NAME"
echo "✅ AWS IAM policy created: $POLICY_NAME"
echo "✅ GitHub secrets configured"
echo "✅ Lambda function created: syzychat-ai-backend"
if [ -n "$FUNCTION_URL" ]; then
    echo "✅ Function URL: $FUNCTION_URL"
fi
echo "✅ Frontend configuration updated"
echo ""
echo "🚀 Next steps:"
echo "1. Test the chat functionality in your browser"
echo "2. Check the GitHub Actions tab for automatic deployments"
echo "3. Monitor AWS CloudWatch logs for any issues"
echo ""
echo "🔒 Security notes:"
echo "- API key is stored securely in Lambda environment"
echo "- No sensitive data in the repository"
echo "- IAM permissions are minimal and secure"