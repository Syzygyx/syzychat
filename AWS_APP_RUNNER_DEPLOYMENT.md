# Deploy SyzyChat Backend to AWS App Runner

This guide shows how to deploy the secure backend proxy to AWS App Runner.

## Prerequisites

- AWS Account
- AWS CLI configured
- Docker installed locally (optional)

## Step 1: Prepare the Backend

The backend proxy is already configured in `backend-proxy-example.js`. It includes:
- Rate limiting
- CORS protection
- Security headers
- Environment variable support

## Step 2: Deploy to AWS App Runner

### Option A: Using AWS Console

1. **Go to AWS App Runner Console**
   - Navigate to AWS App Runner in your AWS Console
   - Click "Create service"

2. **Configure Source**
   - Choose "Container registry" or "Source code repository"
   - If using GitHub: Connect your repository
   - If using ECR: Push the Docker image first

3. **Configure Service**
   - Service name: `syzychat-backend`
   - Port: `3000`
   - Environment variables:
     - `OPENROUTER_API_KEY`: Your OpenRouter API key
     - `NODE_ENV`: `production`
     - `ALLOWED_ORIGINS`: `https://syzygyx.github.io`

4. **Deploy**
   - Click "Create & deploy"
   - Wait for deployment to complete

### Option B: Using AWS CLI

```bash
# Create apprunner.yaml (already created)
# Deploy using AWS CLI
aws apprunner create-service \
  --service-name syzychat-backend \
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
            "PORT": "3000"
          }
        }
      }
    }
  }'
```

## Step 3: Update Frontend

Once deployed, update the frontend to use your secure backend:

```javascript
// In chat.html, replace the OpenRouter call with:
const response = await fetch('https://your-app-runner-url.amazonaws.com/api/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    message: message,
    model: 'openai/gpt-3.5-turbo',
    maxTokens: 1000
  })
});
```

## Step 4: Environment Variables

Set these in AWS App Runner:

- `OPENROUTER_API_KEY`: Your OpenRouter API key
- `NODE_ENV`: `production`
- `ALLOWED_ORIGINS`: `https://syzygyx.github.io,https://localhost:3000`
- `PORT`: `3000`

## Step 5: Security Features

The deployed backend includes:

- ✅ **Rate limiting**: 100 requests per 15 minutes per IP
- ✅ **CORS protection**: Only allows requests from your domain
- ✅ **Security headers**: Helmet.js protection
- ✅ **Input validation**: Validates all requests
- ✅ **Error handling**: Secure error responses
- ✅ **API key protection**: Key never exposed to client

## Step 6: Monitoring

Monitor your App Runner service:

- **CloudWatch Logs**: View application logs
- **CloudWatch Metrics**: Monitor performance
- **AWS X-Ray**: Trace requests (optional)

## Cost

AWS App Runner pricing:
- **Free tier**: 2,000 vCPU minutes and 40,000 GB-memory minutes per month
- **After free tier**: ~$0.007 per vCPU minute, ~$0.0007 per GB-memory minute

For a small chat app, this should be well within the free tier.

## Troubleshooting

1. **Service won't start**: Check CloudWatch logs
2. **CORS errors**: Verify ALLOWED_ORIGINS environment variable
3. **API errors**: Check OPENROUTER_API_KEY is set correctly
4. **Rate limiting**: Adjust limits in the code if needed

## Next Steps

1. Deploy the backend to App Runner
2. Update the frontend to use the secure API
3. Remove API key from client-side code
4. Monitor usage and costs