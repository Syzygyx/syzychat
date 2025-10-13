/**
 * SyzyChat General Enhancements
 * 
 * This file contains general improvements to SyzyChat that benefit all integrations:
 * - Better configuration management
 * - Enhanced event system
 * - Improved error handling
 * - Better extensibility
 * - Enhanced UI components
 * - Better API design
 */

/**
 * Enhanced Configuration Manager
 */
class EnhancedConfigManager {
  constructor() {
    this.sensitiveKeys = new Set([
      'openRouterApiKey', 'apiKey', 'api_key', 'secret', 'password', 
      'token', 'auth', 'credential', 'key', 'private'
    ]);
    this.config = new Map();
    this.validators = new Map();
    this.watchers = new Map();
  }

  /**
   * Register a configuration validator
   */
  registerValidator(key, validator) {
    this.validators.set(key, validator);
  }

  /**
   * Watch for configuration changes
   */
  watch(key, callback) {
    if (!this.watchers.has(key)) {
      this.watchers.set(key, new Set());
    }
    this.watchers.get(key).add(callback);
  }

  /**
   * Unwatch configuration changes
   */
  unwatch(key, callback) {
    if (this.watchers.has(key)) {
      this.watchers.get(key).delete(callback);
    }
  }

  /**
   * Set configuration value with validation and notifications
   */
  set(key, value, options = {}) {
    const oldValue = this.config.get(key);
    
    // Validate if validator exists
    if (this.validators.has(key)) {
      const validator = this.validators.get(key);
      const validation = validator(value, oldValue);
      if (!validation.valid) {
        throw new Error(`Configuration validation failed for ${key}: ${validation.error}`);
      }
    }

    // Set the value
    this.config.set(key, value);

    // Notify watchers
    if (this.watchers.has(key)) {
      this.watchers.get(key).forEach(callback => {
        try {
          callback(value, oldValue, key);
        } catch (error) {
          console.error(`Error in config watcher for ${key}:`, error);
        }
      });
    }

    return this;
  }

  /**
   * Get configuration value with fallback
   */
  get(key, fallback = null) {
    return this.config.has(key) ? this.config.get(key) : fallback;
  }

  /**
   * Get all configuration as object
   */
  getAll() {
    return Object.fromEntries(this.config);
  }

  /**
   * Reset configuration
   */
  reset() {
    this.config.clear();
    return this;
  }
}

/**
 * Enhanced Event System
 */
class EventEmitter {
  constructor() {
    this.events = new Map();
    this.maxListeners = 10;
  }

  /**
   * Add event listener
   */
  on(event, listener, options = {}) {
    if (!this.events.has(event)) {
      this.events.set(event, []);
    }

    const listeners = this.events.get(event);
    if (listeners.length >= this.maxListeners) {
      console.warn(`Max listeners (${this.maxListeners}) exceeded for event: ${event}`);
    }

    const listenerObj = {
      fn: listener,
      once: options.once || false,
      priority: options.priority || 0
    };

    listeners.push(listenerObj);
    listeners.sort((a, b) => b.priority - a.priority);

    return this;
  }

  /**
   * Add one-time event listener
   */
  once(event, listener, options = {}) {
    return this.on(event, listener, { ...options, once: true });
  }

  /**
   * Remove event listener
   */
  off(event, listener) {
    if (!this.events.has(event)) return this;

    const listeners = this.events.get(event);
    const index = listeners.findIndex(l => l.fn === listener);
    if (index !== -1) {
      listeners.splice(index, 1);
    }

    return this;
  }

  /**
   * Emit event
   */
  emit(event, ...args) {
    if (!this.events.has(event)) return false;

    const listeners = this.events.get(event);
    const toRemove = [];

    for (let i = 0; i < listeners.length; i++) {
      const listener = listeners[i];
      try {
        listener.fn(...args);
        if (listener.once) {
          toRemove.push(i);
        }
      } catch (error) {
        console.error(`Error in event listener for ${event}:`, error);
      }
    }

    // Remove one-time listeners
    toRemove.reverse().forEach(index => listeners.splice(index, 1));

    return true;
  }

  /**
   * Remove all listeners for an event
   */
  removeAllListeners(event) {
    if (event) {
      this.events.delete(event);
    } else {
      this.events.clear();
    }
    return this;
  }
}

/**
 * Enhanced Error Handler
 */
