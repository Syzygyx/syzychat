# Deploy SyzyChat Backend to AWS App Runner via GitHub

This guide shows how to deploy directly from your GitHub repository to AWS App Runner.

## Prerequisites

- AWS Account
- GitHub repository (already set up)
- OpenRouter API key

## Step 1: Deploy via AWS Console

### 1. Go to AWS App Runner Console
- Navigate to [AWS App Runner](https://console.aws.amazon.com/apprunner/)
- Click "Create service"

### 2. Configure Source
- **Source type**: "Source code repository"
- **Connect to GitHub**: Click "Add new"
- **Repository**: Select `Syzygyx/syzychat`
- **Branch**: `main`
- **Configuration file**: `apprunner.yaml` (already created)

### 3. Configure Service
- **Service name**: `syzychat-backend`
- **Virtual CPU**: 0.25 vCPU (free tier)
- **Virtual memory**: 0.5 GB (free tier)
- **Environment variables**:
  - `OPENROUTER_API_KEY`: Your OpenRouter API key
  - `NODE_ENV`: `production`
  - `ALLOWED_ORIGINS`: `https://syzygyx.github.io`

### 4. Deploy
- Click "Create & deploy"
- Wait 5-10 minutes for deployment
- Note the service URL (e.g., `https://abc123.us-east-1.awsapprunner.com`)

## Step 2: Update Frontend

Once deployed, update the frontend to use your secure backend:

### Update chat.html

Replace the OpenRouter API call with your App Runner URL:

```javascript
// In the sendToOpenRouter function, replace:
const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
  // ... existing code
});

// With:
const response = await fetch('https://YOUR_APP_RUNNER_URL.amazonaws.com/api/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    message: message,
    model: options.model || 'openai/gpt-3.5-turbo',
    maxTokens: options.maxTokens || 1000
  })
});
```

## Step 3: Remove Client-Side API Key

Once the backend is working, remove the API key from the client:

### Update config.js
```javascript
window.SYZYCHAT_CONFIG = {
    openRouterApiKey: null, // No longer needed!
    backendUrl: 'https://YOUR_APP_RUNNER_URL.amazonaws.com'
};
```

### Update chat.html
```javascript
// Remove API key from SyzyChat initialization
const chat = new SyzyChat({
    enableEmoji: true,
    enableMarkdown: true,
    enableMermaid: true,
    enableHTML: true,
    enableDarkMode: true,
    darkMode: true,
    // Remove openRouterApiKey - now handled by backend
    backendUrl: window.SYZYCHAT_CONFIG?.backendUrl
});
```

## Step 4: Test the Deployment

1. **Check backend health**: Visit `https://YOUR_APP_RUNNER_URL.amazonaws.com/health`
2. **Test API**: Send a message in the chat
3. **Check logs**: View CloudWatch logs for any issues

## Step 5: Monitor and Scale

### CloudWatch Monitoring
- **Logs**: View application logs in CloudWatch
- **Metrics**: Monitor CPU, memory, and request metrics
- **Alarms**: Set up alerts for errors or high usage

### Scaling
- App Runner auto-scales based on traffic
- Free tier: 2,000 vCPU minutes + 40,000 GB-memory minutes/month
- For most chat apps, this is more than enough

## Security Benefits

✅ **API Key Protection**: Key never exposed to client  
✅ **Rate Limiting**: 100 requests per 15 minutes per IP  
✅ **CORS Protection**: Only your domain can access the API  
✅ **Input Validation**: All requests validated server-side  
✅ **Error Handling**: Secure error responses  
✅ **Monitoring**: Full visibility into usage and errors  

## Troubleshooting

### Common Issues

1. **Service won't start**
   - Check CloudWatch logs
   - Verify `apprunner.yaml` syntax
   - Ensure all dependencies are in `package.json`

2. **CORS errors**
   - Verify `ALLOWED_ORIGINS` environment variable
   - Check the exact domain in the variable

3. **API errors**
   - Verify `OPENROUTER_API_KEY` is set correctly
   - Check OpenRouter account has sufficient credits

4. **Build failures**
   - Check Node.js version compatibility
   - Verify all dependencies are available

### Getting Help

- **AWS App Runner Docs**: https://docs.aws.amazon.com/apprunner/
- **CloudWatch Logs**: Check the service logs for detailed error messages
- **GitHub Issues**: Create an issue in your repository

## Cost Estimate

For a small chat application:
- **Free tier**: 2,000 vCPU minutes + 40,000 GB-memory minutes/month
- **Typical usage**: Well within free tier limits
- **After free tier**: ~$5-10/month for moderate usage

## Next Steps

1. Deploy to App Runner using the AWS Console
2. Update the frontend to use the secure backend
3. Remove API keys from client-side code
4. Monitor usage and set up alerts
5. Consider adding authentication if needed

This setup provides enterprise-grade security while being cost-effective and easy to maintain!