import { GoogleAuth } from './auth/googleAuth.js';
import { GoogleDocsAPI } from './api/googleDocsAPI.js';
import { ChatHandler } from './components/chatHandler.js';
import { GoldenLayoutManager } from './components/goldenLayoutManager.js';

/**
 * SyzyChat - Main class for chat interface with Google Docs integration
 */
export class SyzyChat {
  constructor(config = {}) {
    this.config = {
      credentials: config.credentials || null,
      containerElement: config.containerElement || null,
      enableGoldenLayout: config.enableGoldenLayout !== false,
      autoAuth: config.autoAuth || false,
      ...config
    };

    this.auth = null;
    this.api = null;
    this.chatHandler = null;
    this.layoutManager = null;
    this.isAuthenticated = false;
    this.messageHandlers = [];
  }

  /**
   * Initialize the chat system
   * @returns {Promise<void>}
   */
  async initialize() {
    this.auth = new GoogleAuth(this.config.credentials);

    if (this.config.enableGoldenLayout && this.config.containerElement) {
      this.layoutManager = new GoldenLayoutManager(this.config.containerElement);
      this.setupLayout();
    }

    if (this.config.autoAuth) {
      try {
        await this.authenticate();
      } catch (error) {
        console.warn('Auto-authentication failed:', error.message);
      }
    }

    console.log('SyzyChat initialized');
  }

  /**
   * Authenticate with Google
   * @param {string} code - Optional authorization code
   * @returns {Promise<void>}
   */
  async authenticate(code = null) {
    if (code) {
      const tokens = await this.auth.getTokens(code);
      this.isAuthenticated = true;
      this.setupAPI();
      return tokens;
    } else {
      const authUrl = this.auth.getAuthUrl();
      console.log('Please visit this URL to authorize:', authUrl);
      return { authUrl };
    }
  }

  /**
   * Set credentials directly (for pre-authenticated users)
   * @param {Object} tokens - OAuth2 tokens
   */
  setCredentials(tokens) {
    this.auth.setCredentials(tokens);
    this.isAuthenticated = true;
    this.setupAPI();
  }

  /**
   * Setup API and chat handler after authentication
   */
  setupAPI() {
    this.api = new GoogleDocsAPI(this.auth);
    this.chatHandler = new ChatHandler(this.api);
  }

  /**
   * Setup Golden Layout
   */
  setupLayout() {
    if (this.layoutManager) {
      const config = this.layoutManager.initializeLayout();
      console.log('Layout configuration ready:', config);
    }
  }

  /**
   * Send a message to the chat
   * @param {string} message - User message
   * @returns {Promise<Object>} Response from chat handler
   */
  async sendMessage(message) {
    if (!this.isAuthenticated) {
      return {
        success: false,
        message: '❌ Please authenticate first. Call authenticate() to get started.'
      };
    }

    if (!this.chatHandler) {
      this.setupAPI();
    }

    const response = await this.chatHandler.processMessage(message);

    this.messageHandlers.forEach(handler => {
      handler(message, response);
    });

    if (response.success && response.data && this.layoutManager) {
      if (response.data.documentId || response.data.id) {
        const panel = this.layoutManager.openDocumentPanel(response.data);
        response.panel = panel;
      }
    }

    return response;
  }

  /**
   * Register a message handler callback
   * @param {Function} handler - Callback function(userMessage, response)
   */
  onMessage(handler) {
    if (typeof handler === 'function') {
      this.messageHandlers.push(handler);
    }
  }

  /**
   * Get conversation history
   * @returns {Array} Chat history
   */
  getHistory() {
    return this.chatHandler ? this.chatHandler.getHistory() : [];
  }

  /**
   * Clear conversation history
   */
  clearHistory() {
    if (this.chatHandler) {
      this.chatHandler.clearHistory();
    }
  }

  /**
   * Get Google Docs API instance (for advanced usage)
   * @returns {GoogleDocsAPI} API instance
   */
  getAPI() {
    return this.api;
  }

  /**
   * Get layout manager instance
   * @returns {GoldenLayoutManager} Layout manager
   */
  getLayoutManager() {
    return this.layoutManager;
  }

  /**
   * Check if authenticated
   * @returns {boolean} Authentication status
   */
  isAuth() {
    return this.isAuthenticated;
  }

  /**
   * Sign out and revoke tokens
   * @returns {Promise<void>}
   */
  async signOut() {
    if (this.auth && this.isAuthenticated) {
      try {
        await this.auth.revokeToken();
      } catch (error) {
        console.error('Error revoking token:', error);
      }
    }
    this.isAuthenticated = false;
    this.api = null;
    this.chatHandler = null;
  }

  /**
   * Get help text
   * @returns {string} Help text
   */
  getHelp() {
    if (this.chatHandler) {
      return this.chatHandler.parser.getHelpText();
    }
    return 'Please authenticate first to use Google Docs commands.';
  }
}

export default SyzyChat;
