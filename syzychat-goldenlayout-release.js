/**
 * SyzyChat GoldenLayout Integration for Official Release
 * 
 * This file extends the official SyzyChat library with GoldenLayout functionality
 * Compatible with SyzyChat v0.1.0-alpha and later
 */

/**
 * SyzyChatGoldenLayout - GoldenLayout integration for SyzyChat
 */
class SyzyChatGoldenLayout {
  constructor(syzychat, options = {}) {
    this.syzychat = syzychat;
    this.options = {
      container: options.container || '#syzychat-container',
      layout: options.layout || 'default',
      panels: options.panels || ['agents', 'chat', 'settings'],
      theme: options.theme || 'formul8',
      ...options
    };
    
    this.layout = null;
    this.panels = new Map();
    this.initialized = false;
    
    // Bind methods
    this.init = this.init.bind(this);
    this.destroy = this.destroy.bind(this);
    this.addPanel = this.addPanel.bind(this);
    this.removePanel = this.removePanel.bind(this);
    this.updatePanel = this.updatePanel.bind(this);
  }

  /**
   * Initialize GoldenLayout integration
   */
  async init() {
    try {
      if (this.initialized) {
        console.warn('SyzyChatGoldenLayout already initialized');
        return true;
      }

      // Check if SyzyChat is available
      if (!this.syzychat) {
        throw new Error('SyzyChat instance is required');
      }

      // Check if GoldenLayout is available
      if (typeof GoldenLayout === 'undefined') {
        throw new Error('GoldenLayout library is required. Please include it before this script.');
      }

      // Create container if it doesn't exist
      let container = document.querySelector(this.options.container);
      if (!container) {
        container = document.createElement('div');
        container.id = this.options.container.replace('#', '');
        document.body.appendChild(container);
      }

      // Initialize GoldenLayout
      await this.initializeGoldenLayout(container);
      
      // Set up event listeners
      this.setupEventListeners();
      
      this.initialized = true;
      console.log('SyzyChatGoldenLayout initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize SyzyChatGoldenLayout:', error);
      return false;
    }
  }

  /**
   * Initialize GoldenLayout
   */
  async initializeGoldenLayout(container) {
    const config = this.getLayoutConfig();
    
    // Create GoldenLayout instance
    this.layout = new GoldenLayout(config, container);
    
    // Register components
    this.registerComponents();
    
    // Initialize the layout
    this.layout.init();
    
    // Store reference to container
    this.container = container;
  }

