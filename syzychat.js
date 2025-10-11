/**
 * SyzyChat - A comprehensive chat library
 * 
 * Features:
 * - Rocket.Chat integration
 * - GoldenLayout integration
 * - OpenRouter AI support
 * - LangChain.js support
 * - Google Docs integration with natural language commands
 * - Emoji support
 * - HTML, Markdown, and Mermaid rendering
 */

/**
 * ConfigManager - Secure configuration management for API keys and secrets
 */
class ConfigManager {
  constructor() {
    this.sensitiveKeys = new Set([
      'openRouterApiKey',
      'apiKey',
      'api_key',
      'secret',
      'password',
      'token',
      'auth',
      'credential'
    ]);
  }

  /**
   * Get configuration value from environment or options
   * Priority: options > environment variables
   */
  get(key, options = {}, envPrefix = 'SYZYCHAT_') {
    // First check if provided in options
    if (options[key] !== undefined && options[key] !== '') {
      return this.validate(key, options[key]);
    }

    // Then check environment variables (Node.js only)
    if (typeof process !== 'undefined' && process.env) {
      const envKey = envPrefix + key.replace(/([A-Z])/g, '_$1').toUpperCase();
      const envValue = process.env[envKey];
      if (envValue !== undefined && envValue !== '') {
        return this.validate(key, envValue);
      }
    }

    return options[key] || '';
  }

  /**
   * Validate configuration value
   */
  validate(key, value) {
    if (!value) {
      return value;
    }

    // Basic validation for URLs
    if (key.toLowerCase().includes('url')) {
      if (typeof value === 'string' && value.trim()) {
        try {
          // Try to parse as URL to validate format
          if (value.startsWith('http://') || value.startsWith('https://')) {
            new URL(value);
          }
        } catch (e) {
          console.warn(`Invalid URL format for ${key}: ${this.mask(value)}`);
        }
      }
    }

    // Validate API keys are not empty or placeholder values
    if (this.isSensitive(key)) {
      if (typeof value === 'string') {
        const lower = value.toLowerCase();
        if (lower.includes('your-api-key') || 
            lower.includes('your-key') || 
            lower.includes('placeholder') ||
            lower.includes('demo-key') ||
            lower === 'test') {
          console.warn(`Warning: ${key} appears to be a placeholder value`);
        }
      }
    }

    return value;
  }

  /**
   * Check if a key contains sensitive information
   */
  isSensitive(key) {
    const lowerKey = key.toLowerCase();
    for (const sensitiveKey of this.sensitiveKeys) {
      if (lowerKey.includes(sensitiveKey.toLowerCase())) {
        return true;
      }
    }
    return false;
  }

  /**
   * Mask sensitive values for logging
   */
  mask(value) {
    if (!value || typeof value !== 'string') {
      return value;
    }

    const length = value.length;
    if (length <= 4) {
      return '***';
    }
    if (length <= 8) {
      return value.substring(0, 2) + '***';
    }
    // Show first 4 and last 4 characters
    return value.substring(0, 4) + '***' + value.substring(length - 4);
  }

  /**
   * Create a safe logging object with masked sensitive values
   */
  createSafeLogObject(obj) {
    const safe = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        if (this.isSensitive(key)) {
          safe[key] = this.mask(obj[key]);
        } else if (typeof obj[key] === 'object' && obj[key] !== null) {
          safe[key] = this.createSafeLogObject(obj[key]);
        } else {
          safe[key] = obj[key];
        }
      }
    }
    return safe;
  }
}

class SyzyChat {
  constructor(options = {}) {
    this.configManager = new ConfigManager();
    
    this.options = {
<<<<<<< HEAD
      rocketChatUrl: this.configManager.get('rocketChatUrl', options),
      openRouterApiKey: this.configManager.get('openRouterApiKey', options),
=======
      rocketChatUrl: options.rocketChatUrl || '',
      openRouterApiKey: options.openRouterApiKey || '',
      googleDocsApiKey: options.googleDocsApiKey || '',
      googleDocsClientId: options.googleDocsClientId || '',
<<<<<<< HEAD
>>>>>>> 74aad20 (Add Google Docs integration with natural language interface)
=======
>>>>>>> origin/copilot/add-google-docs-integration-2
      goldenLayoutConfig: options.goldenLayoutConfig || {},
      enableEmoji: options.enableEmoji !== false,
      enableMarkdown: options.enableMarkdown !== false,
      enableMermaid: options.enableMermaid !== false,
      enableHTML: options.enableHTML !== false,
      ...options
    };

    this.rocketChatClient = null;
    this.goldenLayout = null;
    this.langChainConfig = null;
    this.googleDocsClient = null;
    this.messageHandlers = [];
    this.renderHandlers = {
      html: this.renderHTML.bind(this),
      markdown: this.renderMarkdown.bind(this),
      mermaid: this.renderMermaid.bind(this),
      emoji: this.renderEmoji.bind(this)
    };
  }

