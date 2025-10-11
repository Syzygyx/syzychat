/**
 * SyzyChat - A comprehensive chat library
 * 
 * Features:
 * - Rocket.Chat integration
 * - GoldenLayout integration
 * - OpenRouter AI support
 * - LangChain.js support
 * - Emoji support
 * - HTML, Markdown, and Mermaid rendering
 */

/**
 * Base class for chat providers
 * Extensible framework for integrating various AI chat providers
 */
class ChatProvider {
  constructor(name, config = {}) {
    this.name = name;
    this.config = config;
  }

  /**
   * Send a message to the provider
   * @param {string} message - The message to send
   * @param {object} options - Provider-specific options
   * @returns {Promise<object>} Provider response
   */
  async sendMessage(message, options = {}) {
    throw new Error('sendMessage must be implemented by provider');
  }

  /**
   * Get available models for this provider
   * @returns {Promise<array>} List of available models
   */
  async getAvailableModels() {
    return [];
  }

  /**
   * Set the active model
   * @param {string} model - Model identifier
   */
  setModel(model) {
    this.config.model = model;
  }

  /**
   * Get the current model
   * @returns {string} Current model identifier
   */
  getModel() {
    return this.config.model;
  }
}

/**
 * OpenRouter AI Provider
 * Supports multiple AI models through OpenRouter API
 */
class OpenRouterProvider extends ChatProvider {
  constructor(config = {}) {
    super('OpenRouter', config);
    this.apiKey = config.apiKey || '';
    this.config.model = config.model || 'openai/gpt-3.5-turbo';
    this.config.apiUrl = config.apiUrl || 'https://openrouter.ai/api/v1/chat/completions';
  }

  /**
   * Get list of available OpenRouter models
   * @returns {array} List of available models
   */
  async getAvailableModels() {
    // Common OpenRouter models
    return [
      'openai/gpt-4',
      'openai/gpt-4-turbo',
      'openai/gpt-3.5-turbo',
      'anthropic/claude-3-opus',
      'anthropic/claude-3-sonnet',
      'anthropic/claude-2',
      'google/palm-2-chat-bison',
      'meta-llama/llama-2-70b-chat',
      'mistralai/mistral-7b-instruct',
      'cohere/command',
      'perplexity/pplx-70b-online'
    ];
  }

  /**
   * Send a message to OpenRouter AI
   * @param {string} message - The message to send
   * @param {object} options - Additional options (temperature, max_tokens, etc.)
   * @returns {Promise<object>} AI response
   */
  async sendMessage(message, options = {}) {
    if (!this.apiKey) {
      throw new Error('OpenRouter API key not configured');
    }

    const model = options.model || this.config.model;
    
    console.log(`Sending message to OpenRouter AI (${model})...`);
    
    // This is a placeholder for actual OpenRouter API integration
    // In production, this would make a real HTTP request
    const response = {
      provider: this.name,
      message: `AI Response from ${model} to: ${message}`,
      model: model,
      timestamp: new Date().toISOString()
    };

    return response;
  }
}

