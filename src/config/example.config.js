/**
 * Example configuration for SyzyChat
 * Copy this file and customize for your needs
 */

export const exampleConfig = {
  // Google OAuth2 credentials
  credentials: {
    client_id: 'YOUR_CLIENT_ID.apps.googleusercontent.com',
    client_secret: 'YOUR_CLIENT_SECRET',
    redirect_uri: 'http://localhost:3000/oauth2callback'
  },

  // Container element for Golden Layout (if using in browser)
  containerElement: null, // or document.getElementById('chat-container')

  // Enable Golden Layout for multi-panel interface
  enableGoldenLayout: true,

  // Automatically initiate authentication flow
  autoAuth: false,

  // Additional settings
  settings: {
    maxDocuments: 20,
    defaultDocumentTitle: 'Untitled Document',
    autoSave: true,
    theme: 'light'
  }
};

export default exampleConfig;