  /**
   * Initialize the chat library
   */
  async initialize() {
    const safeConfig = this.configManager.createSafeLogObject({
      rocketChatUrl: this.options.rocketChatUrl,
      openRouterApiKey: this.options.openRouterApiKey,
      features: {
        emoji: this.options.enableEmoji,
        markdown: this.options.enableMarkdown,
        mermaid: this.options.enableMermaid,
        html: this.options.enableHTML
      }
    });
    console.log('Initializing SyzyChat with config:', safeConfig);
    
    if (this.options.rocketChatUrl) {
      await this.initializeRocketChat();
    }

    if (this.options.goldenLayoutConfig.container) {
      this.initializeGoldenLayout();
    }

    if (this.options.googleDocsApiKey || this.options.googleDocsClientId) {
      await this.initializeGoogleDocs();
    }

    console.log('SyzyChat initialized successfully');
    return this;
  }

  /**
   * Initialize Rocket.Chat client
   */
  async initializeRocketChat() {
    console.log('Initializing Rocket.Chat integration...');
    // Rocket.Chat integration would go here
    // This is a placeholder for the actual Rocket.Chat SDK integration
    this.rocketChatClient = {
      connected: true,
      url: this.options.rocketChatUrl
    };
  }

  /**
   * Initialize GoldenLayout
   */
  initializeGoldenLayout() {
    console.log('Initializing GoldenLayout...');
    // GoldenLayout integration would go here
    const config = {
      content: [{
        type: 'component',
        componentName: 'chat',
        componentState: { label: 'Chat' }
      }],
      ...this.options.goldenLayoutConfig
    };
    
    this.goldenLayout = {
      config,
      initialized: true
    };
  }

  /**
   * Configure LangChain.js integration
   */
  configureLangChain(config) {
    console.log('Configuring LangChain.js...');
    this.langChainConfig = {
      model: config.model || 'gpt-3.5-turbo',
      temperature: config.temperature || 0.7,
      maxTokens: config.maxTokens || 1000,
      ...config
    };
    return this;
  }

  /**
   * Initialize Google Docs client
   */
  async initializeGoogleDocs() {
    console.log('Initializing Google Docs integration...');
    // Google Docs integration would use Google API Client Library in production
    // This is a placeholder for the actual Google Docs API integration
    this.googleDocsClient = {
      connected: true,
      apiKey: this.options.googleDocsApiKey,
      clientId: this.options.googleDocsClientId,
      documents: {}
    };
    return this;
  }

