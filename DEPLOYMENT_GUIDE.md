# SyzyChat Deployment Guide

## Overview

This guide covers deploying the SyzyChat application to various environments, including the configuration for `f8.syzygyx.com/chat.html`.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [GitHub Pages Deployment](#github-pages-deployment)
3. [Formul8 Deployment (f8.syzygyx.com)](#formul8-deployment-f8syzygyx)
4. [Backend Configuration](#backend-configuration)
5. [Environment Variables](#environment-variables)
6. [Testing Deployment](#testing-deployment)

## Prerequisites

- GitHub repository with push access
- AWS account (for Lambda backend)
- Domain access for f8.syzygyx.com (if deploying Formul8)
- Node.js 18+ installed locally

## GitHub Pages Deployment

The repository is configured to automatically deploy to GitHub Pages on every push to the `main` branch.

### Workflow

The deployment uses `.github/workflows/pages.yml`:

```yaml
name: Deploy SyzyChat
on:
  push:
    branches: [ main ]
  workflow_dispatch:
```

### Configuration

1. **Enable GitHub Pages**:
   - Go to repository Settings → Pages
   - Source: GitHub Actions
   - Custom domain (optional): Configure your domain

2. **Set Secrets**:
   - `OPENROUTER_API_KEY`: Your OpenRouter API key (optional if using Lambda backend)

### Manual Deployment

```bash
# Commit and push changes
git add .
git commit -m "Update chat application"
git push origin main

# Or trigger manual deployment
gh workflow run pages.yml
```

## Formul8 Deployment (f8.syzygyx.com)

The Formul8 deployment is a specialized version of SyzyChat with multi-agent support for the cannabis industry.

### Backend Configuration

The Formul8 backend is expected to be hosted at:
- Production: `https://f8.syzygyx.com/api/chat`

### Setup Steps

#### Option 1: Subdomain on GitHub Pages

1. **Configure CNAME**:
   ```bash
   echo "f8.syzygyx.com" > CNAME
   git add CNAME
   git commit -m "Add CNAME for f8.syzygyx.com"
   git push origin main
   ```

2. **DNS Configuration**:
   - Add a CNAME record pointing to `<username>.github.io`
   - Or add A records pointing to GitHub's IP addresses:
     ```
     185.199.108.153
     185.199.109.153
     185.199.110.153
     185.199.111.153
     ```

3. **GitHub Pages Settings**:
   - Go to Settings → Pages
   - Custom domain: `f8.syzygyx.com`
   - Check "Enforce HTTPS"

#### Option 2: Separate Server/CDN Deployment

For more control, deploy to a separate server:

1. **Build the application**:
   ```bash
   # No build step required - static files
   ```

2. **Deploy files**:
   ```bash
   # Using rsync
   rsync -avz --exclude='.git' \
     --exclude='node_modules' \
     --exclude='test-*.js' \
     . user@f8.syzygyx.com:/var/www/html/

   # Or using FTP/SFTP
   ```

3. **Web Server Configuration** (nginx example):
   ```nginx
   server {
       listen 80;
       server_name f8.syzygyx.com;
       return 301 https://$server_name$request_uri;
   }

   server {
       listen 443 ssl http2;
       server_name f8.syzygyx.com;

       ssl_certificate /etc/letsencrypt/live/f8.syzygyx.com/fullchain.pem;
       ssl_certificate_key /etc/letsencrypt/live/f8.syzygyx.com/privkey.pem;

       root /var/www/html;
       index chat.html index.html;

       location / {
           try_files $uri $uri/ =404;
       }

       # Enable CORS if needed
       location /api/ {
           proxy_pass https://backend-url/;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```

#### Option 3: Vercel Deployment

The repository includes `vercel.json` for easy Vercel deployment:

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   ```

2. **Deploy**:
   ```bash
   vercel --prod
   ```

3. **Configure Domain**:
   - Go to Vercel Dashboard → Domains
   - Add `f8.syzygyx.com`
   - Update DNS as instructed

## Backend Configuration

### Lambda Backend (Current Setup)

The chat.html is configured to use AWS Lambda:

```javascript
backendUrl: window.SYZYCHAT_CONFIG?.backendUrl || 
  'https://v57s4fpif5d6xm7cve3u7iywr40yggzp.lambda-url.us-east-1.on.aws/'
```

### Formul8 Backend Setup

For the Formul8 deployment, configure the backend URL:

1. **Update `set-config.js`**:
   ```javascript
   window.SYZYCHAT_CONFIG = {
       backendUrl: 'https://f8.syzygyx.com/api/chat',
       // ... other config
   };
   ```

2. **Or use environment-specific config**:
   ```javascript
   // In chat.html initialization
   const chat = new SyzyChat({
       backendUrl: window.location.hostname === 'f8.syzygyx.com' 
           ? 'https://f8.syzygyx.com/api/chat'
           : 'https://v57s4fpif5d6xm7cve3u7iywr40yggzp.lambda-url.us-east-1.on.aws/',
       // ... other options
   });
   ```

### Backend API Requirements

The backend must implement the following endpoint:

**POST `/api/chat`**

Request:
```json
{
  "message": "User message here",
  "model": "openai/gpt-3.5-turbo",
  "maxTokens": 1000
}
```

Response:
```json
{
  "success": true,
  "response": "AI response here",
  "model": "openai/gpt-3.5-turbo",
  "usage": {
    "prompt_tokens": 10,
    "completion_tokens": 20,
    "total_tokens": 30
  }
}
```

## Environment Variables

### For GitHub Actions

Set these in repository Settings → Secrets and variables → Actions:

- `OPENROUTER_API_KEY`: OpenRouter API key for AI responses
- `AWS_ACCESS_KEY_ID`: AWS credentials (if deploying Lambda)
- `AWS_SECRET_ACCESS_KEY`: AWS credentials (if deploying Lambda)

### For Local Development

Create a `.env` file:

```bash
SYZYCHAT_BACKEND_URL=http://localhost:3000/api/chat
SYZYCHAT_OPEN_ROUTER_API_KEY=sk-or-v1-...
```

## Testing Deployment

### 1. Local Testing

Start a local server:

```bash
# Python
python3 -m http.server 8080

# Node.js
npx http-server -p 8080
```

Navigate to `http://localhost:8080/chat.html`

### 2. Test Checklist

- [ ] Page loads without errors
- [ ] Chat interface is visible
- [ ] Can send messages
- [ ] Messages are displayed
- [ ] Backend connection works (check browser console)
- [ ] Projects/conversations persist (localStorage)
- [ ] Settings panel works
- [ ] Theme toggle works
- [ ] Mobile view works correctly

### 3. Automated Testing

Run the test suite:

```bash
node test-chat-html-fix.js
```

Expected output:
```
✅ All tests PASSED! chat.html appears to be working correctly.
```

### 4. Production Testing

After deployment to f8.syzygyx.com:

```bash
# Test the endpoint
curl https://f8.syzygyx.com/chat.html

# Test with specific user agent (mobile)
curl -A "Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)" \
  https://f8.syzygyx.com/chat.html
```

## Troubleshooting

### Chat not loading

1. Check browser console for errors
2. Verify all required files are deployed:
   - `chat.html`
   - `syzychat.js`
   - `syzychat-panel.css`
   - `config.js`
   - `set-config.js`
   - `libs/` directory

### Backend connection fails

1. Check CORS configuration on backend
2. Verify backend URL is correct
3. Check browser console for network errors
4. Test backend directly:
   ```bash
   curl -X POST https://backend-url/api/chat \
     -H "Content-Type: application/json" \
     -d '{"message":"test"}'
   ```

### Messages not persisting

1. Check localStorage is enabled in browser
2. Verify no browser extensions blocking storage
3. Check browser console for localStorage errors

## Maintenance

### Updating the Deployment

1. Make changes to the code
2. Test locally
3. Commit and push:
   ```bash
   git add .
   git commit -m "Description of changes"
   git push origin main
   ```
4. Monitor deployment:
   - GitHub Actions tab
   - Check deployment logs
5. Verify deployment:
   ```bash
   curl -I https://f8.syzygyx.com/chat.html
   ```

### Rollback

If deployment fails:

```bash
# Revert to previous commit
git revert HEAD
git push origin main

# Or reset to specific commit
git reset --hard <commit-hash>
git push --force origin main
```

## Support

For issues or questions:
- Create an issue in the GitHub repository
- Check existing documentation in the repo
- Review console errors in browser developer tools

## Related Documentation

- [CHAT_HTML_TESTING.md](CHAT_HTML_TESTING.md) - Testing guidelines
- [CHAT_HTML_FIX_SUMMARY.md](CHAT_HTML_FIX_SUMMARY.md) - Recent fixes
- [README.md](README.md) - General documentation
- [LAMBDA_DEPLOYMENT.md](LAMBDA_DEPLOYMENT.md) - Lambda backend setup
