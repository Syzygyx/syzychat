#!/bin/bash

# Deploy Improved Lambda Function
# This script helps deploy the improved Lambda function with better error handling and CORS support

set -e

echo "================================================"
echo "SyzyChat Improved Lambda Function Deployment"
echo "================================================"
echo ""

# Check if AWS CLI is available
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI not found. Please install it first:"
    echo "   https://aws.amazon.com/cli/"
    exit 1
fi

# Check if function name is provided
if [ -z "$1" ]; then
    echo "Usage: $0 <lambda-function-name>"
    echo ""
    echo "Example:"
    echo "  $0 syzychat-ai-backend"
    echo ""
    exit 1
fi

FUNCTION_NAME=$1

echo "📦 Preparing deployment package..."
echo ""

# Create a temporary directory
TEMP_DIR=$(mktemp -d)
echo "Using temp directory: $TEMP_DIR"

# Copy the improved Lambda function
cp lambda-function-improved.js $TEMP_DIR/index.js
echo "✓ Copied lambda-function-improved.js"

# Create deployment package
cd $TEMP_DIR
zip -q function.zip index.js
echo "✓ Created deployment package"

# Deploy to AWS Lambda
echo ""
echo "🚀 Deploying to AWS Lambda..."
echo "Function name: $FUNCTION_NAME"
echo ""

aws lambda update-function-code \
    --function-name $FUNCTION_NAME \
    --zip-file fileb://function.zip

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Lambda function deployed successfully!"
    echo ""
    echo "Next steps:"
    echo "1. Verify the deployment:"
    echo "   aws lambda get-function --function-name $FUNCTION_NAME"
    echo ""
    echo "2. Test the function:"
    echo "   curl -X POST https://YOUR_LAMBDA_URL/ \\"
    echo "     -H 'Content-Type: application/json' \\"
    echo "     -d '{\"message\": \"test\"}'"
    echo ""
    echo "3. Check CloudWatch logs:"
    echo "   aws logs tail /aws/lambda/$FUNCTION_NAME --follow"
    echo ""
    echo "4. Update your config.js with the Lambda URL"
    echo ""
else
    echo ""
    echo "❌ Deployment failed. Please check the error above."
    exit 1
fi

# Cleanup
cd - > /dev/null
rm -rf $TEMP_DIR
echo "✓ Cleaned up temp directory"
echo ""
echo "================================================"
echo "Deployment Complete!"
echo "================================================"
