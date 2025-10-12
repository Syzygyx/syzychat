/**
 * SyzyChat with GoldenLayout Integration
 * 
 * Enhanced version of SyzyChat with built-in GoldenLayout support
 * Features:
 * - Multi-panel layout management
 * - Drag-and-drop panel resizing
 * - Tabbed interface support
 * - Panel state persistence
 * - Formul8 theming integration
 * - Agent panel management
 * - Settings panel integration
 */

/**
 * GoldenLayoutManager - Manages GoldenLayout integration
 */
class GoldenLayoutManager {
  constructor(syzychat) {
    this.syzychat = syzychat;
    this.layout = null;
    this.panels = new Map();
    this.config = {
      settings: {
        hasHeaders: true,
        constrainDragToContainer: true,
        reorderEnabled: true,
        selectionEnabled: true,
        popoutWholeStack: false,
        blockedPopoutsThrowError: true,
        closePopoutsOnUnload: true,
        showPopoutIcon: true,
        showMaximiseIcon: true,
        showCloseIcon: true,
        responsiveMode: 'onload',
        tabOverlapAllowance: 0,
        reorderOnTabMenuClick: true,
        tabControlOffset: 10
      },
      dimensions: {
        borderWidth: 5,
        borderGrabWidth: 5,
        minItemHeight: 10,
        minItemWidth: 10,
        headerHeight: 20,
        dragProxyWidth: 300,
        dragProxyHeight: 200
      },
      labels: {
        close: 'close',
        maximise: 'maximise',
        minimise: 'minimise',
        popout: 'open in new window',
        popin: 'pop in',
        tabDropdown: 'additional tabs'
      }
    };
  }

  /**
   * Initialize GoldenLayout
   */
  async initialize(container, config = {}) {
    try {
      // Merge user config with default config
      this.config = this.mergeConfig(this.config, config);
      
      // Create default layout if none provided
      if (!this.config.content) {
        this.config.content = this.getDefaultLayout();
      }

      // Initialize GoldenLayout
      this.layout = new GoldenLayout(this.config, container);
      
      // Register components
      this.registerComponents();
      
      // Initialize the layout
      this.layout.init();
      
      // Set up event listeners
      this.setupEventListeners();
      
      console.log('GoldenLayout initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize GoldenLayout:', error);
      return false;
    }
  }

  /**
   * Get default layout configuration
   */
  getDefaultLayout() {
    return [{
      type: 'row',
      content: [{
        type: 'column',
        width: 25,
        content: [{
          type: 'component',
          componentName: 'agentPanel',
          title: 'Agents',
          componentState: {
            agents: this.syzychat.agents || []
          }
        }]
      }, {
        type: 'column',
        width: 50,
        content: [{
          type: 'component',
          componentName: 'chatPanel',
          title: 'Chat',
          componentState: {
            messages: this.syzychat.messages || []
          }
        }]
      }, {
        type: 'column',
        width: 25,
        content: [{
          type: 'component',
          componentName: 'settingsPanel',
          title: 'Settings',
          componentState: {
            settings: this.syzychat.options || {}
          }
        }]
      }]
    }];
  }

  /**
   * Register GoldenLayout components
   */
  registerComponents() {
    // Agent Panel Component
    this.layout.registerComponent('agentPanel', (container, componentState) => {
      this.createAgentPanel(container, componentState);
    });

    // Chat Panel Component
    this.layout.registerComponent('chatPanel', (container, componentState) => {
      this.createChatPanel(container, componentState);
    });

    // Settings Panel Component
    this.layout.registerComponent('settingsPanel', (container, componentState) => {
      this.createSettingsPanel(container, componentState);
    });
  }

  /**
   * Create Agent Panel
   */
  createAgentPanel(container, componentState) {
    const agentPanel = document.createElement('div');
    agentPanel.className = 'syzychat-agent-panel';
    agentPanel.innerHTML = `
      <div class="agent-list">
        ${this.renderAgentList(componentState.agents || [])}
      </div>
    `;
    
    container.getElement().html(agentPanel);
    
    // Add event listeners
    this.setupAgentPanelEvents(agentPanel);
  }

  /**
   * Create Chat Panel
   */
  createChatPanel(container, componentState) {
    const chatPanel = document.createElement('div');
    chatPanel.className = 'syzychat-chat-panel';
    chatPanel.innerHTML = `
      <div class="chat-messages" id="syzychat-messages">
        ${this.renderMessages(componentState.messages || [])}
      </div>
      <div class="chat-input-container">
        <div class="chat-input-group">
          <input type="text" class="chat-input" id="syzychat-input" placeholder="Type your message...">
          <button class="send-button" id="syzychat-send">Send</button>
        </div>
      </div>
    `;
    
    container.getElement().html(chatPanel);
    
    // Add event listeners
    this.setupChatPanelEvents(chatPanel);
  }

