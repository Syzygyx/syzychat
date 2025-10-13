#!/bin/bash

echo "🚀 Deploying SyzyChat to AWS Lambda..."

# Check if serverless is installed
if ! command -v serverless &> /dev/null; then
    echo "❌ Serverless Framework not found. Installing..."
    npm install -g serverless
fi

# Check if API key is set
if [ -z "$OPENROUTER_API_KEY" ]; then
    echo "❌ OPENROUTER_API_KEY not set. Please set it first:"
    echo "   export OPENROUTER_API_KEY='your-api-key-here'"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
cp package-lambda.json package.json
npm install

# Deploy to Lambda
echo "🚀 Deploying to AWS Lambda..."
serverless deploy --stage prod

# Get the API URL
echo "✅ Deployment complete!"
echo "🌐 Your Lambda API URL:"
serverless info --stage prod | grep "endpoint:"

echo ""
echo "📝 Next steps:"
echo "1. Copy the API URL above"
echo "2. Update frontend: node update-frontend-for-backend.js YOUR_LAMBDA_URL"
echo "3. Test your chat!"