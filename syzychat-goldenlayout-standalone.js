/**
 * SyzyChat with Standalone GoldenLayout Integration
 * 
 * Self-contained version with built-in layout management
 * No external dependencies required
 */

/**
 * SimpleLayoutManager - Lightweight layout management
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
 * Enhanced SyzyChat with Standalone GoldenLayout
 */
class SyzyChatWithStandaloneGoldenLayout {
  constructor(options = {}) {
    this.options = {
      container: options.container || '#syzychat-container',
      agents: options.agents || [],
      messages: options.messages || [],
      ...options
    };

    this.layoutManager = new SimpleLayoutManager(this);
    this.eventListeners = new Map();
    this.agents = this.options.agents;
    this.messages = this.options.messages;
    this.currentAgent = 'default';
  }

  /**
   * Initialize SyzyChat with layout
   */
  async init() {
    try {
      const container = document.querySelector(this.options.container);
      if (!container) {
        throw new Error(`Container ${this.options.container} not found`);
      }

      // Initialize layout
      const success = await this.layoutManager.initialize(container, this.options);
      if (!success) {
        throw new Error('Failed to initialize layout');
      }

      console.log('SyzyChat with Standalone GoldenLayout initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize SyzyChat with Standalone GoldenLayout:', error);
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
    
    // Simulate agent response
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
    
    // Update chat panel
    this.layoutManager.updateChatPanel();
    
    // Emit message added event
    this.emit('messageAdded', message);
  }

  /**
   * Add an agent
   */
  addAgent(agent) {
    this.agents.push(agent);
    this.layoutManager.updateAgentPanel();
    this.emit('agentAdded', agent);
  }

  /**
   * Remove an agent
   */
  removeAgent(agentId) {
    this.agents = this.agents.filter(agent => agent.id !== agentId);
    this.layoutManager.updateAgentPanel();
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
   * Resize panels
   */
  resizePanels(leftWidth, centerWidth, rightWidth) {
    this.layoutManager.resizePanels(leftWidth, centerWidth, rightWidth);
  }

  /**
   * Toggle panel
   */
  togglePanel(panelName) {
    this.layoutManager.togglePanel(panelName);
  }

  /**
   * Destroy SyzyChat
   */
  destroy() {
    this.eventListeners.clear();
    if (this.layoutManager.container) {
      this.layoutManager.container.innerHTML = '';
    }
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SyzyChatWithStandaloneGoldenLayout, SimpleLayoutManager };
} else if (typeof window !== 'undefined') {
  window.SyzyChatWithStandaloneGoldenLayout = SyzyChatWithStandaloneGoldenLayout;
  window.SimpleLayoutManager = SimpleLayoutManager;
}