class ErrorHandler {
  constructor(options = {}) {
    this.options = {
      logErrors: true,
      showUserFriendlyErrors: true,
      retryAttempts: 3,
      retryDelay: 1000,
      ...options
    };
    this.errorCounts = new Map();
    this.maxErrors = 10;
  }

  /**
   * Handle error with retry logic
   */
  async handle(error, context = {}, retryFn = null) {
    const errorKey = `${error.name}-${context.operation || 'unknown'}`;
    const count = this.errorCounts.get(errorKey) || 0;

    if (this.options.logErrors) {
      console.error(`Error in ${context.operation || 'unknown'}:`, error);
    }

    // Check if we've exceeded max errors
    if (count >= this.maxErrors) {
      console.error(`Max errors exceeded for ${errorKey}, stopping retries`);
      return this.createUserFriendlyError(error, context);
    }

    this.errorCounts.set(errorKey, count + 1);

    // Try to retry if retry function provided
    if (retryFn && count < this.options.retryAttempts) {
      await this.delay(this.options.retryDelay * Math.pow(2, count)); // Exponential backoff
      try {
        return await retryFn();
      } catch (retryError) {
        return this.handle(retryError, context, retryFn);
      }
    }

    return this.createUserFriendlyError(error, context);
  }

  /**
   * Create user-friendly error message
   */
  createUserFriendlyError(error, context) {
    if (!this.options.showUserFriendlyErrors) {
      throw error;
    }

    const userFriendlyMessages = {
      'NetworkError': 'Unable to connect. Please check your internet connection.',
      'TimeoutError': 'Request timed out. Please try again.',
      'ValidationError': 'Invalid input provided. Please check your data.',
      'AuthenticationError': 'Authentication failed. Please check your credentials.',
      'RateLimitError': 'Too many requests. Please wait a moment and try again.',
      'ServerError': 'Server error occurred. Please try again later.'
    };

    const message = userFriendlyMessages[error.name] || 
                   `An error occurred: ${error.message}`;

    return {
      error: true,
      message,
      originalError: error,
      context,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Reset error counts
   */
  reset() {
    this.errorCounts.clear();
  }

  /**
   * Delay utility
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * Enhanced UI Component Manager
 */
class UIComponentManager {
  constructor() {
    this.components = new Map();
    this.themes = new Map();
    this.currentTheme = 'default';
  }

  /**
   * Register a UI component
   */
  registerComponent(name, component) {
    this.components.set(name, component);
  }

  /**
   * Get a UI component
   */
  getComponent(name) {
    return this.components.get(name);
  }

  /**
   * Create a component instance
   */
  createComponent(name, options = {}) {
    const Component = this.getComponent(name);
    if (!Component) {
      throw new Error(`Component '${name}' not found`);
    }
    return new Component(options);
  }

  /**
   * Register a theme
   */
  registerTheme(name, theme) {
    this.themes.set(name, theme);
  }

  /**
   * Set current theme
   */
  setTheme(name) {
    if (!this.themes.has(name)) {
      throw new Error(`Theme '${name}' not found`);
    }
    this.currentTheme = name;
    this.applyTheme(name);
  }

  /**
   * Apply theme
   */
  applyTheme(name) {
    const theme = this.themes.get(name);
    if (!theme) return;

    const root = document.documentElement;
    Object.entries(theme.variables || {}).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });

    // Apply theme classes
    document.body.className = document.body.className
      .replace(/theme-\w+/g, '')
      .trim() + ` theme-${name}`;
  }

  /**
   * Get current theme
   */
  getCurrentTheme() {
    return this.themes.get(this.currentTheme);
  }
}

/**
 * Enhanced Message Manager
 */
class MessageManager {
  constructor(options = {}) {
    this.messages = [];
    this.maxMessages = options.maxMessages || 1000;
    this.messageId = 0;
    this.filters = new Map();
    this.transformers = new Map();
  }

  /**
   * Add a message
   */
  addMessage(message) {
    const messageObj = {
      id: ++this.messageId,
      timestamp: new Date().toISOString(),
      ...message
    };

    // Apply transformers
    this.transformers.forEach(transformer => {
      Object.assign(messageObj, transformer(messageObj));
    });

    this.messages.push(messageObj);

    // Trim messages if over limit
    if (this.messages.length > this.maxMessages) {
      this.messages = this.messages.slice(-this.maxMessages);
    }

    return messageObj;
  }