  /**
   * Create Settings Panel
   */
  createSettingsPanel(container, componentState) {
    const settingsPanel = document.createElement('div');
    settingsPanel.className = 'syzychat-settings-panel';
    settingsPanel.innerHTML = `
      <div class="settings-content">
        ${this.renderSettings(componentState.settings || {})}
      </div>
    `;
    
    container.getElement().html(settingsPanel);
    
    // Add event listeners
    this.setupSettingsPanelEvents(settingsPanel);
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
        <div class="message-timestamp">${message.timestamp}</div>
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
   * Setup event listeners
   */
  setupEventListeners() {
    // Layout events
    this.layout.on('itemCreated', (item) => {
      console.log('Panel created:', item.config.componentName);
    });

    this.layout.on('itemDestroyed', (item) => {
      console.log('Panel destroyed:', item.config.componentName);
    });

    this.layout.on('stateChanged', () => {
      this.saveLayoutState();
    });
  }

  /**
   * Setup agent panel events
   */
  setupAgentPanelEvents(panel) {
    panel.querySelectorAll('.agent-item').forEach(item => {
      item.addEventListener('click', () => {
        // Remove active class from all items
        panel.querySelectorAll('.agent-item').forEach(i => i.classList.remove('active'));
        // Add active class to clicked item
        item.classList.add('active');
        
        // Emit agent change event
        this.syzychat.emit('agentChanged', {
          agentId: item.dataset.agent,
          agentName: item.querySelector('.agent-name').textContent
        });
      });
    });
  }

  /**
   * Setup chat panel events
   */
  setupChatPanelEvents(panel) {
    const input = panel.querySelector('#syzychat-input');
    const sendButton = panel.querySelector('#syzychat-send');
    const messages = panel.querySelector('#syzychat-messages');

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
   * Setup settings panel events
   */
  setupSettingsPanelEvents(panel) {
    // Toggle switches
    panel.querySelectorAll('.toggle-switch').forEach(toggle => {
      toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        const span = toggle.nextElementSibling;
        span.textContent = toggle.classList.contains('active') ? 'Enabled' : 'Disabled';
        
        // Emit setting change event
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
   * Add a new panel
   */
  addPanel(panelConfig) {
    if (this.layout) {
      this.layout.root.addChild(panelConfig);
    }
  }

  /**
   * Remove a panel
   */
  removePanel(panelId) {
    if (this.layout) {
      const item = this.layout.root.getItemsById(panelId);
      if (item.length > 0) {
        item[0].remove();
      }
    }
  }

  /**
   * Save layout state
   */
  saveLayoutState() {
    if (this.layout) {
      const state = this.layout.toConfig();
      localStorage.setItem('syzychat-layout-state', JSON.stringify(state));
    }
  }

  /**
   * Load layout state
   */
  loadLayoutState() {
    const saved = localStorage.getItem('syzychat-layout-state');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (error) {
        console.error('Failed to load layout state:', error);
      }
    }
    return null;
  }

  /**
   * Merge configuration objects
   */
  mergeConfig(defaultConfig, userConfig) {
    const merged = { ...defaultConfig };
    
    for (const key in userConfig) {
      if (userConfig[key] && typeof userConfig[key] === 'object' && !Array.isArray(userConfig[key])) {
        merged[key] = this.mergeConfig(merged[key] || {}, userConfig[key]);
      } else {
        merged[key] = userConfig[key];
      }
    }
    
    return merged;
  }

  /**
   * Destroy layout
   */
  destroy() {
    if (this.layout) {
      this.layout.destroy();
      this.layout = null;
    }
  }
}

/**
 * Enhanced SyzyChat with GoldenLayout support
 */
class SyzyChatWithGoldenLayout {
  constructor(options = {}) {
    this.options = {
      container: options.container || '#syzychat-container',
      goldenLayout: options.goldenLayout || {},
      agents: options.agents || [],
      messages: options.messages || [],
      ...options
    };

    this.goldenLayoutManager = new GoldenLayoutManager(this);
    this.eventListeners = new Map();
    this.agents = this.options.agents;
    this.messages = this.options.messages;
    this.currentAgent = 'default';
  }

  /**
   * Initialize SyzyChat with GoldenLayout
   */
  async init() {
    try {
      const container = document.querySelector(this.options.container);
      if (!container) {
        throw new Error(`Container ${this.options.container} not found`);
      }

      // Initialize GoldenLayout
      const success = await this.goldenLayoutManager.initialize(container, this.options.goldenLayout);
      if (!success) {
        throw new Error('Failed to initialize GoldenLayout');
      }

      console.log('SyzyChat with GoldenLayout initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize SyzyChat with GoldenLayout:', error);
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
    
    // Update chat panel if it exists
    this.updateChatPanel();
    
    // Emit message added event
    this.emit('messageAdded', message);
  }

  /**
   * Update chat panel
   */
  updateChatPanel() {
    const messagesContainer = document.querySelector('#syzychat-messages');
    if (messagesContainer) {
      messagesContainer.innerHTML = this.goldenLayoutManager.renderMessages(this.messages);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
  }

  /**
   * Add an agent
   */
  addAgent(agent) {
    this.agents.push(agent);
    this.emit('agentAdded', agent);
  }

  /**
   * Remove an agent
   */
  removeAgent(agentId) {
    this.agents = this.agents.filter(agent => agent.id !== agentId);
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
   * Destroy SyzyChat
   */
  destroy() {
    this.goldenLayoutManager.destroy();
    this.eventListeners.clear();
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SyzyChatWithGoldenLayout, GoldenLayoutManager };
} else if (typeof window !== 'undefined') {
  window.SyzyChatWithGoldenLayout = SyzyChatWithGoldenLayout;
  window.GoldenLayoutManager = GoldenLayoutManager;
}