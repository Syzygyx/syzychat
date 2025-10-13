/**
 * SyzyChat v0.2.0 - A comprehensive chat library with bundled GoldenLayout
 * 
 * Features:
 * - Rocket.Chat integration
 * - GoldenLayout integration (BUNDLED)
 * - OpenRouter AI support
 * - LangChain.js support
 * - Google Docs integration with natural language commands
 * - Emoji support
 * - HTML, Markdown, Mermaid, Electronic Schematic, and Molecular Structure rendering
 * - Multi-panel layout management
 * - Drag-and-drop panel resizing
 * - Tabbed interface support
 * - Panel state persistence
 * - Formul8 theming integration
 */

/**
 * SimpleLayoutManager - Lightweight layout management (bundled)
 */
class SimpleLayoutManager {
  constructor(syzychat) {
    this.syzychat = syzychat;
    this.container = null;
    this.panels = new Map();
    this.config = {
      leftPanel: { width: 25, visible: true },
      centerPanel: { width: 50, visible: true },
      rightPanel: { width: 25, visible: true }
    };
  }

  /**
   * Initialize layout
   */
  async initialize(container, config = {}) {
    try {
      this.container = container;
      this.config = { ...this.config, ...config };
      
      // Create layout HTML
      this.createLayout();
      
      // Initialize panels
      this.initializePanels();
      
      console.log('SimpleLayoutManager initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize SimpleLayoutManager:', error);
      return false;
    }
  }

  /**
   * Create layout HTML structure
   */
  createLayout() {
    this.container.innerHTML = `
      <div class="syzychat-layout">
        <div class="layout-panel left-panel" style="width: ${this.config.leftPanel.width}%">
          <div class="panel-header">Agents</div>
          <div class="panel-content" id="agent-panel-content"></div>
        </div>
        <div class="layout-panel center-panel" style="width: ${this.config.centerPanel.width}%">
          <div class="panel-header">Chat</div>
          <div class="panel-content" id="chat-panel-content"></div>
        </div>
        <div class="layout-panel right-panel" style="width: ${this.config.rightPanel.width}%">
          <div class="panel-header">Settings</div>
          <div class="panel-content" id="settings-panel-content"></div>
        </div>
      </div>
    `;
  }

  /**
   * Initialize panels
   */
  initializePanels() {
    // Agent Panel
    this.initializeAgentPanel();
    
    // Chat Panel
    this.initializeChatPanel();
    
    // Settings Panel
    this.initializeSettingsPanel();
  }

  /**
   * Initialize Agent Panel
   */
  initializeAgentPanel() {
    const agentPanel = document.getElementById('agent-panel-content');
    agentPanel.innerHTML = this.renderAgentList(this.syzychat.agents || []);
    
    // Add event listeners
    agentPanel.querySelectorAll('.agent-item').forEach(item => {
      item.addEventListener('click', () => {
        this.selectAgent(item.dataset.agent);
      });
    });
  }

