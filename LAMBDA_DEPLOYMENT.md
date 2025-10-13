# SyzyChat Lambda Function Deployment

## Overview
This Lambda function provides AI chat functionality for SyzyChat by proxying requests to OpenRouter API.

## Files
- `lambda-function.js` - The main Lambda function code
- `lambda-deployment-package.zip` - Deployment package (placeholder)

## Deployment Steps

### 1. Create Lambda Function
1. Go to AWS Lambda Console
2. Create a new function
3. Choose "Author from scratch"
4. Name: `syzychat-ai-backend`
5. Runtime: Node.js 18.x or later
6. Architecture: x86_64

### 2. Upload Code
1. Create a zip file containing `lambda-function.js`
2. Upload the zip file to the Lambda function
3. Set the handler to `lambda-function.handler`

### 3. Configure Function URL
1. Go to Configuration → Function URL
2. Create a new function URL
3. Auth type: NONE (public access)
4. CORS: Enable
5. Copy the generated URL

### 4. Update Frontend Configuration
Update `set-config.js` with the new Lambda URL:
```javascript
backendUrl: 'https://YOUR_LAMBDA_URL_HERE',
```

## API Format

### Request
```json
{
  "message": "Hello, how are you?"
}
```

### Response
```json
{
  "success": true,
  "response": "Hello! I'm doing well, thank you for asking. How can I help you today?",
  "agent": "syzychat_agent",
  "timestamp": "2025-10-13T01:34:08.846Z",
  "model": "openai/gpt-3.5-turbo",
  "usage": {
    "prompt_tokens": 126,
    "completion_tokens": 36,
    "total_tokens": 162,
    "cost": 0
  }
}
```

## Security Notes
- ✅ **SECURE**: API key is stored in Lambda environment variables
- ✅ **SECURE**: No API keys are exposed in frontend code
- ✅ **SECURE**: No API keys are transmitted over the network
- ✅ **SECURE**: CORS is enabled for public access
- ✅ **SECURE**: The function only validates the message parameter

## Environment Variables
Set the following environment variable in your Lambda function:
- `OPENROUTER_API_KEY` - Your OpenRouter API key (e.g., `sk-or-v1-...`)

## Testing
Test the Lambda function with curl:
```bash
curl -X POST "YOUR_LAMBDA_URL" \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello test"}'
```