  /**
   * Create a new Google Doc
   */
  async createGoogleDoc(title, content = '') {
    if (!this.googleDocsClient) {
      throw new Error('Google Docs not initialized. Configure API credentials first.');
    }

    console.log(`Creating Google Doc: ${title}`);
    
    // Placeholder for actual Google Docs API call
    const docId = `doc_${Date.now()}`;
    const doc = {
      id: docId,
      title: title,
      content: content,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.googleDocsClient.documents[docId] = doc;
    
    return {
      success: true,
      documentId: docId,
      title: title,
      url: `https://docs.google.com/document/d/${docId}/edit`
    };
  }

  /**
   * Get a Google Doc by ID
   */
  async getGoogleDoc(documentId) {
    if (!this.googleDocsClient) {
      throw new Error('Google Docs not initialized. Configure API credentials first.');
    }

    console.log(`Retrieving Google Doc: ${documentId}`);
    
    // Placeholder for actual Google Docs API call
    const doc = this.googleDocsClient.documents[documentId];
    
    if (!doc) {
      throw new Error(`Document ${documentId} not found`);
    }

    return {
      success: true,
      document: doc
    };
  }

  /**
   * Update a Google Doc
   */
  async updateGoogleDoc(documentId, updates) {
    if (!this.googleDocsClient) {
      throw new Error('Google Docs not initialized. Configure API credentials first.');
    }

    console.log(`Updating Google Doc: ${documentId}`);
    
    // Placeholder for actual Google Docs API call
    const doc = this.googleDocsClient.documents[documentId];
    
    if (!doc) {
      throw new Error(`Document ${documentId} not found`);
    }

    // Apply updates
    if (updates.title) {
      doc.title = updates.title;
    }
    if (updates.content) {
      doc.content = updates.content;
    }
    if (updates.append) {
      doc.content += updates.append;
    }
    
    doc.updatedAt = new Date().toISOString();

    return {
      success: true,
      document: doc
    };
  }

  /**
   * Process natural language commands for Google Docs
   */
  processNaturalLanguageCommand(command) {
    console.log(`Processing natural language command: ${command}`);
    
    const lowerCommand = command.toLowerCase();
    
    // Create document commands
    if (lowerCommand.includes('create') && (lowerCommand.includes('doc') || lowerCommand.includes('document'))) {
      const titleMatch = command.match(/create.*?(?:doc|document).*?["']([^"']+)["']/i) ||
                         command.match(/create.*?(?:doc|document).*?(?:called|named|titled)\s+["']?([^"'\n]+)["']?/i);
      
      const title = titleMatch ? titleMatch[1].trim() : 'Untitled Document';
      
      return {
        action: 'create',
        title: title
      };
    }
    
    // Get/retrieve document commands
    if ((lowerCommand.includes('get') || lowerCommand.includes('retrieve') || lowerCommand.includes('show')) && 
        (lowerCommand.includes('doc') || lowerCommand.includes('document'))) {
      const idMatch = command.match(/(?:doc|document)\s+(?:id\s+)?["']?([a-zA-Z0-9_]+)["']?/i);
      
      return {
        action: 'get',
        documentId: idMatch ? idMatch[1] : null
      };
    }
    
    // Update document commands
    if (lowerCommand.includes('update') && (lowerCommand.includes('doc') || lowerCommand.includes('document'))) {
      const idMatch = command.match(/(?:doc|document)\s+(?:id\s+)?["']?([a-zA-Z0-9_]+)["']?/i);
      const contentMatch = command.match(/(?:with|to|add)\s+["']([^"']+)["']/i);
      
      return {
        action: 'update',
        documentId: idMatch ? idMatch[1] : null,
        content: contentMatch ? contentMatch[1] : null
      };
    }

    // Append to document commands
    if ((lowerCommand.includes('append') || lowerCommand.includes('add')) && 
        (lowerCommand.includes('doc') || lowerCommand.includes('document'))) {
      const idMatch = command.match(/(?:doc|document)\s+(?:id\s+)?["']?([a-zA-Z0-9_]+)["']?/i);
      const contentMatch = command.match(/(?:append|add)\s+["']([^"']+)["']/i);
      
      return {
        action: 'append',
        documentId: idMatch ? idMatch[1] : null,
        content: contentMatch ? contentMatch[1] : null
      };
    }
    
    return {
      action: 'unknown',
      originalCommand: command
    };
  }

  /**
   * Execute Google Docs commands from natural language
   */
  async executeGoogleDocsCommand(command) {
    if (!this.googleDocsClient) {
      throw new Error('Google Docs not initialized. Configure API credentials first.');
    }

    const parsed = this.processNaturalLanguageCommand(command);
    
    switch (parsed.action) {
      case 'create':
        return await this.createGoogleDoc(parsed.title);
      
      case 'get':
        if (!parsed.documentId) {
          throw new Error('Document ID not specified in command');
        }
        return await this.getGoogleDoc(parsed.documentId);
      
      case 'update':
        if (!parsed.documentId) {
          throw new Error('Document ID not specified in command');
        }
        if (!parsed.content) {
          throw new Error('Content not specified in command');
        }
        return await this.updateGoogleDoc(parsed.documentId, { content: parsed.content });
      
      case 'append':
        if (!parsed.documentId) {
          throw new Error('Document ID not specified in command');
        }
        if (!parsed.content) {
          throw new Error('Content not specified in command');
        }
        return await this.updateGoogleDoc(parsed.documentId, { append: parsed.content });
      
      default:
        throw new Error(`Unknown command: ${command}. Try commands like "create document 'My Doc'" or "get document doc_123"`);
    }
  }

  /**
   * Send a message to OpenRouter AI
   */
  async sendToOpenRouter(message, options = {}) {
    if (!this.options.openRouterApiKey) {
      throw new Error('OpenRouter API key not configured');
    }

    const maskedKey = this.configManager.mask(this.options.openRouterApiKey);
    console.log(`Sending message to OpenRouter AI with key: ${maskedKey}`);
    
    // This is a placeholder for actual OpenRouter API integration
    const response = {
      message: `AI Response to: ${message}`,
      model: options.model || 'openai/gpt-3.5-turbo',
      timestamp: new Date().toISOString()
    };

    return response;
  }

  /**
   * Process message with LangChain.js
   */
  async processWithLangChain(message) {
    if (!this.langChainConfig) {
      throw new Error('LangChain not configured. Call configureLangChain() first.');
    }

    console.log('Processing message with LangChain.js...');
    
    // Placeholder for LangChain.js integration
    const response = {
      input: message,
      output: `LangChain processed: ${message}`,
      config: this.langChainConfig
    };

    return response;
  }

  /**
   * Render HTML content
   */
  renderHTML(content) {
    if (!this.options.enableHTML) {
      return content;
    }

    // Simple HTML rendering - sanitization should be added in production
    const wrapper = document.createElement('div');
    wrapper.className = 'syzychat-html-content';
    wrapper.innerHTML = content;
    return wrapper;
  }

  /**
   * Render Markdown content
   */
  renderMarkdown(content) {
    if (!this.options.enableMarkdown) {
      return content;
    }

    // Markdown rendering placeholder
    // In a real implementation, this would use the 'marked' library
    const wrapper = document.createElement('div');
    wrapper.className = 'syzychat-markdown-content';
    
    // Basic markdown transformations
    let html = content
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*)\*/gim, '<em>$1</em>')
      .replace(/\n/g, '<br>');
    
    wrapper.innerHTML = html;
    return wrapper;
  }

  /**
   * Render Mermaid diagrams
   */
  renderMermaid(content) {
    if (!this.options.enableMermaid) {
      return content;
    }

    // Mermaid rendering placeholder
    const wrapper = document.createElement('div');
    wrapper.className = 'syzychat-mermaid-content';
    wrapper.setAttribute('data-mermaid', content);
    wrapper.textContent = content;
    
    // In a real implementation, this would initialize mermaid.js
    console.log('Mermaid diagram queued for rendering');
    
    return wrapper;
  }

  /**
   * Render emoji in content
   */
  renderEmoji(content) {
    if (!this.options.enableEmoji) {
      return content;
    }

    // Simple emoji shortcode replacement
    const emojiMap = {
      ':smile:': '😊',
      ':heart:': '❤️',
      ':thumbsup:': '👍',
      ':rocket:': '🚀',
      ':fire:': '🔥',
      ':star:': '⭐',
      ':check:': '✅',
      ':warning:': '⚠️',
      ':info:': 'ℹ️',
      ':question:': '❓'
    };

    let rendered = content;
    Object.keys(emojiMap).forEach(shortcode => {
      rendered = rendered.replace(new RegExp(shortcode, 'g'), emojiMap[shortcode]);
    });

    return rendered;
  }

  /**
   * Process and render a message with all enabled features
   */
  processMessage(message, type = 'text') {
    let processed = message;

    // Apply emoji rendering first
    if (this.options.enableEmoji && typeof processed === 'string') {
      processed = this.renderEmoji(processed);
    }

    // Apply rendering based on type
    switch (type) {
      case 'html':
        return this.renderHTML(processed);
      case 'markdown':
        return this.renderMarkdown(processed);
      case 'mermaid':
        return this.renderMermaid(processed);
      default:
        return processed;
    }
  }

  /**
   * Send a message through the chat system
   */
  async sendMessage(message, options = {}) {
    const processedMessage = this.processMessage(message, options.type);
    
    // Notify all message handlers
    this.messageHandlers.forEach(handler => {
      handler(processedMessage, options);
    });

    // Send to Rocket.Chat if configured
    if (this.rocketChatClient && options.sendToRocketChat !== false) {
      console.log('Sending to Rocket.Chat:', processedMessage);
    }

    // Send to OpenRouter AI if requested
    if (options.sendToAI && this.options.openRouterApiKey) {
      const aiResponse = await this.sendToOpenRouter(message, options);
      return aiResponse;
    }

    return { sent: true, message: processedMessage };
  }

  /**
   * Register a message handler
   */
  onMessage(handler) {
    if (typeof handler === 'function') {
      this.messageHandlers.push(handler);
    }
    return this;
  }

  /**
   * Get chat status
   */
  getStatus() {
    const status = {
      rocketChat: this.rocketChatClient ? 'connected' : 'not configured',
      goldenLayout: this.goldenLayout ? 'initialized' : 'not configured',
      langChain: this.langChainConfig ? 'configured' : 'not configured',
      openRouter: this.options.openRouterApiKey ? 'configured' : 'not configured',
      googleDocs: this.googleDocsClient ? 'connected' : 'not configured',
      features: {
        emoji: this.options.enableEmoji,
        markdown: this.options.enableMarkdown,
        mermaid: this.options.enableMermaid,
        html: this.options.enableHTML
      }
    };

    // Optionally add masked config info for debugging
    if (this.options.openRouterApiKey) {
      status.openRouterKey = this.configManager.mask(this.options.openRouterApiKey);
    }

    return status;
  }
}

// Export for Node.js and browser environments
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SyzyChat;
  module.exports.ConfigManager = ConfigManager;
}

if (typeof window !== 'undefined') {
  window.SyzyChat = SyzyChat;
  window.SyzyConfigManager = ConfigManager;
}