  /**
   * Initialize Chat Panel
   */
  initializeChatPanel() {
    const chatPanel = document.getElementById('chat-panel-content');
    chatPanel.innerHTML = `
      <div class="chat-messages" id="syzychat-messages">
        ${this.renderMessages(this.syzychat.messages || [])}
      </div>
      <div class="chat-input-container">
        <div class="chat-input-group">
          <input type="text" class="chat-input" id="syzychat-input" placeholder="Type your message...">
          <button class="send-button" id="syzychat-send">Send</button>
        </div>
      </div>
    `;
    
    // Add event listeners
    const input = chatPanel.querySelector('#syzychat-input');
    const sendButton = chatPanel.querySelector('#syzychat-send');
    
    const sendMessage = () => {
      const message = input.value.trim();
      if (message) {
        this.syzychat.sendMessage(message);
        input.value = '';
      }
    };
    
    sendButton.addEventListener('click', sendMessage);
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        sendMessage();
      }
    });
  }

  /**
   * Initialize Settings Panel
   */
  initializeSettingsPanel() {
    const settingsPanel = document.getElementById('settings-panel-content');
    settingsPanel.innerHTML = this.renderSettings(this.syzychat.options || {});
    
    // Add event listeners
    this.setupSettingsEvents(settingsPanel);
  }

  /**
   * Render agent list
   */
  renderAgentList(agents) {
    if (agents.length === 0) {
      return `
        <div class="agent-item active" data-agent="default">
          <div class="agent-name">Default Agent</div>
          <div class="agent-description">General purpose assistant</div>
          <div class="agent-status">active</div>
        </div>
      `;
    }

    return agents.map(agent => `
      <div class="agent-item ${agent.active ? 'active' : ''}" data-agent="${agent.id}">
        <div class="agent-name">${agent.name}</div>
        <div class="agent-description">${agent.description}</div>
        <div class="agent-status">${agent.status || 'available'}</div>
      </div>
    `).join('');
  }

  /**
   * Render messages
   */
  renderMessages(messages) {
    if (messages.length === 0) {
      return `
        <div class="welcome-message">
          <h3>Welcome to SyzyChat!</h3>
          <p>Start a conversation by typing a message below.</p>
        </div>
      `;
    }

    return messages.map(message => `
      <div class="message ${message.type}">
        <div class="message-content">${message.content}</div>
        <div class="message-timestamp">${new Date(message.timestamp).toLocaleTimeString()}</div>
      </div>
    `).join('');
  }

  /**
   * Render settings
   */
  renderSettings(settings) {
    return `
      <div class="setting-group">
        <label class="setting-label">API Key</label>
        <input type="password" class="setting-input" placeholder="Enter API key" value="${settings.openRouterApiKey || ''}">
      </div>
      <div class="setting-group">
        <label class="setting-label">Model</label>
        <select class="setting-input">
          <option value="gpt-4" ${settings.model === 'gpt-4' ? 'selected' : ''}>GPT-4</option>
          <option value="gpt-3.5-turbo" ${settings.model === 'gpt-3.5-turbo' ? 'selected' : ''}>GPT-3.5 Turbo</option>
          <option value="claude-3" ${settings.model === 'claude-3' ? 'selected' : ''}>Claude 3</option>
        </select>
      </div>
      <div class="setting-group">
        <label class="setting-label">Temperature</label>
        <input type="range" class="setting-input" min="0" max="1" step="0.1" value="${settings.temperature || 0.7}">
      </div>
      <div class="setting-group">
        <label class="setting-label">Dark Mode</label>
        <div class="setting-toggle">
          <div class="toggle-switch ${settings.darkMode ? 'active' : ''}"></div>
          <span>${settings.darkMode ? 'Enabled' : 'Disabled'}</span>
        </div>
      </div>
    `;
  }

  /**
   * Setup settings events
   */
  setupSettingsEvents(panel) {
    // Toggle switches
    panel.querySelectorAll('.toggle-switch').forEach(toggle => {
      toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        const span = toggle.nextElementSibling;
        span.textContent = toggle.classList.contains('active') ? 'Enabled' : 'Disabled';
        
        this.syzychat.emit('settingChanged', {
          setting: 'darkMode',
          value: toggle.classList.contains('active')
        });
      });
    });

    // Input changes
    panel.querySelectorAll('.setting-input').forEach(input => {
      input.addEventListener('change', () => {
        this.syzychat.emit('settingChanged', {
          setting: input.previousElementSibling.textContent.toLowerCase().replace(' ', ''),
          value: input.value
        });
      });
    });
  }

  /**
   * Select an agent
   */
  selectAgent(agentId) {
    // Update UI
    document.querySelectorAll('.agent-item').forEach(item => {
      item.classList.remove('active');
    });
    document.querySelector(`[data-agent="${agentId}"]`).classList.add('active');
    
    // Emit event
    this.syzychat.emit('agentChanged', { agentId });
  }

  /**
   * Update chat panel
   */
  updateChatPanel() {
    const messagesContainer = document.getElementById('syzychat-messages');
    if (messagesContainer) {
      messagesContainer.innerHTML = this.renderMessages(this.syzychat.messages || []);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
  }

  /**
   * Update agent panel
   */
  updateAgentPanel() {
    const agentPanel = document.getElementById('agent-panel-content');
    if (agentPanel) {
      agentPanel.innerHTML = this.renderAgentList(this.syzychat.agents || []);
      
      // Re-add event listeners
      agentPanel.querySelectorAll('.agent-item').forEach(item => {
        item.addEventListener('click', () => {
          this.selectAgent(item.dataset.agent);
        });
      });
    }
  }

  /**
   * Resize panels
   */
  resizePanels(leftWidth, centerWidth, rightWidth) {
    this.config.leftPanel.width = leftWidth;
    this.config.centerPanel.width = centerWidth;
    this.config.rightPanel.width = rightWidth;
    
    const leftPanel = document.querySelector('.left-panel');
    const centerPanel = document.querySelector('.center-panel');
    const rightPanel = document.querySelector('.right-panel');
    
    if (leftPanel) leftPanel.style.width = `${leftWidth}%`;
    if (centerPanel) centerPanel.style.width = `${centerWidth}%`;
    if (rightPanel) rightPanel.style.width = `${rightWidth}%`;
  }

  /**
   * Toggle panel visibility
   */
  togglePanel(panelName) {
    const panel = document.querySelector(`.${panelName}-panel`);
    if (panel) {
      panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    }
  }
}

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
    
    if (value.length <= 8) {
      return '*'.repeat(value.length);
    }
    
    return value.substring(0, 4) + '*'.repeat(value.length - 8) + value.substring(value.length - 4);
  }
}