  /**
   * Get messages with filtering
   */
  getMessages(filter = {}) {
    let filtered = this.messages;

    // Apply filters
    Object.entries(filter).forEach(([key, value]) => {
      if (this.filters.has(key)) {
        filtered = this.filters.get(key)(filtered, value);
      } else {
        filtered = filtered.filter(msg => msg[key] === value);
      }
    }

    return filtered;
  }

  /**
   * Register a message filter
   */
  registerFilter(name, filterFn) {
    this.filters.set(name, filterFn);
  }

  /**
   * Register a message transformer
   */
  registerTransformer(name, transformerFn) {
    this.transformers.set(name, transformerFn);
  }

  /**
   * Clear messages
   */
  clear() {
    this.messages = [];
  }

  /**
   * Export messages
   */
  export(format = 'json') {
    switch (format) {
      case 'json':
        return JSON.stringify(this.messages, null, 2);
      case 'csv':
        return this.exportToCSV();
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Export to CSV
   */
  exportToCSV() {
    if (this.messages.length === 0) return '';

    const headers = Object.keys(this.messages[0]);
    const csv = [
      headers.join(','),
      ...this.messages.map(msg => 
        headers.map(header => `"${(msg[header] || '').toString().replace(/"/g, '""')}"`).join(',')
      )
    ].join('\n');

    return csv;
  }
}

/**
 * Enhanced API Client
 */
class APIClient {
  constructor(options = {}) {
    this.baseURL = options.baseURL || '';
    this.timeout = options.timeout || 30000;
    this.retries = options.retries || 3;
    this.headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };
    this.interceptors = {
      request: [],
      response: []
    };
  }

  /**
   * Add request interceptor
   */
  addRequestInterceptor(interceptor) {
    this.interceptors.request.push(interceptor);
  }

  /**
   * Add response interceptor
   */
  addResponseInterceptor(interceptor) {
    this.interceptors.response.push(interceptor);
  }

  /**
   * Make HTTP request
   */
  async request(method, url, data = null, options = {}) {
    const config = {
      method,
      url: this.baseURL + url,
      headers: { ...this.headers, ...options.headers },
      timeout: options.timeout || this.timeout,
      ...options
    };

    if (data) {
      config.body = JSON.stringify(data);
    }

    // Apply request interceptors
    for (const interceptor of this.interceptors.request) {
      Object.assign(config, interceptor(config));
    }

    let lastError;
    for (let attempt = 0; attempt <= this.retries; attempt++) {
      try {
        const response = await fetch(config.url, {
          method: config.method,
          headers: config.headers,
          body: config.body,
          signal: AbortSignal.timeout(config.timeout)
        });

        let responseData = await response.json();

        // Apply response interceptors
        for (const interceptor of this.interceptors.response) {
          responseData = interceptor(responseData, response);
        }

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return responseData;
      } catch (error) {
        lastError = error;
        if (attempt < this.retries) {
          await this.delay(Math.pow(2, attempt) * 1000); // Exponential backoff
        }
      }
    }

    throw lastError;
  }

  /**
   * GET request
   */
  get(url, options = {}) {
    return this.request('GET', url, null, options);
  }

  /**
   * POST request
   */
  post(url, data, options = {}) {
    return this.request('POST', url, data, options);
  }

  /**
   * PUT request
   */
  put(url, data, options = {}) {
    return this.request('PUT', url, data, options);
  }

  /**
   * DELETE request
   */
  delete(url, options = {}) {
    return this.request('DELETE', url, null, options);
  }

  /**
   * Delay utility
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * Enhanced SyzyChat with all improvements
 */
class EnhancedSyzyChat extends SyzyChat {
  constructor(options = {}) {
    // Initialize enhanced components
    this.configManager = new EnhancedConfigManager();
    this.eventEmitter = new EventEmitter();
    this.errorHandler = new ErrorHandler(options.errorHandler);
    this.uiManager = new UIComponentManager();
    this.messageManager = new MessageManager(options.messageManager);
    this.apiClient = new APIClient(options.apiClient);

    // Call parent constructor
    super(options);

    // Initialize enhancements
    this.initializeEnhancements();
  }

  /**
   * Initialize all enhancements
   */
  initializeEnhancements() {
    // Set up configuration validators
    this.setupConfigurationValidators();
    
    // Set up event listeners
    this.setupEventListeners();
    
    // Set up error handling
    this.setupErrorHandling();
    
    // Set up UI components
    this.setupUIComponents();
    
    // Set up message handling
    this.setupMessageHandling();
  }

  /**
   * Setup configuration validators
   */
  setupConfigurationValidators() {
    this.configManager.registerValidator('backendUrl', (value) => {
      try {
        new URL(value);
        return { valid: true };
      } catch {
        return { valid: false, error: 'Invalid URL format' };
      }
    });

    this.configManager.registerValidator('maxMessages', (value) => {
      const num = parseInt(value);
      if (isNaN(num) || num < 1) {
        return { valid: false, error: 'Must be a positive number' };
      }
      return { valid: true };
    });
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Forward SyzyChat events to enhanced event system
    this.on('message', (message) => {
      this.eventEmitter.emit('message', message);
    });

    this.on('error', (error) => {
      this.eventEmitter.emit('error', error);
    });

    this.on('connection', (status) => {
      this.eventEmitter.emit('connection', status);
    });
  }

  /**
   * Setup error handling
   */
  setupErrorHandling() {
    // Override error handling methods
    const originalSendMessage = this.sendMessage.bind(this);
    this.sendMessage = async (message, options = {}) => {
      try {
        return await originalSendMessage(message, options);
      } catch (error) {
        return await this.errorHandler.handle(error, {
          operation: 'sendMessage',
          message,
          options
        });
      }
    };
  }

  /**
   * Setup UI components
   */
  setupUIComponents() {
    // Register default themes
    this.uiManager.registerTheme('default', {
      variables: {
        'primary-color': '#667eea',
        'secondary-color': '#764ba2',
        'success-color': '#28a745',
        'error-color': '#dc3545',
        'warning-color': '#ffc107',
        'info-color': '#17a2b8'
      }
    });

    this.uiManager.registerTheme('dark', {
      variables: {
        'primary-color': '#8b5cf6',
        'secondary-color': '#a855f7',
        'success-color': '#10b981',
        'error-color': '#ef4444',
        'warning-color': '#f59e0b',
        'info-color': '#06b6d4',
        'background-color': '#1f2937',
        'text-color': '#f9fafb'
      }
    });
  }

  /**
   * Setup message handling
   */
  setupMessageHandling() {
    // Register message transformers
    this.messageManager.registerTransformer('timestamp', (message) => ({
      formattedTime: new Date(message.timestamp).toLocaleTimeString()
    }));

    this.messageManager.registerTransformer('agent', (message) => {
      if (message.agent) {
        return {
          agentDisplay: `🤖 ${message.agent}`
        };
      }
      return {};
    });
  }

  /**
   * Enhanced initialization
   */
  async init() {
    try {
      await super.init();
      this.eventEmitter.emit('initialized');
      return this;
    } catch (error) {
      const handledError = await this.errorHandler.handle(error, {
        operation: 'init'
      });
      this.eventEmitter.emit('error', handledError);
      throw handledError;
    }
  }

  /**
   * Enhanced message sending
   */
  async sendMessage(message, options = {}) {
    const messageObj = this.messageManager.addMessage({
      type: 'user',
      content: message,
      ...options
    });

    this.eventEmitter.emit('messageSent', messageObj);

    try {
      const response = await super.sendMessage(message, options);
      
      const responseObj = this.messageManager.addMessage({
        type: 'assistant',
        content: response.content || response,
        agent: response.agent,
        ...response
      });

      this.eventEmitter.emit('messageReceived', responseObj);
      return response;
    } catch (error) {
      const handledError = await this.errorHandler.handle(error, {
        operation: 'sendMessage',
        message: messageObj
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
   * Set theme
   */
  setTheme(themeName) {
    this.uiManager.setTheme(themeName);
    this.eventEmitter.emit('themeChanged', themeName);
  }

  /**
   * Add event listener
   */
  on(event, listener, options = {}) {
    this.eventEmitter.on(event, listener, options);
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

// Export enhanced classes
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    EnhancedSyzyChat,
    EnhancedConfigManager,
    EventEmitter,
    ErrorHandler,
    UIComponentManager,
    MessageManager,
    APIClient
  };
} else if (typeof window !== 'undefined') {
  window.EnhancedSyzyChat = EnhancedSyzyChat;
  window.EnhancedConfigManager = EnhancedConfigManager;
  window.EventEmitter = EventEmitter;
  window.ErrorHandler = ErrorHandler;
  window.UIComponentManager = UIComponentManager;
  window.MessageManager = MessageManager;
  window.APIClient = APIClient;
}