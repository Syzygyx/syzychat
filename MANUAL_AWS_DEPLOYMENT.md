# Manual AWS App Runner Deployment

Since the automated deployment has authentication issues, here's how to deploy manually through the AWS Console.

## Step 1: Go to AWS App Runner Console

1. Navigate to [AWS App Runner Console](https://console.aws.amazon.com/apprunner/)
2. Click "Create service"

## Step 2: Configure Source

1. **Source type**: "Source code repository"
2. **Connect to GitHub**: Click "Add new"
3. **Repository**: Select `Syzygyx/syzychat`
4. **Branch**: `main`
5. **Configuration file**: `apprunner.yaml` (already created)

## Step 3: Configure Service

1. **Service name**: `syzychat-backend`
2. **Virtual CPU**: 0.25 vCPU (free tier)
3. **Virtual memory**: 0.5 GB (free tier)
4. **Environment variables**:
   - `OPENROUTER_API_KEY`: Your OpenRouter API key
   - `NODE_ENV`: `production`
   - `ALLOWED_ORIGINS`: `https://syzygyx.github.io`

## Step 4: Deploy

1. Click "Create & deploy"
2. Wait 5-10 minutes for deployment
3. Note the service URL (e.g., `https://abc123.us-east-1.awsapprunner.com`)

## Step 5: Update Frontend

Once deployed, update the frontend to use your secure backend:

```bash
# Get the service URL from the AWS Console
node update-frontend-for-backend.js YOUR_SERVICE_URL

# Commit and push
git add .
git commit -m "Use secure AWS backend"
git push origin main
```

## Alternative: Use the Local Scripts

If you prefer command line:

```bash
# Set your API key
export OPENROUTER_API_KEY='your-openrouter-api-key-here'

# Deploy using the local script
./quick-deploy.sh
```

## What This Gives You

✅ **Secure API key handling** - Never exposed to client  
✅ **Rate limiting** - 100 requests per 15 minutes per IP  
✅ **CORS protection** - Only your domain can access  
✅ **Input validation** - All requests validated server-side  
✅ **Monitoring** - Full CloudWatch logs and metrics  

## Cost

- **Free tier**: 2,000 vCPU + 40,000 GB-memory minutes/month
- **Typical usage**: Well within free limits
- **After free tier**: ~$5-10/month for moderate usage

## Next Steps

1. Deploy to App Runner using AWS Console
2. Get your backend URL
3. Update frontend with the URL
4. Your chat is now secure! 🔒