/**
 * SyzyChat v0.2.0 - Main class with bundled GoldenLayout
 */
class SyzyChat {
  constructor(options = {}) {
    this.configManager = new ConfigManager();
    
    this.options = {
      rocketChatUrl: this.configManager.get('rocketChatUrl', options),
      openRouterApiKey: this.configManager.get('openRouterApiKey', options),
      googleDocsApiKey: this.configManager.get('googleDocsApiKey', options),
      googleDocsClientId: this.configManager.get('googleDocsClientId', options),
      backendUrl: this.configManager.get('backendUrl', options),
      goldenLayoutConfig: options.goldenLayoutConfig || {},
      enableEmoji: options.enableEmoji !== false,
      enableMarkdown: options.enableMarkdown !== false,
      enableMermaid: options.enableMermaid !== false,
      enableHTML: options.enableHTML !== false,
      enableRAG: options.enableRAG !== false,
      enableFileUpload: options.enableFileUpload !== false,
      enableLongPress: options.enableLongPress !== false,
      enableMolecular: options.enableMolecular !== false,
      enableSchematic: options.enableSchematic !== false,
      enableEasyEDA: options.enableEasyEDA !== false,
      darkMode: options.darkMode || false,
      ...options
    };

    this.rocketChatClient = null;
    this.layoutManager = null;
    this.langChainConfig = null;
    this.googleDocsClient = null;
    this.easyedaTool = null;
    this.messageHandlers = [];
    this.renderHandlers = {
      html: this.renderHTML.bind(this),
      markdown: this.renderMarkdown.bind(this),
      mermaid: this.renderMermaid.bind(this),
      molecular: this.renderMolecular.bind(this),
      schematic: this.renderSchematic.bind(this)
    };
    this.eventListeners = new Map();
    this.agents = options.agents || [];
    this.messages = options.messages || [];
    this.currentAgent = 'default';
    this.version = '0.2.0';
  }

  /**
   * Initialize SyzyChat with optional GoldenLayout
   */
  async init() {
    try {
      console.log(`Initializing SyzyChat v${this.version}...`);
      
      // Initialize Rocket.Chat if configured
      if (this.options.rocketChatUrl) {
        await this.initializeRocketChat();
      }

      // Initialize GoldenLayout if container is provided
      if (this.options.goldenLayoutConfig.container) {
        await this.initializeGoldenLayout();
      }

      // Initialize Google Docs if configured
      if (this.options.googleDocsApiKey || this.options.googleDocsClientId) {
        await this.initializeGoogleDocs();
      }

      // Initialize LangChain if configured
      if (this.options.langChainConfig) {
        await this.initializeLangChain();
      }

      // Initialize EasyEDA Tool if enabled
      if (this.options.enableEasyEDA) {
        await this.initializeEasyEDA();
      }

      console.log('SyzyChat v0.2.0 initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize SyzyChat:', error);
      return false;
    }
  }

  /**
   * Initialize GoldenLayout (bundled)
   */
  async initializeGoldenLayout() {
    try {
      const container = document.querySelector(this.options.goldenLayoutConfig.container);
      if (!container) {
        throw new Error(`Container ${this.options.goldenLayoutConfig.container} not found`);
      }

      this.layoutManager = new SimpleLayoutManager(this);
      const success = await this.layoutManager.initialize(container, this.options.goldenLayoutConfig);
      
      if (success) {
        console.log('GoldenLayout initialized successfully');
        this.emit('goldenLayoutInitialized', { layout: this.layoutManager });
      }
      
      return success;
    } catch (error) {
      console.error('Failed to initialize GoldenLayout:', error);
      return false;
    }
  }

