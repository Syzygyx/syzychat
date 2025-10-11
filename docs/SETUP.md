# Setup Guide for SyzyChat

This guide will help you set up Google OAuth2 credentials and get started with SyzyChat.

## Prerequisites

- Node.js v16 or higher
- A Google account
- Access to Google Cloud Console

## Step 1: Install SyzyChat

```bash
npm install syzychat
```

Or clone the repository:

```bash
git clone https://github.com/Syzygyx/syzychat.git
cd syzychat
npm install
```

## Step 2: Create Google Cloud Project

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" at the top
3. Click "New Project"
4. Enter a project name (e.g., "SyzyChat")
5. Click "Create"

## Step 3: Enable Required APIs

1. In the Google Cloud Console, make sure your project is selected
2. Go to "APIs & Services" → "Library"
3. Search for and enable:
   - **Google Docs API**
   - **Google Drive API**

## Step 4: Create OAuth 2.0 Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. If prompted, configure the OAuth consent screen:
   - Choose "External" (unless you have a Google Workspace account)
   - Fill in the required fields:
     - App name: SyzyChat
     - User support email: Your email
     - Developer contact information: Your email
   - Click "Save and Continue"
   - On Scopes screen, click "Save and Continue"
   - On Test users screen, add your email as a test user
   - Click "Save and Continue"

4. Return to "Credentials" and click "Create Credentials" → "OAuth client ID"
5. Select "Web application"
6. Configure:
   - Name: SyzyChat Client
   - Authorized redirect URIs:
     - Add: `http://localhost:3000/oauth2callback`
     - Add: `http://localhost:8080/oauth2callback` (if using a different port)
7. Click "Create"
8. Copy your **Client ID** and **Client Secret**

## Step 5: Configure Environment Variables

Create a `.env` file in your project root:

```bash
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/oauth2callback
```

**Security Note:** Never commit your `.env` file to version control!

## Step 6: Test the Installation

Run the CLI demo:

```bash
npm start
```

Or run the basic example:

```bash
npm run example:basic
```

## Step 7: Authenticate

When you run SyzyChat for the first time:

1. The system will display an authentication URL
2. Copy and paste the URL into your browser
3. Sign in with your Google account
4. Grant the requested permissions
5. You'll be redirected to the callback URL with a code
6. Copy the code from the URL parameter
7. Use it in your application:

```javascript
await chat.authenticate(code);
```

## Quick Start Code

```javascript
import { SyzyChat } from 'syzychat';

// Initialize
const chat = new SyzyChat({
  credentials: {
    client_id: process.env.GOOGLE_CLIENT_ID,
    client_secret: process.env.GOOGLE_CLIENT_SECRET,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI
  }
});

await chat.initialize();

// Get authentication URL
const { authUrl } = await chat.authenticate();
console.log('Visit:', authUrl);

// After getting the code from the callback:
// await chat.authenticate(code);

// Now you can send commands:
// const response = await chat.sendMessage('Create a Google Doc titled "My First Doc"');
```

## OAuth Flow for Production

For a production application, you'll need to:

1. Set up a proper web server to handle the OAuth callback
2. Store tokens securely (encrypted in a database)
3. Implement token refresh logic
4. Handle authentication errors gracefully

Example callback handler (Express):

```javascript
import express from 'express';

const app = express();

app.get('/oauth2callback', async (req, res) => {
  const code = req.query.code;
  
  if (code) {
    try {
      await chat.authenticate(code);
      res.send('Authentication successful! You can close this window.');
    } catch (error) {
      res.send('Authentication failed: ' + error.message);
    }
  } else {
    res.send('No authorization code received');
  }
});

app.listen(3000, () => {
  console.log('Callback server running on http://localhost:3000');
});
```

## Troubleshooting

### "redirect_uri_mismatch" Error

- Ensure the redirect URI in your code exactly matches one configured in Google Cloud Console
- Check for trailing slashes and http vs https

### "Access Denied" Error

- Make sure you've added your email as a test user in the OAuth consent screen
- Verify that both Google Docs API and Google Drive API are enabled

### Token Expired

- Implement automatic token refresh using the refresh token:

```javascript
try {
  await chat.sendMessage('List docs');
} catch (error) {
  if (error.message.includes('invalid_grant')) {
    await chat.auth.refreshToken();
    // Retry the operation
  }
}
```

### No Response from Commands

- Check that you've authenticated successfully
- Verify that the Google APIs are enabled
- Check the console for error messages

## Security Best Practices

1. **Never commit credentials**: Use `.env` files and add them to `.gitignore`
2. **Use HTTPS in production**: Always use HTTPS for OAuth callbacks in production
3. **Secure token storage**: Store tokens encrypted in a secure database
4. **Limit scopes**: Only request the minimum scopes needed
5. **Rotate credentials**: Regularly rotate your client secret
6. **Monitor usage**: Set up monitoring in Google Cloud Console

## Next Steps

- Read the [API Documentation](./API.md)
- Check out the [examples](../examples/) directory
- Explore the [Golden Layout integration](../public/index.html)
- Learn about [command syntax](../README.md#-available-commands)

## Getting Help

If you encounter issues:

1. Check the [troubleshooting section](#troubleshooting) above
2. Review the [API documentation](./API.md)
3. Check existing GitHub issues
4. Open a new issue with:
   - Your Node.js version
   - Steps to reproduce the problem
   - Error messages (without sensitive data)
   - What you've already tried

## Additional Resources

- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Google Docs API Documentation](https://developers.google.com/docs/api)
- [Google Drive API Documentation](https://developers.google.com/drive/api)
