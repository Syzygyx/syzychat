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

class SyzyChat {
  constructor(options = {}) {
    this.options = {
      rocketChatUrl: options.rocketChatUrl || '',
      openRouterApiKey: options.openRouterApiKey || '',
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
   */
  async sendToOpenRouter(message, options = {}) {
    if (!this.options.openRouterApiKey) {
      throw new Error('OpenRouter API key not configured');
    }

    console.log('Sending message to OpenRouter AI...');
    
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
    return {
      rocketChat: this.rocketChatClient ? 'connected' : 'not configured',
      goldenLayout: this.goldenLayout ? 'initialized' : 'not configured',
      langChain: this.langChainConfig ? 'configured' : 'not configured',
      openRouter: this.options.openRouterApiKey ? 'configured' : 'not configured',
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
}

if (typeof window !== 'undefined') {
  window.SyzyChat = SyzyChat;
}