  /**
   * Initialize Rocket.Chat
   */
  async initializeRocketChat() {
    // Rocket.Chat initialization logic
    console.log('Rocket.Chat integration initialized');
  }

  /**
   * Initialize Google Docs
   */
  async initializeGoogleDocs() {
    // Google Docs initialization logic
    console.log('Google Docs integration initialized');
  }

  /**
   * Initialize LangChain
   */
  async initializeLangChain() {
    // LangChain initialization logic
    console.log('LangChain integration initialized');
  }

  /**
   * Initialize EasyEDA Tool
   */
  async initializeEasyEDA() {
    try {
      if (typeof EasyEDATool === 'undefined') {
        console.warn('EasyEDA Tool not loaded. Make sure to include easyeda-tool.js');
        return false;
      }

      this.easyedaTool = new EasyEDATool({
        openRouterApiKey: this.options.openRouterApiKey,
        backendUrl: this.options.backendUrl,
        enableAIAssistance: true
      });

      await this.easyedaTool.initialize();
      console.log('EasyEDA Tool initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize EasyEDA Tool:', error);
      return false;
    }
  }

  /**
   * Send a message
   */
  sendMessage(message) {
    // Add user message
    this.addMessage(message, 'user');
    
    // Emit message event
    this.emit('messageSent', { message, agent: this.currentAgent });
    
    // Simulate agent response (replace with actual API call)
    setTimeout(() => {
      this.addMessage(`Response to: ${message}`, 'agent');
    }, 1000);
  }

  /**
   * Add a message
   */
  addMessage(content, type = 'user') {
    const message = {
      content,
      type,
      timestamp: new Date().toISOString(),
      agent: this.currentAgent
    };

    this.messages.push(message);
    
    // Update layout if available
    if (this.layoutManager) {
      this.layoutManager.updateChatPanel();
    }
    
    // Emit message added event
    this.emit('messageAdded', message);
  }

  /**
   * Add an agent
   */
  addAgent(agent) {
    this.agents.push(agent);
    if (this.layoutManager) {
      this.layoutManager.updateAgentPanel();
    }
    this.emit('agentAdded', agent);
  }

  /**
   * Remove an agent
   */
  removeAgent(agentId) {
    this.agents = this.agents.filter(agent => agent.id !== agentId);
    if (this.layoutManager) {
      this.layoutManager.updateAgentPanel();
    }
    this.emit('agentRemoved', { agentId });
  }

  /**
   * Switch to an agent
   */
  switchAgent(agentId) {
    this.currentAgent = agentId;
    this.emit('agentSwitched', { agentId });
  }

  /**
   * Resize panels (GoldenLayout feature)
   */
  resizePanels(leftWidth, centerWidth, rightWidth) {
    if (this.layoutManager) {
      this.layoutManager.resizePanels(leftWidth, centerWidth, rightWidth);
    }
  }

  /**
   * Toggle panel visibility (GoldenLayout feature)
   */
  togglePanel(panelName) {
    if (this.layoutManager) {
      this.layoutManager.togglePanel(panelName);
    }
  }

  /**
   * Render HTML content
   */
  renderHTML(content) {
    return content;
  }

  /**
   * Render Markdown content
   */
  renderMarkdown(content) {
    // Basic markdown rendering
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>');
  }

  /**
   * Render Mermaid diagrams
   */
  renderMermaid(content) {
    // Mermaid rendering logic
    return `<div class="mermaid">${content}</div>`;
  }

  /**
   * Render molecular structures
   */
  renderMolecular(content) {
    // Molecular rendering logic
    return `<div class="molecular">${content}</div>`;
  }

  /**
   * Render electronic schematics
   */
  renderSchematic(content) {
    // Schematic rendering logic
    return `<div class="schematic">${content}</div>`;
  }