class SyzyChat {
  constructor(options = {}) {
    this.options = {
      rocketChatUrl: options.rocketChatUrl || '',
      openRouterApiKey: options.openRouterApiKey || '',
      defaultProvider: options.defaultProvider || 'openrouter',
      defaultModel: options.defaultModel || 'openai/gpt-3.5-turbo',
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
    this.messageHandlers = [];
    this.renderHandlers = {
      html: this.renderHTML.bind(this),
      markdown: this.renderMarkdown.bind(this),
      mermaid: this.renderMermaid.bind(this),
      emoji: this.renderEmoji.bind(this)
    };

    // Initialize provider framework
    this.providers = {};
    this.activeProvider = null;

    // Register OpenRouter provider if API key is provided
    if (this.options.openRouterApiKey) {
      this.registerProvider('openrouter', new OpenRouterProvider({
        apiKey: this.options.openRouterApiKey,
        model: this.options.defaultModel
      }));
      this.setActiveProvider('openrouter');
    }
  }

  /**
   * Register a chat provider
   * @param {string} name - Provider name
   * @param {ChatProvider} provider - Provider instance
   */
  registerProvider(name, provider) {
    if (!(provider instanceof ChatProvider)) {
      throw new Error('Provider must extend ChatProvider class');
    }
    this.providers[name] = provider;
    console.log(`Provider '${name}' registered`);
    return this;
  }

  /**
   * Set the active chat provider
   * @param {string} name - Provider name
   */
  setActiveProvider(name) {
    if (!this.providers[name]) {
      throw new Error(`Provider '${name}' not found. Register it first.`);
    }
    this.activeProvider = this.providers[name];
    console.log(`Active provider set to '${name}'`);
    return this;
  }

  /**
   * Get the active provider
   * @returns {ChatProvider|null} Active provider instance
   */
  getActiveProvider() {
    return this.activeProvider;
  }

  /**
   * Get all registered providers
   * @returns {object} Map of provider names to instances
   */
  getProviders() {
    return this.providers;
  }

  /**
   * Get available models for the active provider
   * @returns {Promise<array>} List of available models
   */
  async getAvailableModels() {
    if (!this.activeProvider) {
      throw new Error('No active provider set');
    }
    return await this.activeProvider.getAvailableModels();
  }

  /**
   * Set the model for the active provider
   * @param {string} model - Model identifier
   */
  setModel(model) {
    if (!this.activeProvider) {
      throw new Error('No active provider set');
    }
    this.activeProvider.setModel(model);
    console.log(`Model set to '${model}'`);
    return this;
  }

  /**
   * Get the current model from the active provider
   * @returns {string} Current model identifier
   */
  getModel() {
    if (!this.activeProvider) {
      return null;
    }
    return this.activeProvider.getModel();
  }

  /**
   * Initialize the chat library
   */
  async initialize() {
    console.log('Initializing SyzyChat...');
    
    if (this.options.rocketChatUrl) {
      await this.initializeRocketChat();
    }

    if (this.options.goldenLayoutConfig.container) {
      this.initializeGoldenLayout();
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
   * Send a message to OpenRouter AI
   * @deprecated Use sendToProvider() or the provider framework directly
   */
  async sendToOpenRouter(message, options = {}) {
    const provider = this.providers['openrouter'];
    if (!provider) {
      throw new Error('OpenRouter provider not registered. Provide an API key in constructor.');
    }
    return await provider.sendMessage(message, options);
  }

  /**
   * Send a message using the active provider
   * @param {string} message - The message to send
   * @param {object} options - Provider-specific options
   * @returns {Promise<object>} Provider response
   */
  async sendToProvider(message, options = {}) {
    if (!this.activeProvider) {
      throw new Error('No active provider set. Register and set a provider first.');
    }
    return await this.activeProvider.sendMessage(message, options);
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

    // Send to AI provider if requested
    if (options.sendToAI) {
      if (this.activeProvider) {
        const aiResponse = await this.sendToProvider(message, options);
        return aiResponse;
      } else if (this.options.openRouterApiKey) {
        // Backward compatibility
        const aiResponse = await this.sendToOpenRouter(message, options);
        return aiResponse;
      } else {
        throw new Error('No AI provider configured');
      }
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
    const providerNames = Object.keys(this.providers);
    return {
      rocketChat: this.rocketChatClient ? 'connected' : 'not configured',
      goldenLayout: this.goldenLayout ? 'initialized' : 'not configured',
      langChain: this.langChainConfig ? 'configured' : 'not configured',
      openRouter: this.options.openRouterApiKey ? 'configured' : 'not configured',
      providers: {
        registered: providerNames,
        active: this.activeProvider ? this.activeProvider.name : null,
        currentModel: this.activeProvider ? this.activeProvider.getModel() : null
      },
      features: {
        emoji: this.options.enableEmoji,
        markdown: this.options.enableMarkdown,
        mermaid: this.options.enableMermaid,
        html: this.options.enableHTML
      }
    };
  }
}

// Export for Node.js and browser environments
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SyzyChat;
  module.exports.ChatProvider = ChatProvider;
  module.exports.OpenRouterProvider = OpenRouterProvider;
}

if (typeof window !== 'undefined') {
  window.SyzyChat = SyzyChat;
  window.ChatProvider = ChatProvider;
  window.OpenRouterProvider = OpenRouterProvider;
}
