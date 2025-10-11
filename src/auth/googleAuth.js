import { google } from 'googleapis';

/**
 * GoogleAuth class handles OAuth2 authentication for Google Docs API
 */
export class GoogleAuth {
  constructor(credentials) {
    this.credentials = credentials || {
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/oauth2callback'
    };
    
    this.oauth2Client = new google.auth.OAuth2(
      this.credentials.client_id,
      this.credentials.client_secret,
      this.credentials.redirect_uri
    );
  }

  /**
   * Generate the authorization URL for user consent
   * @returns {string} Authorization URL
   */
  getAuthUrl() {
    const scopes = [
      'https://www.googleapis.com/auth/documents',
      'https://www.googleapis.com/auth/drive.file'
    ];

    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent'
    });
  }

  /**
   * Exchange authorization code for tokens
   * @param {string} code - Authorization code from OAuth2 callback
   * @returns {Promise<Object>} Token information
   */
  async getTokens(code) {
    try {
      const { tokens } = await this.oauth2Client.getToken(code);
      this.oauth2Client.setCredentials(tokens);
      return tokens;
    } catch (error) {
      throw new Error(`Failed to get tokens: ${error.message}`);
    }
  }

  /**
   * Set credentials directly (for existing tokens)
   * @param {Object} tokens - Token object with access_token and refresh_token
   */
  setCredentials(tokens) {
    this.oauth2Client.setCredentials(tokens);
  }

  /**
   * Get the authenticated OAuth2 client
   * @returns {OAuth2Client} Authenticated client
   */
  getClient() {
    return this.oauth2Client;
  }

  /**
   * Refresh the access token if expired
   * @returns {Promise<Object>} New tokens
   */
  async refreshToken() {
    try {
      const { credentials } = await this.oauth2Client.refreshAccessToken();
      this.oauth2Client.setCredentials(credentials);
      return credentials;
    } catch (error) {
      throw new Error(`Failed to refresh token: ${error.message}`);
    }
  }

  /**
   * Revoke the current tokens
   * @returns {Promise<void>}
   */
  async revokeToken() {
    try {
      await this.oauth2Client.revokeCredentials();
    } catch (error) {
      throw new Error(`Failed to revoke token: ${error.message}`);
    }
  }
}

export default GoogleAuth;