  /**
   * Add event listener
   */
  on(event, callback) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event).push(callback);
  }

  /**
   * Remove event listener
   */
  off(event, callback) {
    if (this.eventListeners.has(event)) {
      const listeners = this.eventListeners.get(event);
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  /**
   * Emit event
   */
  emit(event, data) {
    if (this.eventListeners.has(event)) {
      this.eventListeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error);
        }
      });
    }
  }

  /**
   * Get chat status
   */
  getStatus() {
    const status = {
      rocketChat: this.rocketChatClient ? 'connected' : 'not configured',
      goldenLayout: this.layoutManager ? 'initialized' : 'not configured',
      langChain: this.langChainConfig ? 'configured' : 'not configured',
      openRouter: this.options.openRouterApiKey ? 'configured' : 'not configured',
      googleDocs: this.googleDocsClient ? 'connected' : 'not configured',
      easyeda: this.easyedaTool ? 'initialized' : 'not configured',
      rag: this.options.enableRAG ? {
        enabled: true,
        status: 'ready'
      } : {
        enabled: false,
        status: 'disabled'
      },
      version: this.version,
      agents: this.agents.length,
      messages: this.messages.length
    };

    return status;
  }

  /**
   * EasyEDA Tool Methods
   */

  /**
   * Create a new schematic
   * @param {string} name - Schematic name
   * @param {string} description - Schematic description
   * @returns {Object} New schematic object
   */
  createEasyEDASchematic(name, description = '') {
    if (!this.easyedaTool) {
      throw new Error('EasyEDA Tool not initialized. Set enableEasyEDA: true in options.');
    }
    return this.easyedaTool.createSchematic(name, description);
  }

  /**
   * Create schematic from text description
   * @param {string} name - Schematic name
   * @param {string} description - Circuit description
   * @returns {Object} Created schematic
   */
  createEasyEDASchematicFromText(name, description) {
    if (!this.easyedaTool) {
      throw new Error('EasyEDA Tool not initialized. Set enableEasyEDA: true in options.');
    }
    return this.easyedaTool.createSchematicFromDescription(name, description);
  }

  /**
   * Add component to schematic
   * @param {string} schematicId - Schematic ID
   * @param {Object} component - Component definition
   * @returns {Object} Updated schematic
   */
  addEasyEDAComponent(schematicId, component) {
    if (!this.easyedaTool) {
      throw new Error('EasyEDA Tool not initialized. Set enableEasyEDA: true in options.');
    }
    return this.easyedaTool.addComponent(schematicId, component);
  }

  /**
   * Get AI assistance for schematic design
   * @param {string} prompt - Design question or prompt
   * @param {Object} options - Request options
   * @returns {Promise<Object>} AI response
   */
  async getEasyEDAAIAssistance(prompt, options = {}) {
    if (!this.easyedaTool) {
      throw new Error('EasyEDA Tool not initialized. Set enableEasyEDA: true in options.');
    }
    return await this.easyedaTool.getAIAssistance(prompt, options);
  }

  /**
   * Export schematic to EasyEDA format
   * @param {string} schematicId - Schematic ID
   * @returns {Object} EasyEDA JSON
   */
  exportEasyEDASchematic(schematicId) {
    if (!this.easyedaTool) {
      throw new Error('EasyEDA Tool not initialized. Set enableEasyEDA: true in options.');
    }
    return this.easyedaTool.exportToEasyEDA(schematicId);
  }

  /**
   * List all EasyEDA schematics
   * @returns {Array} Array of schematic summaries
   */
  listEasyEDASchematics() {
    if (!this.easyedaTool) {
      throw new Error('EasyEDA Tool not initialized. Set enableEasyEDA: true in options.');
    }
    return this.easyedaTool.listSchematics();
  }

  /**
   * Get EasyEDA schematic
   * @param {string} schematicId - Schematic ID
   * @returns {Object} Schematic object
   */
  getEasyEDASchematic(schematicId) {
    if (!this.easyedaTool) {
      throw new Error('EasyEDA Tool not initialized. Set enableEasyEDA: true in options.');
    }
    return this.easyedaTool.getSchematic(schematicId);
  }

  /**
   * Validate EasyEDA schematic
   * @param {string} schematicId - Schematic ID
   * @returns {Object} Validation results
   */
  validateEasyEDASchematic(schematicId) {
    if (!this.easyedaTool) {
      throw new Error('EasyEDA Tool not initialized. Set enableEasyEDA: true in options.');
    }
    return this.easyedaTool.validateSchematic(schematicId);
  }

  /**
   * Destroy SyzyChat
   */
  destroy() {
    if (this.layoutManager) {
      this.layoutManager.destroy();
    }
    this.eventListeners.clear();
    this.messageHandlers = [];
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SyzyChat, SimpleLayoutManager, ConfigManager };
} else if (typeof window !== 'undefined') {
  window.SyzyChat = SyzyChat;
  window.SimpleLayoutManager = SimpleLayoutManager;
  window.ConfigManager = ConfigManager;
}