  /**
   * Get layout configuration
   */
  getLayoutConfig() {
    const baseConfig = {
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

    // Generate content based on panels
    const content = this.generateLayoutContent();
    
    return {
      ...baseConfig,
      content: content
    };
  }

  /**
   * Generate layout content based on panel configuration
   */
  generateLayoutContent() {
    const panels = this.options.panels;
    
    if (panels.length === 1) {
      return [{
        type: 'component',
        componentName: panels[0],
        title: this.getPanelTitle(panels[0]),
        componentState: this.getPanelState(panels[0])
      }];
    }
    
    if (panels.length === 2) {
      return [{
        type: 'row',
        content: panels.map(panel => ({
          type: 'component',
          componentName: panel,
          title: this.getPanelTitle(panel),
          componentState: this.getPanelState(panel),
          width: 50
        }))
      }];
    }
    
    // Default 3-panel layout
    return [{
      type: 'row',
      content: [{
        type: 'column',
        width: 25,
        content: [{
          type: 'component',
          componentName: 'agents',
          title: 'Agents',
          componentState: this.getPanelState('agents')
        }]
      }, {
        type: 'column',
        width: 50,
        content: [{
          type: 'component',
          componentName: 'chat',
          title: 'Chat',
          componentState: this.getPanelState('chat')
        }]
      }, {
        type: 'column',
        width: 25,
        content: [{
          type: 'component',
          componentName: 'settings',
          title: 'Settings',
          componentState: this.getPanelState('settings')
        }]
      }]
    }];
  }

  /**
   * Get panel title
   */
  getPanelTitle(panelName) {
    const titles = {
      agents: 'Agents',
      chat: 'Chat',
      settings: 'Settings',
      messages: 'Messages',
      files: 'Files',
      tools: 'Tools'
    };
    return titles[panelName] || panelName.charAt(0).toUpperCase() + panelName.slice(1);
  }

  /**
   * Get panel state
   */
  getPanelState(panelName) {
    return {
      syzychat: this.syzychat,
      panelName: panelName,
      options: this.options
    };
  }

  /**
   * Register GoldenLayout components
   */
  registerComponents() {
    // Register each panel component
    this.options.panels.forEach(panelName => {
      this.layout.registerComponent(panelName, (container, componentState) => {
        this.createPanel(panelName, container, componentState);
      });
    });
  }

  /**
   * Create a panel
   */
  createPanel(panelName, container, componentState) {
    const panelElement = document.createElement('div');
    panelElement.className = `syzychat-panel syzychat-panel-${panelName}`;
    
    // Generate panel content
    panelElement.innerHTML = this.generatePanelContent(panelName, componentState);
    
    // Add to container
    container.getElement().html(panelElement);
    
    // Set up panel-specific functionality
    this.setupPanelFunctionality(panelName, panelElement, componentState);
    
    // Store panel reference
    this.panels.set(panelName, {
      element: panelElement,
      container: container,
      state: componentState
    });
  }

  /**
   * Generate panel content
   */
  generatePanelContent(panelName, componentState) {
    switch (panelName) {
      case 'agents':
        return this.generateAgentsPanel(componentState);
      case 'chat':
        return this.generateChatPanel(componentState);
      case 'settings':
        return this.generateSettingsPanel(componentState);
      case 'messages':
        return this.generateMessagesPanel(componentState);
      case 'files':
        return this.generateFilesPanel(componentState);
      case 'tools':
        return this.generateToolsPanel(componentState);
      default:
        return this.generateDefaultPanel(panelName, componentState);
    }
  }

  /**
   * Generate agents panel
   */
  generateAgentsPanel(componentState) {
    const agents = this.syzychat.agents || [];
    return `
      <div class="agents-list">
        ${agents.map(agent => `
          <div class="agent-item ${agent.active ? 'active' : ''}" data-agent="${agent.id}">
            <div class="agent-name">${agent.name}</div>
            <div class="agent-description">${agent.description}</div>
            <div class="agent-status">${agent.status || 'available'}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  /**
   * Generate chat panel
   */
  generateChatPanel(componentState) {
    return `
      <div class="chat-container">
        <div class="chat-messages" id="syzychat-messages">
          <div class="welcome-message">
            <h3>Welcome to SyzyChat!</h3>
            <p>Start a conversation by typing a message below.</p>
          </div>
        </div>
        <div class="chat-input-container">
          <div class="chat-input-group">
            <input type="text" class="chat-input" id="syzychat-input" placeholder="Type your message...">
            <button class="send-button" id="syzychat-send">Send</button>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Generate settings panel
   */
  generateSettingsPanel(componentState) {
    const options = this.syzychat.options || {};
    return `
      <div class="settings-container">
        <div class="setting-group">
          <label class="setting-label">API Key</label>
          <input type="password" class="setting-input" placeholder="Enter API key" value="${options.openRouterApiKey || ''}">
        </div>
        <div class="setting-group">
          <label class="setting-label">Model</label>
          <select class="setting-input">
            <option value="gpt-4" ${options.model === 'gpt-4' ? 'selected' : ''}>GPT-4</option>
            <option value="gpt-3.5-turbo" ${options.model === 'gpt-3.5-turbo' ? 'selected' : ''}>GPT-3.5 Turbo</option>
            <option value="claude-3" ${options.model === 'claude-3' ? 'selected' : ''}>Claude 3</option>
          </select>
        </div>
        <div class="setting-group">
          <label class="setting-label">Temperature</label>
          <input type="range" class="setting-input" min="0" max="1" step="0.1" value="${options.temperature || 0.7}">
        </div>
        <div class="setting-group">
          <label class="setting-label">Dark Mode</label>
          <div class="setting-toggle">
            <div class="toggle-switch ${options.darkMode ? 'active' : ''}"></div>
            <span>${options.darkMode ? 'Enabled' : 'Disabled'}</span>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Generate messages panel
   */
  generateMessagesPanel(componentState) {
    return `
      <div class="messages-container">
        <div class="messages-list" id="messages-list">
          <div class="no-messages">No messages yet</div>
        </div>
      </div>
    `;
  }

  /**
   * Generate files panel
   */
  generateFilesPanel(componentState) {
    return `
      <div class="files-container">
        <div class="files-list" id="files-list">
          <div class="no-files">No files uploaded</div>
        </div>
        <div class="file-upload">
          <input type="file" id="file-input" multiple>
          <button class="upload-button">Upload Files</button>
        </div>
      </div>
    `;
  }

  /**
   * Generate tools panel
   */
  generateToolsPanel(componentState) {
    return `
      <div class="tools-container">
        <div class="tool-item" data-tool="mermaid">
          <div class="tool-name">Mermaid Diagrams</div>
          <div class="tool-description">Create flowcharts and diagrams</div>
        </div>
        <div class="tool-item" data-tool="molecular">
          <div class="tool-name">Molecular Visualization</div>
          <div class="tool-description">View molecular structures</div>
        </div>
        <div class="tool-item" data-tool="schematic">
          <div class="tool-name">Electronic Schematics</div>
          <div class="tool-description">Create circuit diagrams</div>
        </div>
      </div>
    `;
  }

  /**
   * Generate default panel
   */
  generateDefaultPanel(panelName, componentState) {
    return `
      <div class="default-panel">
        <h3>${this.getPanelTitle(panelName)}</h3>
        <p>This is a custom panel: ${panelName}</p>
      </div>
    `;
  }

  /**
   * Setup panel functionality
   */
  setupPanelFunctionality(panelName, element, componentState) {
    switch (panelName) {
      case 'agents':
        this.setupAgentsPanel(element);
        break;
      case 'chat':
        this.setupChatPanel(element);
        break;
      case 'settings':
        this.setupSettingsPanel(element);
        break;
      case 'messages':
        this.setupMessagesPanel(element);
        break;
      case 'files':
        this.setupFilesPanel(element);
        break;
      case 'tools':
        this.setupToolsPanel(element);
        break;
    }
  }

  /**
   * Setup agents panel
   */
  setupAgentsPanel(element) {
    element.querySelectorAll('.agent-item').forEach(item => {
      item.addEventListener('click', () => {
        // Remove active class from all items
        element.querySelectorAll('.agent-item').forEach(i => i.classList.remove('active'));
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
   * Setup chat panel
   */
  setupChatPanel(element) {
    const input = element.querySelector('#syzychat-input');
    const sendButton = element.querySelector('#syzychat-send');
    const messages = element.querySelector('#syzychat-messages');

    const sendMessage = () => {
      const message = input.value.trim();
      if (message) {
        // Use SyzyChat's sendMessage method
        if (this.syzychat.sendMessage) {
          this.syzychat.sendMessage(message);
        } else {
          // Fallback: add message directly
          this.addMessage(message, 'user');
        }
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
   * Setup settings panel
   */
  setupSettingsPanel(element) {
    // Toggle switches
    element.querySelectorAll('.toggle-switch').forEach(toggle => {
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
    element.querySelectorAll('.setting-input').forEach(input => {
      input.addEventListener('change', () => {
        this.syzychat.emit('settingChanged', {
          setting: input.previousElementSibling.textContent.toLowerCase().replace(' ', ''),
          value: input.value
        });
      });
    });
  }

  /**
   * Setup messages panel
   */
  setupMessagesPanel(element) {
    // Messages panel functionality
    console.log('Messages panel setup');
  }

  /**
   * Setup files panel
   */
  setupFilesPanel(element) {
    const fileInput = element.querySelector('#file-input');
    const uploadButton = element.querySelector('.upload-button');

    uploadButton.addEventListener('click', () => {
      fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
      const files = Array.from(e.target.files);
      files.forEach(file => {
        this.syzychat.emit('fileUploaded', { file });
      });
    });
  }

  /**
   * Setup tools panel
   */
  setupToolsPanel(element) {
    element.querySelectorAll('.tool-item').forEach(item => {
      item.addEventListener('click', () => {
        const tool = item.dataset.tool;
        this.syzychat.emit('toolSelected', { tool });
      });
    });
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
   * Add a message to the chat panel
   */
  addMessage(content, type = 'user') {
    const chatPanel = this.panels.get('chat');
    if (chatPanel) {
      const messagesContainer = chatPanel.element.querySelector('#syzychat-messages');
      if (messagesContainer) {
        const messageElement = document.createElement('div');
        messageElement.className = `message ${type}`;
        messageElement.innerHTML = `
          <div class="message-content">${content}</div>
          <div class="message-timestamp">${new Date().toLocaleTimeString()}</div>
        `;
        messagesContainer.appendChild(messageElement);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      }
    }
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
   * Update a panel
   */
  updatePanel(panelName, content) {
    const panel = this.panels.get(panelName);
    if (panel) {
      panel.element.innerHTML = content;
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
   * Destroy the layout
   */
  destroy() {
    if (this.layout) {
      this.layout.destroy();
      this.layout = null;
    }
    this.panels.clear();
    this.initialized = false;
  }
}

/**
 * SyzyChat GoldenLayout Plugin
 * 
 * This plugin adds GoldenLayout functionality to SyzyChat
 */
class SyzyChatGoldenLayoutPlugin {
  static name = 'goldenlayout';
  static version = '1.0.0';

  constructor(syzychat, options = {}) {
    this.syzychat = syzychat;
    this.goldenLayout = new SyzyChatGoldenLayout(syzychat, options);
  }

  async init() {
    return await this.goldenLayout.init();
  }

  destroy() {
    this.goldenLayout.destroy();
  }

  // Expose GoldenLayout methods
  addPanel(panelConfig) {
    return this.goldenLayout.addPanel(panelConfig);
  }

  removePanel(panelId) {
    return this.goldenLayout.removePanel(panelId);
  }

  updatePanel(panelName, content) {
    return this.goldenLayout.updatePanel(panelName, content);
  }

  addMessage(content, type) {
    return this.goldenLayout.addMessage(content, type);
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SyzyChatGoldenLayout, SyzyChatGoldenLayoutPlugin };
} else if (typeof window !== 'undefined') {
  window.SyzyChatGoldenLayout = SyzyChatGoldenLayout;
  window.SyzyChatGoldenLayoutPlugin = SyzyChatGoldenLayoutPlugin;
}