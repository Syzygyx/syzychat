/**
 * Simple SyzyChat Enhancements
 * 
 * This file contains simplified general improvements to SyzyChat
 */

/**
 * Enhanced Configuration Manager
 */
class SimpleConfigManager {
  constructor() {
    this.config = new Map();
    this.validators = new Map();
  }

  set(key, value) {
    this.config.set(key, value);
    return this;
  }

  get(key, fallback = null) {
    return this.config.has(key) ? this.config.get(key) : fallback;
  }

  registerValidator(key, validator) {
    this.validators.set(key, validator);
  }

  validate(key, value) {
    if (this.validators.has(key)) {
      return this.validators.get(key)(value);
    }
    return { valid: true };
  }
}

/**
 * Simple Event System
 */
class SimpleEventEmitter {
  constructor() {
    this.events = new Map();
  }

  on(event, listener) {
    if (!this.events.has(event)) {
      this.events.set(event, []);
    }
    this.events.get(event).push(listener);
    return this;
  }

  off(event, listener) {
    if (!this.events.has(event)) return this;
    const listeners = this.events.get(event);
    const index = listeners.indexOf(listener);
    if (index !== -1) {
      listeners.splice(index, 1);
    }
    return this;
  }

  emit(event, ...args) {
    if (!this.events.has(event)) return false;
    this.events.get(event).forEach(listener => {
      try {
        listener(...args);
      } catch (error) {
        console.error(`Error in event listener for ${event}:`, error);
      }
    });
    return true;
  }
}

/**
 * Simple Error Handler
 */
class SimpleErrorHandler {
  constructor(options = {}) {
    this.options = {
      retryAttempts: 3,
      retryDelay: 1000,
      ...options
    };
  }

  async handle(error, context = {}, retryFn = null) {
    console.error(`Error in ${context.operation || 'unknown'}:`, error);
    
    if (retryFn && this.options.retryAttempts > 0) {
      for (let i = 0; i < this.options.retryAttempts; i++) {
        try {
          await this.delay(this.options.retryDelay);
          return await retryFn();
        } catch (retryError) {
          if (i === this.options.retryAttempts - 1) {
            throw retryError;
          }
        }
      }
    }
    
    throw error;
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * Simple Message Manager
 */
class SimpleMessageManager {
  constructor(options = {}) {
    this.messages = [];
    this.maxMessages = options.maxMessages || 1000;
  }

  addMessage(message) {
    const messageObj = {
      id: Date.now() + Math.random(),
      timestamp: new Date().toISOString(),
      ...message
    };
    
    this.messages.push(messageObj);
    
    if (this.messages.length > this.maxMessages) {
      this.messages = this.messages.slice(-this.maxMessages);
    }
    
    return messageObj;
  }

  getMessages(filter = {}) {
    let filtered = this.messages;
    
    Object.entries(filter).forEach(([key, value]) => {
      filtered = filtered.filter(msg => msg[key] === value);
    });
    
    return filtered;
  }

  clear() {
    this.messages = [];
  }

  export(format = 'json') {
    if (format === 'json') {
      return JSON.stringify(this.messages, null, 2);
    }
    return this.messages;
  }
}

/**
 * Simple API Client
 */
class SimpleAPIClient {
  constructor(options = {}) {
    this.baseURL = options.baseURL || '';
    this.timeout = options.timeout || 30000;
    this.headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };
  }

  async request(method, url, data = null) {
    const config = {
      method,
      url: this.baseURL + url,
      headers: this.headers,
      timeout: this.timeout
    };

    if (data) {
      config.body = JSON.stringify(data);
    }

    const response = await fetch(config.url, {
      method: config.method,
      headers: config.headers,
      body: config.body,
      signal: AbortSignal.timeout(config.timeout)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  }

  get(url) {
    return this.request('GET', url);
  }

  post(url, data) {
    return this.request('POST', url, data);
  }
}

/**
 * Enhanced SyzyChat with simple improvements
 */
class EnhancedSyzyChat {
  constructor(options = {}) {
    // Initialize enhanced components
    this.configManager = new SimpleConfigManager();
    this.eventEmitter = new SimpleEventEmitter();
    this.errorHandler = new SimpleErrorHandler(options.errorHandler);
    this.messageManager = new SimpleMessageManager(options.messageManager);
    this.apiClient = new SimpleAPIClient(options.apiClient);

    // Store options
    this.options = options;
    
    // Initialize message history
    this.messages = [];
  }

  /**
   * Initialize the enhanced chat
   */
  async init() {
    try {
      console.log('Initializing Enhanced SyzyChat...');
      
      // Set up basic configuration
      if (this.options.backendUrl) {
        this.configManager.set('backendUrl', this.options.backendUrl);
      }
      
      // Emit initialized event
      this.eventEmitter.emit('initialized');
      
      console.log('Enhanced SyzyChat initialized successfully');
      return this;
    } catch (error) {
      console.error('Failed to initialize Enhanced SyzyChat:', error);
      throw error;
    }
  }

  /**
   * Send a message with enhanced error handling
   */
  async sendMessage(message, options = {}) {
    try {
      // Add message to history
      const messageObj = this.messageManager.addMessage({
        type: 'user',
        content: message,
        ...options
      });

      this.eventEmitter.emit('messageSent', messageObj);

      // Make API request
      const response = await this.apiClient.post('/chat', {
        message: message,
        ...options
      });

      // Add response to history
      const responseObj = this.messageManager.addMessage({
        type: 'assistant',
        content: response.response || response.content || response,
        agent: response.agent,
        ...response
      });

      this.eventEmitter.emit('messageReceived', responseObj);
      
      return response;
    } catch (error) {
      const handledError = await this.errorHandler.handle(error, {
        operation: 'sendMessage',
        message: message
      });
      this.eventEmitter.emit('error', handledError);
      throw handledError;
    }
  }

  /**
   * Get message history
   */
  getMessageHistory(filter = {}) {
    return this.messageManager.getMessages(filter);
  }

  /**
   * Export messages
   */
  exportMessages(format = 'json') {
    return this.messageManager.export(format);
  }

  /**
   * Add event listener
   */
  on(event, listener) {
    this.eventEmitter.on(event, listener);
    return this;
  }

  /**
   * Remove event listener
   */
  off(event, listener) {
    this.eventEmitter.off(event, listener);
    return this;
  }

  /**
   * Emit event
   */
  emit(event, ...args) {
    this.eventEmitter.emit(event, ...args);
    return this;
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    EnhancedSyzyChat,
    SimpleConfigManager,
    SimpleEventEmitter,
    SimpleErrorHandler,
    SimpleMessageManager,
    SimpleAPIClient
  };
} else if (typeof window !== 'undefined') {
  window.EnhancedSyzyChat = EnhancedSyzyChat;
  window.SimpleConfigManager = SimpleConfigManager;
  window.SimpleEventEmitter = SimpleEventEmitter;
  window.SimpleErrorHandler = SimpleErrorHandler;
  window.SimpleMessageManager = SimpleMessageManager;
  window.SimpleAPIClient = SimpleAPIClient;
}