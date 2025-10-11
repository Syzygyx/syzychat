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
 * - HTML, Markdown, Mermaid, and Electronic Schematic rendering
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
      rocketChatUrl: this.configManager.get('rocketChatUrl', options),
      openRouterApiKey: this.configManager.get('openRouterApiKey', options),
      googleDocsApiKey: this.configManager.get('googleDocsApiKey', options),
      googleDocsClientId: this.configManager.get('googleDocsClientId', options),
      goldenLayoutConfig: options.goldenLayoutConfig || {},
      enableEmoji: options.enableEmoji !== false,
      enableMarkdown: options.enableMarkdown !== false,
      enableMermaid: options.enableMermaid !== false,
      enableHTML: options.enableHTML !== false,
      enableRAG: options.enableRAG !== false,
      enableSchematic: options.enableSchematic !== false,
      enableDarkMode: options.enableDarkMode !== false,
      darkMode: options.darkMode || false,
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
      emoji: this.renderEmoji.bind(this),
      schematic: this.renderSchematic.bind(this)
    };

    // RAG (Retrieval-Augmented Generation) components
    this.conversations = new Map();
    this.currentConversationId = null;
    this.sharedContext = [];
    this.documentStore = [];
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
      // GitHub Copilot integration
      githubToken: config.githubToken || '',
      githubOwner: config.githubOwner || '',
      githubRepo: config.githubRepo || '',
      enableGitHubCommands: config.enableGitHubCommands || false,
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
    
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.options.openRouterApiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'SyzyChat'
        },
        body: JSON.stringify({
          model: options.model || 'openai/gpt-3.5-turbo',
          messages: [
            {
              role: 'user',
              content: message
            }
          ],
          max_tokens: options.maxTokens || 1000,
          temperature: options.temperature || 0.7
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('OpenRouter API Error:', {
          status: response.status,
          statusText: response.statusText,
          error: errorData
        });
        
        // Provide specific error messages for common issues
        if (response.status === 401) {
          if (errorData.error?.message?.includes('User not found')) {
            throw new Error('Invalid API key. Please check your OpenRouter API key in Settings.');
          } else {
            throw new Error('Authentication failed. Please check your API key.');
          }
        } else if (response.status === 429) {
          throw new Error('Rate limit exceeded. Please try again later.');
        } else if (response.status === 402) {
          throw new Error('Insufficient credits. Please add funds to your OpenRouter account.');
        } else {
          throw new Error(`API Error: ${response.status} - ${errorData.error?.message || response.statusText}`);
        }
      }

      const data = await response.json();
      
      if (data.choices && data.choices.length > 0) {
        return {
          message: data.choices[0].message.content,
          model: data.model,
          usage: data.usage,
          timestamp: new Date().toISOString()
        };
      } else {
        throw new Error('No response from AI model');
      }
    } catch (error) {
      console.error('OpenRouter API Error:', error);
      throw error;
    }
  }

  /**
   * Process message with LangChain.js
   */
  async processWithLangChain(message) {
    if (!this.langChainConfig) {
      throw new Error('LangChain not configured. Call configureLangChain() first.');
    }

    console.log('Processing message with LangChain.js...');
    
    // Check if this is a GitHub Copilot command
    if (this.langChainConfig.enableGitHubCommands && this._isGitHubCommand(message)) {
      return await this._processGitHubCommand(message);
    }
    
    // Placeholder for LangChain.js integration
    const response = {
      input: message,
      output: `LangChain processed: ${message}`,
      config: this.langChainConfig
    };

    return response;
  }

  /**
   * Check if message is a GitHub Copilot command
   */
  _isGitHubCommand(message) {
    const commands = ['/create-pr', '/review-pr', '/fix-issue'];
    return commands.some(cmd => message.trim().toLowerCase().startsWith(cmd));
  }

  /**
   * Process GitHub Copilot commands
   */
  async _processGitHubCommand(message) {
    const trimmedMessage = message.trim();
    const parts = trimmedMessage.split(/\s+/);
    const command = parts[0].toLowerCase();
    
    try {
      let result;
      
      switch (command) {
        case '/create-pr':
          result = await this._handleCreatePR(parts.slice(1).join(' '));
          break;
        case '/review-pr':
          result = await this._handleReviewPR(parts.slice(1).join(' '));
          break;
        case '/fix-issue':
          result = await this._handleFixIssue(parts.slice(1).join(' '));
          break;
        default:
          throw new Error(`Unknown GitHub command: ${command}`);
      }
      
      return {
        input: message,
        output: result.message,
        type: 'github-command',
        command: command,
        data: result.data,
        config: this.langChainConfig
      };
    } catch (error) {
      return {
        input: message,
        output: `Error executing GitHub command: ${error.message}`,
        type: 'github-command-error',
        command: command,
        error: error.message,
        config: this.langChainConfig
      };
    }
  }

  /**
   * Handle /create-pr command
   */
  async _handleCreatePR(args) {
    if (!this.langChainConfig.githubToken) {
      throw new Error('GitHub token not configured. Set githubToken in configureLangChain().');
    }
    
    // Parse arguments: /create-pr <title> | <body> | <base> | <head>
    const argParts = args.split('|').map(p => p.trim());
    const title = argParts[0] || 'New Pull Request';
    const body = argParts[1] || 'Pull request created via SyzyChat';
    const base = argParts[2] || 'main';
    const head = argParts[3];
    
    if (!head) {
      throw new Error('Branch name (head) is required. Usage: /create-pr <title> | <body> | <base> | <head>');
    }
    
    const result = await this._createPullRequest({
      title,
      body,
      base,
      head
    });
    
    return {
      message: `✅ Pull request created successfully!\n\nTitle: ${title}\nURL: ${result.html_url}\nNumber: #${result.number}`,
      data: result
    };
  }

  /**
   * Handle /review-pr command
   */
  async _handleReviewPR(args) {
    if (!this.langChainConfig.githubToken) {
      throw new Error('GitHub token not configured. Set githubToken in configureLangChain().');
    }
    
    // Parse arguments: /review-pr <pr_number> | <comment>
    const argParts = args.split('|').map(p => p.trim());
    const prNumber = parseInt(argParts[0]);
    const comment = argParts[1] || 'Review completed via SyzyChat';
    
    if (!prNumber || isNaN(prNumber)) {
      throw new Error('Valid PR number is required. Usage: /review-pr <pr_number> | <comment>');
    }
    
    const result = await this._reviewPullRequest(prNumber, comment);
    
    return {
      message: `✅ Review submitted for PR #${prNumber}!\n\nComment: ${comment}\nReview ID: ${result.id}`,
      data: result
    };
  }

  /**
   * Handle /fix-issue command
   */
  async _handleFixIssue(args) {
    if (!this.langChainConfig.githubToken) {
      throw new Error('GitHub token not configured. Set githubToken in configureLangChain().');
    }
    
    // Parse arguments: /fix-issue <issue_number> | <comment>
    const argParts = args.split('|').map(p => p.trim());
    const issueNumber = parseInt(argParts[0]);
    const comment = argParts[1] || 'Working on fixing this issue via SyzyChat';
    
    if (!issueNumber || isNaN(issueNumber)) {
      throw new Error('Valid issue number is required. Usage: /fix-issue <issue_number> | <comment>');
    }
    
    const result = await this._commentOnIssue(issueNumber, comment);
    
    return {
      message: `✅ Comment added to issue #${issueNumber}!\n\nComment: ${comment}\nComment ID: ${result.id}`,
      data: result
    };
  }

  /**
   * Create a pull request on GitHub
   */
  async _createPullRequest(params) {
    const { title, body, base, head } = params;
    const { githubToken, githubOwner, githubRepo } = this.langChainConfig;
    
    if (!githubOwner || !githubRepo) {
      throw new Error('GitHub owner and repo must be configured.');
    }
    
    const url = `https://api.github.com/repos/${githubOwner}/${githubRepo}/pulls`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `token ${githubToken}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title,
        body,
        base,
        head
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `GitHub API error: ${response.status}`);
    }
    
    return await response.json();
  }

  /**
   * Review a pull request on GitHub
   */
  async _reviewPullRequest(prNumber, comment) {
    const { githubToken, githubOwner, githubRepo } = this.langChainConfig;
    
    if (!githubOwner || !githubRepo) {
      throw new Error('GitHub owner and repo must be configured.');
    }
    
    const url = `https://api.github.com/repos/${githubOwner}/${githubRepo}/pulls/${prNumber}/reviews`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `token ${githubToken}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        body: comment,
        event: 'COMMENT'
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `GitHub API error: ${response.status}`);
    }
    
    return await response.json();
  }

  /**
   * Comment on a GitHub issue
   */
  async _commentOnIssue(issueNumber, comment) {
    const { githubToken, githubOwner, githubRepo } = this.langChainConfig;
    
    if (!githubOwner || !githubRepo) {
      throw new Error('GitHub owner and repo must be configured.');
    }
    
    const url = `https://api.github.com/repos/${githubOwner}/${githubRepo}/issues/${issueNumber}/comments`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `token ${githubToken}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        body: comment
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `GitHub API error: ${response.status}`);
    }
    
    return await response.json();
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

    const wrapper = document.createElement('div');
    wrapper.className = 'syzychat-markdown-content';
    
    // Extract and process Mermaid diagrams if enabled
    if (this.options.enableMermaid && content.includes('```mermaid')) {
      content = this._processMermaidInMarkdown(content, wrapper);
    }
    
    // Use marked library if available, otherwise fallback to basic transformations
    if (typeof marked !== 'undefined') {
      try {
        wrapper.innerHTML = marked.parse(content);
      } catch (error) {
        console.warn('Error parsing markdown with marked library:', error);
        // Fallback to basic transformations
        wrapper.innerHTML = this._basicMarkdownTransform(content);
      }
    } else {
      // Fallback to basic markdown transformations
      wrapper.innerHTML = this._basicMarkdownTransform(content);
    }
    
    // Render any Mermaid diagrams that were embedded
    if (this.options.enableMermaid && typeof mermaid !== 'undefined') {
      setTimeout(() => {
        const mermaidElements = wrapper.querySelectorAll('.mermaid');
        if (mermaidElements.length > 0) {
          mermaid.run({ nodes: mermaidElements });
        }
      }, 0);
    }
    
    return wrapper;
  }

  /**
   * Process Mermaid diagrams within Markdown content
   */
  _processMermaidInMarkdown(content, wrapper) {
    // Replace ```mermaid blocks with properly formatted divs
    return content.replace(/```mermaid\n([\s\S]*?)\n```/g, (match, diagram) => {
      // Return a placeholder that will be replaced by marked
      const cleanDiagram = diagram.trim();
      const diagramId = `mermaid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      return `\n<div class="mermaid" id="${diagramId}">\n${cleanDiagram}\n</div>\n`;
    });
  }

  /**
   * Basic markdown transformations (fallback)
   */
  _basicMarkdownTransform(content) {
    return content
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      .replace(/`(.*?)`/gim, '<code>$1</code>')
      .replace(/```([\s\S]*?)```/gim, '<pre><code>$1</code></pre>')
      .replace(/\n/g, '<br>');
  }

  /**
   * Render Mermaid diagrams
   */
  renderMermaid(content) {
    if (!this.options.enableMermaid) {
      return content;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'syzychat-mermaid-content';
    
    // Use Mermaid library if available
    if (typeof mermaid !== 'undefined') {
      try {
        // Create a unique ID for the diagram
        const diagramId = `mermaid-diagram-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const diagramDiv = document.createElement('div');
        diagramDiv.className = 'mermaid';
        diagramDiv.id = diagramId;
        diagramDiv.textContent = content.trim();
        wrapper.appendChild(diagramDiv);
        
        // Queue for rendering using modern API
        setTimeout(() => {
          try {
            mermaid.run({ nodes: [diagramDiv] }).catch(error => {
              console.warn('Error rendering Mermaid diagram:', error);
              diagramDiv.innerHTML = `<pre style="color: red; border: 1px solid red; padding: 10px; border-radius: 4px;">Mermaid Error: ${error.message}\n\n${content}</pre>`;
            });
          } catch (error) {
            console.warn('Error calling mermaid.run:', error);
            diagramDiv.innerHTML = `<pre style="color: red; border: 1px solid red; padding: 10px; border-radius: 4px;">Mermaid Error: ${error.message}\n\n${content}</pre>`;
          }
        }, 0);
      } catch (error) {
        console.warn('Error initializing Mermaid diagram:', error);
        wrapper.innerHTML = `<pre style="color: red; border: 1px solid red; padding: 10px; border-radius: 4px;">Mermaid Error: ${error.message}\n\n${content}</pre>`;
      }
    } else {
      wrapper.innerHTML = `<pre style="color: orange; border: 1px solid orange; padding: 10px; border-radius: 4px;">Mermaid library not available. Please include Mermaid.js to render diagrams.\n\n${content}</pre>`;
    }
    
    return wrapper;
  }

  /**
   * Render electronic schematics
   */
  renderSchematic(content) {
    if (!this.options.enableSchematic) {
      return content;
    }

    // Electronic schematic rendering placeholder
    const wrapper = document.createElement('div');
    wrapper.className = 'syzychat-schematic-content';
    wrapper.setAttribute('data-schematic', content);
    
    // Parse the schematic description and create a visual representation
    const svg = this._createSchematicSVG(content);
    wrapper.appendChild(svg);
    
    // In a real implementation, this would use a circuit diagram library
    console.log('Electronic schematic queued for rendering');
    
    return wrapper;
  }

  /**
   * Create SVG representation of schematic (internal helper)
   */
  _createSchematicSVG(content) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '600');
    svg.setAttribute('height', '400');
    svg.setAttribute('viewBox', '0 0 600 400');
    svg.style.border = '1px solid #ccc';
    svg.style.background = '#ffffff';

    // Parse simple schematic syntax
    const lines = content.trim().split('\n');
    let y = 50;
    const components = [];

    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#')) {
        return; // Skip empty lines and comments
      }

      // Parse component definitions: TYPE name [params]
      const match = trimmed.match(/^(\w+)\s+(\w+)(?:\s+(.*))?$/);
      if (match) {
        const [, type, name, params] = match;
        components.push({ type: type.toUpperCase(), name, params, y });
        y += 80;
      }
    });

    // Render components
    let x = 50;
    components.forEach((comp, idx) => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      
      switch (comp.type) {
        case 'RESISTOR':
        case 'R':
          this._drawResistor(g, x, comp.y, comp.name, comp.params);
          break;
        case 'CAPACITOR':
        case 'C':
          this._drawCapacitor(g, x, comp.y, comp.name, comp.params);
          break;
        case 'INDUCTOR':
        case 'L':
          this._drawInductor(g, x, comp.y, comp.name, comp.params);
          break;
        case 'LED':
          this._drawLED(g, x, comp.y, comp.name, comp.params);
          break;
        case 'BATTERY':
        case 'V':
          this._drawBattery(g, x, comp.y, comp.name, comp.params);
          break;
        case 'GROUND':
        case 'GND':
          this._drawGround(g, x, comp.y, comp.name);
          break;
        default:
          this._drawGenericComponent(g, x, comp.y, comp.name, comp.type);
      }
      
      svg.appendChild(g);
      x += 150;
      if (x > 500) {
        x = 50;
      }
    });

    // Add title
    const title = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    title.setAttribute('x', '300');
    title.setAttribute('y', '20');
    title.setAttribute('text-anchor', 'middle');
    title.setAttribute('font-family', 'Arial, sans-serif');
    title.setAttribute('font-size', '14');
    title.setAttribute('font-weight', 'bold');
    title.textContent = 'Electronic Schematic';
    svg.appendChild(title);

    return svg;
  }

  _drawResistor(g, x, y, name, params) {
    // Draw resistor symbol (zigzag)
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const d = `M ${x} ${y} L ${x+10} ${y} L ${x+15} ${y-8} L ${x+25} ${y+8} L ${x+35} ${y-8} L ${x+45} ${y+8} L ${x+55} ${y-8} L ${x+65} ${y} L ${x+75} ${y}`;
    path.setAttribute('d', d);
    path.setAttribute('stroke', '#000');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('fill', 'none');
    g.appendChild(path);

    // Add label
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', x + 37);
    text.setAttribute('y', y + 20);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', '12');
    text.textContent = `${name}${params ? ' ' + params : ''}`;
    g.appendChild(text);
  }

  _drawCapacitor(g, x, y, name, params) {
    // Draw capacitor symbol (two parallel lines)
    const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line1.setAttribute('x1', x);
    line1.setAttribute('y1', y);
    line1.setAttribute('x2', x + 30);
    line1.setAttribute('y2', y);
    line1.setAttribute('stroke', '#000');
    line1.setAttribute('stroke-width', '2');
    g.appendChild(line1);

    const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line2.setAttribute('x1', x + 35);
    line2.setAttribute('y1', y - 15);
    line2.setAttribute('x2', x + 35);
    line2.setAttribute('y2', y + 15);
    line2.setAttribute('stroke', '#000');
    line2.setAttribute('stroke-width', '2');
    g.appendChild(line2);

    const line3 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line3.setAttribute('x1', x + 40);
    line3.setAttribute('y1', y - 15);
    line3.setAttribute('x2', x + 40);
    line3.setAttribute('y2', y + 15);
    line3.setAttribute('stroke', '#000');
    line3.setAttribute('stroke-width', '2');
    g.appendChild(line3);

    const line4 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line4.setAttribute('x1', x + 40);
    line4.setAttribute('y1', y);
    line4.setAttribute('x2', x + 75);
    line4.setAttribute('y2', y);
    line4.setAttribute('stroke', '#000');
    line4.setAttribute('stroke-width', '2');
    g.appendChild(line4);

    // Add label
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', x + 37);
    text.setAttribute('y', y + 30);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', '12');
    text.textContent = `${name}${params ? ' ' + params : ''}`;
    g.appendChild(text);
  }

  _drawInductor(g, x, y, name, params) {
    // Draw inductor symbol (coil/loops)
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const d = `M ${x} ${y} L ${x+10} ${y} 
               C ${x+15} ${y-10}, ${x+20} ${y-10}, ${x+25} ${y}
               C ${x+30} ${y+10}, ${x+35} ${y+10}, ${x+40} ${y}
               C ${x+45} ${y-10}, ${x+50} ${y-10}, ${x+55} ${y}
               L ${x+65} ${y}`;
    path.setAttribute('d', d);
    path.setAttribute('stroke', '#000');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('fill', 'none');
    g.appendChild(path);

    // Add label
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', x + 32);
    text.setAttribute('y', y + 25);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', '12');
    text.textContent = `${name}${params ? ' ' + params : ''}`;
    g.appendChild(text);
  }

  _drawLED(g, x, y, name, params) {
    // Draw LED symbol (diode with arrows)
    const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line1.setAttribute('x1', x);
    line1.setAttribute('y1', y);
    line1.setAttribute('x2', x + 25);
    line1.setAttribute('y2', y);
    line1.setAttribute('stroke', '#000');
    line1.setAttribute('stroke-width', '2');
    g.appendChild(line1);

    // Triangle (diode)
    const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    polygon.setAttribute('points', `${x+25},${y-10} ${x+25},${y+10} ${x+40},${y}`);
    polygon.setAttribute('stroke', '#000');
    polygon.setAttribute('stroke-width', '2');
    polygon.setAttribute('fill', 'none');
    g.appendChild(polygon);

    // Vertical line
    const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line2.setAttribute('x1', x + 40);
    line2.setAttribute('y1', y - 10);
    line2.setAttribute('x2', x + 40);
    line2.setAttribute('y2', y + 10);
    line2.setAttribute('stroke', '#000');
    line2.setAttribute('stroke-width', '2');
    g.appendChild(line2);

    const line3 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line3.setAttribute('x1', x + 40);
    line3.setAttribute('y1', y);
    line3.setAttribute('x2', x + 65);
    line3.setAttribute('y2', y);
    line3.setAttribute('stroke', '#000');
    line3.setAttribute('stroke-width', '2');
    g.appendChild(line3);

    // Light arrows
    const arrow1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    arrow1.setAttribute('d', `M ${x+35} ${y-15} L ${x+40} ${y-20} L ${x+38} ${y-18}`);
    arrow1.setAttribute('stroke', '#FFA500');
    arrow1.setAttribute('stroke-width', '1.5');
    arrow1.setAttribute('fill', 'none');
    g.appendChild(arrow1);

    const arrow2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    arrow2.setAttribute('d', `M ${x+40} ${y-15} L ${x+45} ${y-20} L ${x+43} ${y-18}`);
    arrow2.setAttribute('stroke', '#FFA500');
    arrow2.setAttribute('stroke-width', '1.5');
    arrow2.setAttribute('fill', 'none');
    g.appendChild(arrow2);

    // Add label
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', x + 32);
    text.setAttribute('y', y + 25);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', '12');
    text.textContent = `${name}${params ? ' ' + params : ''}`;
    g.appendChild(text);
  }

  _drawBattery(g, x, y, name, params) {
    // Draw battery symbol
    const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line1.setAttribute('x1', x);
    line1.setAttribute('y1', y);
    line1.setAttribute('x2', x + 25);
    line1.setAttribute('y2', y);
    line1.setAttribute('stroke', '#000');
    line1.setAttribute('stroke-width', '2');
    g.appendChild(line1);

    // Short line (negative)
    const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line2.setAttribute('x1', x + 25);
    line2.setAttribute('y1', y - 8);
    line2.setAttribute('x2', x + 25);
    line2.setAttribute('y2', y + 8);
    line2.setAttribute('stroke', '#000');
    line2.setAttribute('stroke-width', '2');
    g.appendChild(line2);

    // Long line (positive)
    const line3 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line3.setAttribute('x1', x + 35);
    line3.setAttribute('y1', y - 15);
    line3.setAttribute('x2', x + 35);
    line3.setAttribute('y2', y + 15);
    line3.setAttribute('stroke', '#000');
    line3.setAttribute('stroke-width', '2');
    g.appendChild(line3);

    const line4 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line4.setAttribute('x1', x + 35);
    line4.setAttribute('y1', y);
    line4.setAttribute('x2', x + 60);
    line4.setAttribute('y2', y);
    line4.setAttribute('stroke', '#000');
    line4.setAttribute('stroke-width', '2');
    g.appendChild(line4);

    // Add +/- symbols
    const plusText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    plusText.setAttribute('x', x + 35);
    plusText.setAttribute('y', y - 20);
    plusText.setAttribute('text-anchor', 'middle');
    plusText.setAttribute('font-size', '14');
    plusText.setAttribute('font-weight', 'bold');
    plusText.textContent = '+';
    g.appendChild(plusText);

    const minusText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    minusText.setAttribute('x', x + 25);
    minusText.setAttribute('y', y - 15);
    minusText.setAttribute('text-anchor', 'middle');
    minusText.setAttribute('font-size', '14');
    minusText.setAttribute('font-weight', 'bold');
    minusText.textContent = '-';
    g.appendChild(minusText);

    // Add label
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', x + 30);
    text.setAttribute('y', y + 30);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', '12');
    text.textContent = `${name}${params ? ' ' + params : ''}`;
    g.appendChild(text);
  }

  _drawGround(g, x, y, name) {
    // Draw ground symbol
    const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line1.setAttribute('x1', x + 30);
    line1.setAttribute('y1', y - 20);
    line1.setAttribute('x2', x + 30);
    line1.setAttribute('y2', y);
    line1.setAttribute('stroke', '#000');
    line1.setAttribute('stroke-width', '2');
    g.appendChild(line1);

    const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line2.setAttribute('x1', x + 10);
    line2.setAttribute('y1', y);
    line2.setAttribute('x2', x + 50);
    line2.setAttribute('y2', y);
    line2.setAttribute('stroke', '#000');
    line2.setAttribute('stroke-width', '2');
    g.appendChild(line2);

    const line3 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line3.setAttribute('x1', x + 15);
    line3.setAttribute('y1', y + 5);
    line3.setAttribute('x2', x + 45);
    line3.setAttribute('y2', y + 5);
    line3.setAttribute('stroke', '#000');
    line3.setAttribute('stroke-width', '2');
    g.appendChild(line3);

    const line4 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line4.setAttribute('x1', x + 20);
    line4.setAttribute('y1', y + 10);
    line4.setAttribute('x2', x + 40);
    line4.setAttribute('y2', y + 10);
    line4.setAttribute('stroke', '#000');
    line4.setAttribute('stroke-width', '2');
    g.appendChild(line4);

    // Add label
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', x + 30);
    text.setAttribute('y', y + 25);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', '12');
    text.textContent = name || 'GND';
    g.appendChild(text);
  }

  _drawGenericComponent(g, x, y, name, type) {
    // Draw a generic component as a rectangle
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('x', x + 10);
    rect.setAttribute('y', y - 15);
    rect.setAttribute('width', '50');
    rect.setAttribute('height', '30');
    rect.setAttribute('stroke', '#000');
    rect.setAttribute('stroke-width', '2');
    rect.setAttribute('fill', '#f0f0f0');
    g.appendChild(rect);

    // Connection lines
    const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line1.setAttribute('x1', x);
    line1.setAttribute('y1', y);
    line1.setAttribute('x2', x + 10);
    line1.setAttribute('y2', y);
    line1.setAttribute('stroke', '#000');
    line1.setAttribute('stroke-width', '2');
    g.appendChild(line1);

    const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line2.setAttribute('x1', x + 60);
    line2.setAttribute('y1', y);
    line2.setAttribute('x2', x + 70);
    line2.setAttribute('y2', y);
    line2.setAttribute('stroke', '#000');
    line2.setAttribute('stroke-width', '2');
    g.appendChild(line2);

    // Type label inside rectangle
    const typeText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    typeText.setAttribute('x', x + 35);
    typeText.setAttribute('y', y + 5);
    typeText.setAttribute('text-anchor', 'middle');
    typeText.setAttribute('font-size', '10');
    typeText.setAttribute('font-weight', 'bold');
    typeText.textContent = type;
    g.appendChild(typeText);

    // Name label below
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', x + 35);
    text.setAttribute('y', y + 30);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', '12');
    text.textContent = name;
    g.appendChild(text);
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
      case 'schematic':
        return this.renderSchematic(processed);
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
   * Create a new RAG conversation
   */
  createConversation(name, options = {}) {
    if (!this.options.enableRAG) {
      throw new Error('RAG not enabled. Set enableRAG: true in options.');
    }

    const id = options.id || `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const conversation = {
      id,
      name: name || `Conversation ${this.conversations.size + 1}`,
      created: new Date().toISOString(),
      messages: [],
      context: [],
      metadata: options.metadata || {}
    };

    this.conversations.set(id, conversation);
    
    if (!this.currentConversationId) {
      this.currentConversationId = id;
    }

    console.log(`Created conversation: ${name} (${id})`);
    return conversation;
  }

  /**
   * Switch to a different conversation
   */
  switchConversation(conversationId) {
    if (!this.conversations.has(conversationId)) {
      throw new Error(`Conversation not found: ${conversationId}`);
    }

    this.currentConversationId = conversationId;
    console.log(`Switched to conversation: ${conversationId}`);
    return this.conversations.get(conversationId);
  }

  /**
   * Get current conversation
   */
  getCurrentConversation() {
    if (!this.currentConversationId) {
      return null;
    }
    return this.conversations.get(this.currentConversationId);
  }

  /**
   * List all conversations
   */
  listConversations() {
    return Array.from(this.conversations.values()).map(conv => ({
      id: conv.id,
      name: conv.name,
      created: conv.created,
      messageCount: conv.messages.length,
      contextCount: conv.context.length,
      metadata: conv.metadata
    }));
  }

  /**
   * Delete a conversation
   */
  deleteConversation(conversationId) {
    if (!this.conversations.has(conversationId)) {
      throw new Error(`Conversation not found: ${conversationId}`);
    }

    this.conversations.delete(conversationId);
    
    if (this.currentConversationId === conversationId) {
      const remainingConvs = Array.from(this.conversations.keys());
      this.currentConversationId = remainingConvs.length > 0 ? remainingConvs[0] : null;
    }

    console.log(`Deleted conversation: ${conversationId}`);
    return true;
  }

  /**
   * Add document to RAG knowledge base
   */
  addDocument(content, metadata = {}) {
    if (!this.options.enableRAG) {
      throw new Error('RAG not enabled. Set enableRAG: true in options.');
    }

    const doc = {
      id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      content,
      metadata: {
        ...metadata,
        added: new Date().toISOString()
      },
      embedding: this._generateEmbedding(content)
    };

    this.documentStore.push(doc);
    console.log(`Added document to knowledge base: ${doc.id}`);
    return doc;
  }

  /**
   * Simple embedding generation (TF-IDF-like approach)
   * In production, use a proper embedding model
   */
  _generateEmbedding(text) {
    const words = text.toLowerCase().split(/\W+/).filter(w => w.length > 2);
    const wordFreq = {};
    
    words.forEach(word => {
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    });

    return {
      words: Object.keys(wordFreq),
      freq: wordFreq,
      text: text.toLowerCase()
    };
  }

  /**
   * Calculate similarity between two embeddings
   */
  _calculateSimilarity(embedding1, embedding2) {
    // Simple word overlap similarity
    const words1 = new Set(embedding1.words);
    const words2 = new Set(embedding2.words);
    const intersection = new Set([...words1].filter(w => words2.has(w)));
    const union = new Set([...words1, ...words2]);
    
    if (union.size === 0) return 0;
    
    // Jaccard similarity
    const jaccardSim = intersection.size / union.size;
    
    // Also consider substring matching for better semantic search
    const text1 = embedding1.text;
    const text2 = embedding2.text;
    const substringMatch = text1.includes(text2) || text2.includes(text1) ? 0.3 : 0;
    
    return jaccardSim + substringMatch;
  }

  /**
   * Semantic search across documents
   */
  semanticSearch(query, options = {}) {
    if (!this.options.enableRAG) {
      throw new Error('RAG not enabled. Set enableRAG: true in options.');
    }

    const limit = options.limit || 5;
    const threshold = options.threshold || 0.1;
    const searchIn = options.searchIn || 'documents'; // 'documents', 'conversation', 'shared', 'all'

    const queryEmbedding = this._generateEmbedding(query);
    const results = [];

    // Search in documents
    if (searchIn === 'documents' || searchIn === 'all') {
      this.documentStore.forEach(doc => {
        const similarity = this._calculateSimilarity(queryEmbedding, doc.embedding);
        if (similarity >= threshold) {
          results.push({
            type: 'document',
            id: doc.id,
            content: doc.content,
            metadata: doc.metadata,
            similarity
          });
        }
      });
    }

    // Search in current conversation context
    if ((searchIn === 'conversation' || searchIn === 'all') && this.currentConversationId) {
      const conv = this.getCurrentConversation();
      if (conv) {
        conv.context.forEach(ctx => {
          const similarity = this._calculateSimilarity(queryEmbedding, ctx.embedding);
          if (similarity >= threshold) {
            results.push({
              type: 'conversation_context',
              conversationId: conv.id,
              content: ctx.content,
              metadata: ctx.metadata,
              similarity
            });
          }
        });
      }
    }

    // Search in shared context
    if (searchIn === 'shared' || searchIn === 'all') {
      this.sharedContext.forEach(ctx => {
        const similarity = this._calculateSimilarity(queryEmbedding, ctx.embedding);
        if (similarity >= threshold) {
          results.push({
            type: 'shared_context',
            content: ctx.content,
            metadata: ctx.metadata,
            similarity
          });
        }
      });
    }

    // Sort by similarity and limit
    results.sort((a, b) => b.similarity - a.similarity);
    return results.slice(0, limit);
  }

  /**
   * Add context to current conversation
   */
  addContextToConversation(content, metadata = {}) {
    const conv = this.getCurrentConversation();
    if (!conv) {
      throw new Error('No active conversation. Create or switch to a conversation first.');
    }

    const context = {
      id: `ctx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      content,
      metadata: {
        ...metadata,
        added: new Date().toISOString()
      },
      embedding: this._generateEmbedding(content)
    };

    conv.context.push(context);
    console.log(`Added context to conversation ${conv.id}`);
    return context;
  }

  /**
   * Add context to shared context pool (accessible by all conversations)
   */
  addSharedContext(content, metadata = {}) {
    if (!this.options.enableRAG) {
      throw new Error('RAG not enabled. Set enableRAG: true in options.');
    }

    const context = {
      id: `shared_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      content,
      metadata: {
        ...metadata,
        added: new Date().toISOString()
      },
      embedding: this._generateEmbedding(content)
    };

    this.sharedContext.push(context);
    console.log('Added shared context');
    return context;
  }

  /**
   * Share context from one conversation to another
   */
  shareContextBetweenConversations(fromConvId, toConvId, contextId) {
    const fromConv = this.conversations.get(fromConvId);
    const toConv = this.conversations.get(toConvId);

    if (!fromConv || !toConv) {
      throw new Error('One or both conversations not found');
    }

    const context = fromConv.context.find(ctx => ctx.id === contextId);
    if (!context) {
      throw new Error('Context not found in source conversation');
    }

    // Create a copy with reference to original
    const sharedContext = {
      ...context,
      id: `ctx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      metadata: {
        ...context.metadata,
        sharedFrom: fromConvId,
        sharedAt: new Date().toISOString()
      }
    };

    toConv.context.push(sharedContext);
    console.log(`Shared context from ${fromConvId} to ${toConvId}`);
    return sharedContext;
  }

  /**
   * Send RAG-enhanced message (with context retrieval)
   */
  async sendRAGMessage(message, options = {}) {
    if (!this.options.enableRAG) {
      throw new Error('RAG not enabled. Set enableRAG: true in options.');
    }

    const conv = this.getCurrentConversation();
    if (!conv) {
      throw new Error('No active conversation. Create or switch to a conversation first.');
    }

    // Perform semantic search to retrieve relevant context
    const retrievalOptions = {
      limit: options.contextLimit || 3,
      threshold: options.contextThreshold || 0.1,
      searchIn: options.searchIn || 'all'
    };
    
    const relevantContext = this.semanticSearch(message, retrievalOptions);

    // Build enhanced message with context
    let enhancedMessage = message;
    if (relevantContext.length > 0 && options.includeContext !== false) {
      const contextText = relevantContext
        .map(ctx => `Context: ${ctx.content}`)
        .join('\n');
      enhancedMessage = `${contextText}\n\nQuery: ${message}`;
    }

    // Store the message in conversation
    const messageRecord = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      content: message,
      enhanced: enhancedMessage,
      retrievedContext: relevantContext,
      timestamp: new Date().toISOString(),
      metadata: options.metadata || {}
    };

    conv.messages.push(messageRecord);

    // Send to AI if requested
    if (options.sendToAI && this.options.openRouterApiKey) {
      const aiResponse = await this.sendToOpenRouter(enhancedMessage, {
        ...options,
        conversationId: conv.id
      });

      // Store AI response
      const responseRecord = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        content: aiResponse.message,
        isAIResponse: true,
        timestamp: new Date().toISOString(),
        inReplyTo: messageRecord.id
      };

      conv.messages.push(responseRecord);

      return {
        message: messageRecord,
        response: responseRecord,
        context: relevantContext
      };
    }

    return {
      message: messageRecord,
      context: relevantContext
    };
  }

  /**
   * Get conversation history with context
   */
  getConversationHistory(conversationId = null) {
    const convId = conversationId || this.currentConversationId;
    if (!convId) {
      throw new Error('No conversation specified or active');
    }

    const conv = this.conversations.get(convId);
    if (!conv) {
      throw new Error(`Conversation not found: ${convId}`);
    }

    return {
      id: conv.id,
      name: conv.name,
      created: conv.created,
      messages: conv.messages,
      context: conv.context,
      metadata: conv.metadata
    };
  }

  /**
   * Toggle dark mode
   */
  toggleDarkMode() {
    this.options.darkMode = !this.options.darkMode;
    
    if (typeof document !== 'undefined') {
      document.body.classList.toggle('dark-mode', this.options.darkMode);
    }
    
    console.log(`Dark mode ${this.options.darkMode ? 'enabled' : 'disabled'}`);
    return this.options.darkMode;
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
      rag: this.options.enableRAG ? {
        enabled: true,
        conversations: this.conversations.size,
        currentConversation: this.currentConversationId,
        documents: this.documentStore.length,
        sharedContext: this.sharedContext.length
      } : 'not enabled',
      darkMode: this.options.enableDarkMode ? (this.options.darkMode ? 'enabled' : 'disabled') : 'not enabled',
      features: {
        emoji: this.options.enableEmoji,
        markdown: this.options.enableMarkdown,
        mermaid: this.options.enableMermaid,
        html: this.options.enableHTML,
        rag: this.options.enableRAG,
        schematic: this.options.enableSchematic,
        darkMode: this.options.enableDarkMode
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
