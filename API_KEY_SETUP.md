# API Key Setup for SyzyChat

This document explains how to set up the OpenRouter API key for SyzyChat.

## For Local Development

### Option 1: Using the setup script
```bash
node setup-local.js YOUR_OPENROUTER_API_KEY
```

### Option 2: Manual setup
1. Edit `config.js`
2. Replace `OPENROUTER_API_KEY_PLACEHOLDER` with your actual API key
3. Save the file

### Option 3: Using the Settings Panel
1. Open the chat application
2. Click the settings gear icon
3. Enter your API key in the "API Key" field
4. Click "Save Key"

## For GitHub Pages Deployment

### Setting up GitHub Secrets

1. Go to your GitHub repository
2. Click on "Settings" tab
3. Click on "Secrets and variables" → "Actions"
4. Click "New repository secret"
5. Name: `OPENROUTER_API_KEY`
6. Value: Your OpenRouter API key
7. Click "Add secret"

### How it works

The GitHub Actions workflow will:
1. Replace `OPENROUTER_API_KEY_PLACEHOLDER` in `config.js` with your secret
2. Deploy the updated files to GitHub Pages
3. Your API key will be securely embedded in the deployed application

## Getting an OpenRouter API Key

1. Go to [OpenRouter.ai](https://openrouter.ai/)
2. Sign up for an account
3. Go to the API Keys section
4. Create a new API key
5. Copy the key (starts with `sk-or-v1-`)

## Security Notes

- The API key is embedded in the client-side code, so it will be visible to users
- For production use, consider implementing a backend proxy
- The key is only replaced during deployment, not stored in the repository
- Local development uses the key from `config.js` or localStorage

## Troubleshooting

- If messages aren't getting responses, check the browser console for errors
- Verify the API key is correctly set in the Settings panel
- Make sure you have credits in your OpenRouter account
- Check that the API key has the correct permissions