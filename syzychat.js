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
 * - HTML, Markdown, Mermaid, Electronic Schematic, and Molecular Structure rendering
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
      backendUrl: this.configManager.get('backendUrl', options),
      goldenLayoutConfig: options.goldenLayoutConfig || {},
      enableEmoji: options.enableEmoji !== false,
      enableMarkdown: options.enableMarkdown !== false,
      enableMermaid: options.enableMermaid !== false,
      enableHTML: options.enableHTML !== false,
      enableRAG: options.enableRAG !== false,
      enableSchematic: options.enableSchematic !== false,
      enableMolecular: options.enableMolecular !== false,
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
      schematic: this.renderSchematic.bind(this),
      molecular: this.renderMolecular.bind(this)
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

    if (this.options.googleSheetsApiKey || this.options.googleSheetsClientId || this.options.googleDocsApiKey) {
      await this.initializeGoogleSheets();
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
   * Initialize Custom Panel System with GoldenLayout
   */
  initializeGoldenLayout() {
    console.log('Initializing Custom Panel System with GoldenLayout...');
    
    // Create panel system
    this.panelSystem = {
      initialized: true,
      projects: new Map(),
      conversations: new Map(),
      currentProject: 'default',
      currentConversation: 'conv-1',
      layout: null
    };
    
    // Initialize default project
    this.panelSystem.projects.set('default', {
      id: 'default',
      name: 'Default Project',
      conversations: ['conv-1'],
      expanded: true
    });
    
    // Initialize default conversation
    this.panelSystem.conversations.set('conv-1', {
      id: 'conv-1',
      name: 'New Conversation',
      projectId: 'default',
      messages: []
    });
    
    // Initialize GoldenLayout if container is provided
    if (this.options.goldenLayoutConfig.container) {
      this.initializeGoldenLayoutInstance();
    }
  }
  
  /**
   * Initialize GoldenLayout instance
   */
  initializeGoldenLayoutInstance() {
    if (typeof GoldenLayout === 'undefined') {
      console.warn('GoldenLayout not loaded. Panel system will work without layout management.');
      return;
    }
    
    const config = {
      content: [{
        type: 'row',
        content: [{
          type: 'component',
          componentName: 'sidebarPanel',
          title: 'Projects & Conversations',
          width: 300,
          componentState: {},
          isClosable: false,
          reorderEnabled: false
        }, {
          type: 'component',
          componentName: 'chatPanel',
          title: 'SyzyChat',
          componentState: {},
          isClosable: false,
          reorderEnabled: true
        }, {
          type: 'component',
          componentName: 'documentsPanel',
          title: 'Documents',
          width: 300,
          componentState: {},
          isClosable: false,
          reorderEnabled: false
        }]
      }],
      ...this.options.goldenLayoutConfig
    };
    
    this.panelSystem.layout = new GoldenLayout(config, this.options.goldenLayoutConfig.container);
    
    // Register components
    this.panelSystem.layout.registerComponent('sidebarPanel', (container, componentState) => {
      this.createSidebarPanel(container);
    });
    
    this.panelSystem.layout.registerComponent('chatPanel', (container, componentState) => {
      this.createChatPanel(container);
    });
    
    this.panelSystem.layout.registerComponent('documentsPanel', (container, componentState) => {
      this.createDocumentsPanel(container);
    });
    
    this.panelSystem.layout.init();
  }
  
  /**
   * Create sidebar panel component
   */
  createSidebarPanel(container) {
    const element = container.getElement();
    element.html(this.createPanelHTML());
    this.renderPanels();
  }
  
  /**
   * Create chat panel component
   */
  createChatPanel(container) {
    const element = container.getElement();
    element.html(`
      <div class="syzychat-container">
        <div class="chat-header">
          <div class="chat-title">SyzyChat</div>
          <div class="chat-controls">
            <button class="panel-toggle" id="left-panel-toggle" onclick="syzyChat.toggleLeftPanel()" title="Toggle Projects Panel">📁</button>
            <button class="panel-toggle" id="right-panel-toggle" onclick="syzyChat.toggleRightPanel()" title="Toggle Documents Panel">📄</button>
            <svg class="settings-gear" onclick="toggleSettings()" viewBox="0 0 24 24">
              <path d="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.22,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.22,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.68 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z"/>
            </svg>
          </div>
        </div>
        <div class="chat-messages" id="chat-messages"></div>
        <div class="chat-input-container">
          <textarea id="chat-input" placeholder="Type your message here..."></textarea>
          <button id="send-button">Send</button>
        </div>
      </div>
    `);
  }
  
  /**
   * Create documents panel component
   */
  createDocumentsPanel(container) {
    const element = container.getElement();
    element.html(`
      <div class="documents-panel">
        <div class="documents-header">
          <h3>Documents</h3>
          <button class="btn-add-document" onclick="syzyChat.addDocument()" title="Add Document">+</button>
        </div>
        <div class="documents-content">
          <div class="documents-list" id="documents-list">
            <!-- Documents will be rendered here -->
          </div>
        </div>
      </div>
    `);
    this.renderDocuments();
  }
  
  /**
   * Create expandable panel HTML with triangle controls
   */
  createPanelHTML() {
    return `
      <div class="syzychat-panel">
        <div class="panel-header">
          <h3>Projects & Conversations</h3>
        </div>
        <div class="panel-content">
          <div class="projects-section">
            <div class="section-header">
              <h4>Projects</h4>
              <button class="btn-add-project" onclick="syzyChat.addProject()" title="Add Project">+</button>
            </div>
            <div class="projects-list" id="projects-list">
              <!-- Projects will be rendered here -->
            </div>
          </div>
          <div class="conversations-section">
            <div class="section-header">
              <h4>Conversations</h4>
              <button class="btn-add-conversation" onclick="syzyChat.addConversation()" title="Add Conversation">+</button>
            </div>
            <div class="conversations-list" id="conversations-list">
              <!-- Conversations will be rendered here -->
            </div>
          </div>
        </div>
      </div>
    `;
  }
  
  /**
   * Render projects and conversations
   */
  renderPanels() {
    if (!this.panelSystem) return;
    
    const projectsList = document.getElementById('projects-list');
    const conversationsList = document.getElementById('conversations-list');
    
    if (projectsList) {
      projectsList.innerHTML = this.renderProjects();
    }
    
    if (conversationsList) {
      conversationsList.innerHTML = this.renderConversations();
    }
  }
  
  /**
   * Render projects HTML with triangle expand/collapse
   */
  renderProjects() {
    let html = '';
    for (const [id, project] of this.panelSystem.projects) {
      const isActive = id === this.panelSystem.currentProject;
      const isExpanded = project.expanded;
      
      html += `
        <div class="project-item ${isActive ? 'active' : ''}" data-project-id="${id}">
          <div class="project-header" onclick="syzyChat.toggleProject('${id}')">
            <span class="triangle ${isExpanded ? 'expanded' : ''}">▶</span>
            <span class="project-name">${project.name}</span>
            <div class="project-actions">
              <button class="btn-edit" onclick="event.stopPropagation(); syzyChat.editProject('${id}')" title="Edit">✏️</button>
              <button class="btn-delete" onclick="event.stopPropagation(); syzyChat.deleteProject('${id}')" title="Delete">🗑️</button>
            </div>
          </div>
          <div class="project-conversations ${isExpanded ? 'expanded' : ''}">
            ${this.renderProjectConversations(id)}
          </div>
        </div>
      `;
    }
    return html;
  }
  
  /**
   * Render conversations for a project
   */
  renderProjectConversations(projectId) {
    const project = this.panelSystem.projects.get(projectId);
    if (!project) return '';
    
    let html = '';
    for (const convId of project.conversations) {
      const conversation = this.panelSystem.conversations.get(convId);
      if (!conversation) continue;
      
      const isActive = convId === this.panelSystem.currentConversation;
      
      html += `
        <div class="conversation-item ${isActive ? 'active' : ''}" data-conversation-id="${convId}">
          <div class="conversation-name" onclick="syzyChat.switchConversation('${convId}')">
            ${conversation.name}
          </div>
          <div class="conversation-actions">
            <button class="btn-edit" onclick="event.stopPropagation(); syzyChat.editConversation('${convId}')" title="Rename">✏️</button>
            <button class="btn-delete" onclick="event.stopPropagation(); syzyChat.deleteConversation('${convId}')" title="Delete">🗑️</button>
          </div>
        </div>
      `;
    }
    return html;
  }
  
  /**
   * Render conversations HTML (for backward compatibility)
   */
  renderConversations() {
    const currentProject = this.panelSystem.projects.get(this.panelSystem.currentProject);
    if (!currentProject) return '';
    
    return this.renderProjectConversations(this.panelSystem.currentProject);
  }
  
  /**
   * Toggle project expansion
   */
  toggleProject(projectId) {
    const project = this.panelSystem.projects.get(projectId);
    if (project) {
      project.expanded = !project.expanded;
      this.renderPanels();
    }
  }
  
  /**
   * Add new project
   */
  addProject() {
    const name = prompt('Enter project name:');
    if (name && name.trim()) {
      const id = 'project-' + Date.now();
      this.panelSystem.projects.set(id, {
        id: id,
        name: name.trim(),
        conversations: [],
        expanded: true
      });
      this.renderPanels();
    }
  }
  
  /**
   * Edit project
   */
  editProject(projectId) {
    const project = this.panelSystem.projects.get(projectId);
    if (project) {
      const newName = prompt('Enter new project name:', project.name);
      if (newName && newName.trim()) {
        project.name = newName.trim();
        this.renderPanels();
      }
    }
  }
  
  /**
   * Delete project
   */
  deleteProject(projectId) {
    if (projectId === 'default') {
      alert('Cannot delete the default project');
      return;
    }
    
    if (confirm('Are you sure you want to delete this project?')) {
      const project = this.panelSystem.projects.get(projectId);
      if (project) {
        // Move conversations to default project
        const defaultProject = this.panelSystem.projects.get('default');
        for (const convId of project.conversations) {
          defaultProject.conversations.push(convId);
        }
        
        this.panelSystem.projects.delete(projectId);
        
        if (this.panelSystem.currentProject === projectId) {
          this.panelSystem.currentProject = 'default';
        }
        
        this.renderPanels();
      }
    }
  }
  
  /**
   * Add new conversation
   */
  addConversation() {
    const name = prompt('Enter conversation name:');
    if (name && name.trim()) {
      const id = 'conv-' + Date.now();
      this.panelSystem.conversations.set(id, {
        id: id,
        name: name.trim(),
        projectId: this.panelSystem.currentProject,
        messages: []
      });
      
      // Add to current project
      const currentProject = this.panelSystem.projects.get(this.panelSystem.currentProject);
      if (currentProject) {
        currentProject.conversations.push(id);
      }
      
      this.renderPanels();
    }
  }
  
  /**
   * Edit conversation
   */
  editConversation(conversationId) {
    const conversation = this.panelSystem.conversations.get(conversationId);
    if (conversation) {
      const newName = prompt('Enter new conversation name:', conversation.name);
      if (newName && newName.trim()) {
        conversation.name = newName.trim();
        this.renderPanels();
      }
    }
  }
  
  /**
   * Delete conversation
   */
  deleteConversation(conversationId) {
    if (confirm('Are you sure you want to delete this conversation?')) {
      this.panelSystem.conversations.delete(conversationId);
      
      // Remove from project
      for (const [projectId, project] of this.panelSystem.projects) {
        const index = project.conversations.indexOf(conversationId);
        if (index > -1) {
          project.conversations.splice(index, 1);
          break;
        }
      }
      
      if (this.panelSystem.currentConversation === conversationId) {
        // Switch to first available conversation
        const currentProject = this.panelSystem.projects.get(this.panelSystem.currentProject);
        if (currentProject && currentProject.conversations.length > 0) {
          this.panelSystem.currentConversation = currentProject.conversations[0];
        } else {
          // Create new conversation
          this.addConversation();
        }
      }
      
      this.renderPanels();
    }
  }
  
  /**
   * Switch to a conversation
   */
  switchConversation(conversationId) {
    this.panelSystem.currentConversation = conversationId;
    this.renderPanels();
    
    // Emit event for external handling
    if (this.options.onConversationSwitch) {
      this.options.onConversationSwitch(conversationId);
    }
  }
  
  /**
   * Switch to a project
   */
  switchProject(projectId) {
    this.panelSystem.currentProject = projectId;
    this.renderPanels();
    
    // Emit event for external handling
    if (this.options.onProjectSwitch) {
      this.options.onProjectSwitch(projectId);
    }
  }
  
  /**
   * Toggle left panel (Projects & Conversations)
   */
  toggleLeftPanel() {
    if (this.panelSystem && this.panelSystem.layout) {
      const leftPanel = this.panelSystem.layout.root.getItemsByType('component').find(item => item.config.componentName === 'sidebarPanel');
      if (leftPanel) {
        leftPanel.toggle();
        this.updatePanelToggleButtons();
      }
    }
  }
  
  /**
   * Toggle right panel (Documents)
   */
  toggleRightPanel() {
    if (this.panelSystem && this.panelSystem.layout) {
      const rightPanel = this.panelSystem.layout.root.getItemsByType('component').find(item => item.config.componentName === 'documentsPanel');
      if (rightPanel) {
        rightPanel.toggle();
        this.updatePanelToggleButtons();
      }
    }
  }
  
  /**
   * Update panel toggle button states
   */
  updatePanelToggleButtons() {
    const leftToggle = document.getElementById('left-panel-toggle');
    const rightToggle = document.getElementById('right-panel-toggle');
    
    if (this.panelSystem && this.panelSystem.layout) {
      const leftPanel = this.panelSystem.layout.root.getItemsByType('component').find(item => item.config.componentName === 'sidebarPanel');
      const rightPanel = this.panelSystem.layout.root.getItemsByType('component').find(item => item.config.componentName === 'documentsPanel');
      
      if (leftToggle && leftPanel) {
        leftToggle.classList.toggle('active', leftPanel.isHidden);
      }
      if (rightToggle && rightPanel) {
        rightToggle.classList.toggle('active', rightPanel.isHidden);
      }
    }
  }
  
  /**
   * Render documents
   */
  renderDocuments() {
    if (!this.panelSystem) return;
    
    const documentsList = document.getElementById('documents-list');
    if (documentsList) {
      documentsList.innerHTML = this.renderDocumentsHTML();
    }
  }
  
  /**
   * Render documents HTML
   */
  renderDocumentsHTML() {
    if (!this.panelSystem.documents) {
      this.panelSystem.documents = new Map();
    }
    
    let html = '';
    for (const [id, document] of this.panelSystem.documents) {
      html += `
        <div class="document-item" data-document-id="${id}">
          <div class="document-name" onclick="syzyChat.openDocument('${id}')">
            ${document.name}
          </div>
          <div class="document-actions">
            <button class="btn-edit" onclick="event.stopPropagation(); syzyChat.editDocument('${id}')" title="Edit">✏️</button>
            <button class="btn-delete" onclick="event.stopPropagation(); syzyChat.deleteDocument('${id}')" title="Delete">🗑️</button>
          </div>
        </div>
      `;
    }
    
    if (html === '') {
      html = '<div class="no-documents">No documents yet. Click + to add one.</div>';
    }
    
    return html;
  }
  
  /**
   * Add new document
   */
  addDocument() {
    const name = prompt('Enter document name:');
    if (name && name.trim()) {
      const id = 'doc-' + Date.now();
      if (!this.panelSystem.documents) {
        this.panelSystem.documents = new Map();
      }
      
      this.panelSystem.documents.set(id, {
        id: id,
        name: name.trim(),
        content: '',
        createdAt: new Date().toISOString()
      });
      
      this.renderDocuments();
    }
  }
  
  /**
   * Edit document
   */
  editDocument(documentId) {
    const document = this.panelSystem.documents.get(documentId);
    if (document) {
      const newName = prompt('Enter new document name:', document.name);
      if (newName && newName.trim()) {
        document.name = newName.trim();
        this.renderDocuments();
      }
    }
  }
  
  /**
   * Delete document
   */
  deleteDocument(documentId) {
    if (confirm('Are you sure you want to delete this document?')) {
      this.panelSystem.documents.delete(documentId);
      this.renderDocuments();
    }
  }
  
  /**
   * Open document
   */
  openDocument(documentId) {
    const document = this.panelSystem.documents.get(documentId);
    if (document) {
      // Emit event for external handling
      if (this.options.onDocumentOpen) {
        this.options.onDocumentOpen(documentId, document);
      }
      console.log('Opening document:', document.name);
    }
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
   * Initialize Google Sheets client
   */
  async initializeGoogleSheets() {
    console.log('Initializing Google Sheets integration...');
    // Google Sheets integration would use Google API Client Library in production
    // This is a placeholder for the actual Google Sheets API integration
    this.googleSheetsClient = {
      connected: true,
      apiKey: this.options.googleSheetsApiKey || this.options.googleDocsApiKey,
      clientId: this.options.googleSheetsClientId || this.options.googleDocsClientId,
      spreadsheets: {}
    };
    return this;
  }

  /**
   * Create a new Google Sheet
   */
  async createGoogleSheet(title, headers = []) {
    if (!this.googleSheetsClient) {
      await this.initializeGoogleSheets();
    }

    console.log(`Creating Google Sheet: ${title}`);
    
    // Placeholder for actual Google Sheets API call
    const sheetId = `sheet_${Date.now()}`;
    const spreadsheet = {
      id: sheetId,
      title: title,
      url: `https://docs.google.com/spreadsheets/d/${sheetId}/edit`,
      headers: headers,
      data: headers.length > 0 ? [headers] : [],
      createdAt: new Date().toISOString()
    };

    this.googleSheetsClient.spreadsheets[sheetId] = spreadsheet;
    
    console.log(`Google Sheet created: ${sheetId}`);
    return {
      spreadsheetId: sheetId,
      url: spreadsheet.url,
      title: title
    };
  }

  /**
   * Get a Google Sheet by ID
   */
  async getGoogleSheet(spreadsheetId) {
    if (!this.googleSheetsClient) {
      await this.initializeGoogleSheets();
    }

    console.log(`Retrieving Google Sheet: ${spreadsheetId}`);
    
    // Placeholder for actual Google Sheets API call
    const spreadsheet = this.googleSheetsClient.spreadsheets[spreadsheetId];
    
    if (!spreadsheet) {
      throw new Error(`Google Sheet not found: ${spreadsheetId}`);
    }

    return {
      spreadsheet: spreadsheet
    };
  }

  /**
   * Update a Google Sheet
   */
  async updateGoogleSheet(spreadsheetId, updates) {
    if (!this.googleSheetsClient) {
      await this.initializeGoogleSheets();
    }

    console.log(`Updating Google Sheet: ${spreadsheetId}`);
    
    // Placeholder for actual Google Sheets API call
    const spreadsheet = this.googleSheetsClient.spreadsheets[spreadsheetId];
    
    if (!spreadsheet) {
      throw new Error(`Google Sheet not found: ${spreadsheetId}`);
    }

    if (updates.data) {
      spreadsheet.data = updates.data;
    }
    if (updates.append) {
      spreadsheet.data.push(updates.append);
    }
    if (updates.headers) {
      spreadsheet.headers = updates.headers;
    }

    spreadsheet.updatedAt = new Date().toISOString();
    
    console.log(`Google Sheet updated: ${spreadsheetId}`);
    return {
      spreadsheet: spreadsheet
    };
  }

  /**
   * Add data to a Google Sheet
   */
  async addDataToSheet(spreadsheetId, data) {
    if (!this.googleSheetsClient) {
      await this.initializeGoogleSheets();
    }

    console.log(`Adding data to Google Sheet: ${spreadsheetId}`);
    
    const spreadsheet = this.googleSheetsClient.spreadsheets[spreadsheetId];
    
    if (!spreadsheet) {
      throw new Error(`Google Sheet not found: ${spreadsheetId}`);
    }

    // Ensure data is an array of arrays
    const rows = Array.isArray(data[0]) ? data : [data];
    spreadsheet.data.push(...rows);
    spreadsheet.updatedAt = new Date().toISOString();
    
    console.log(`Data added to Google Sheet: ${spreadsheetId}`);
    return {
      spreadsheet: spreadsheet
    };
  }

  /**
   * Execute Google Sheets commands from natural language
   */
  async executeGoogleSheetsCommand(command) {
    if (!this.googleSheetsClient) {
      await this.initializeGoogleSheets();
    }

    const parsed = this.processNaturalLanguageCommand(command);
    
    switch (parsed.action) {
      case 'create':
        return await this.createGoogleSheet(parsed.title, parsed.headers);
      
      case 'get':
        if (!parsed.documentId) {
          throw new Error('Spreadsheet ID not specified in command');
        }
        return await this.getGoogleSheet(parsed.documentId);
      
      case 'update':
        if (!parsed.documentId) {
          throw new Error('Spreadsheet ID not specified in command');
        }
        if (!parsed.content) {
          throw new Error('Data not specified in command');
        }
        return await this.updateGoogleSheet(parsed.documentId, { data: parsed.content });
      
      case 'append':
        if (!parsed.documentId) {
          throw new Error('Spreadsheet ID not specified in command');
        }
        if (!parsed.content) {
          throw new Error('Data not specified in command');
        }
        return await this.addDataToSheet(parsed.documentId, parsed.content);
      
      default:
        throw new Error(`Unknown command: ${command}. Try commands like "create sheet 'My Sheet'" or "get sheet sheet_123"`);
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
              role: 'system',
              content: `You are SyzyChat, an advanced AI assistant integrated into a feature-rich chat application. You can help users with various tasks and provide responses using multiple formatting and visualization options.

## Supported Features and Capabilities:

### 1. Mermaid Diagrams
Create visual diagrams using Mermaid syntax. Supported types include:
- Flowcharts (graph TD, graph LR)
- Sequence diagrams (sequenceDiagram)
- Class diagrams (classDiagram)
- State diagrams (stateDiagram)
- Entity Relationship diagrams (erDiagram)
- Gantt charts (gantt)
- Pie charts (pie)
- Git graphs (gitGraph)

When users ask for diagrams, flowcharts, or visual representations, respond with Mermaid syntax wrapped in \`\`\`mermaid code blocks.

Example:
\`\`\`mermaid
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Success]
    B -->|No| D[Retry]
\`\`\`

### 2. Markdown Rendering
Full markdown support including:
- Headers (# H1, ## H2, etc.)
- Bold (**text**) and italic (*text*)
- Lists (ordered and unordered)
- Code blocks with syntax highlighting
- Links and images
- Tables
- Blockquotes

### 3. Electronic Schematics
Generate circuit diagrams using text descriptions. Supported components:
- RESISTOR or R (e.g., R1 220Ω)
- CAPACITOR or C (e.g., C1 100µF)
- INDUCTOR or L (e.g., L1 10mH)
- LED (e.g., D1 Red)
- BATTERY or V (e.g., V1 9V)
- GROUND or GND

Format schematic descriptions with component names and values, one per line.

### 4. Emoji Support
Convert emoji shortcodes to actual emojis:
- :smile: → 😊
- :heart: → ❤️
- :thumbsup: → 👍
- :rocket: → 🚀
- :fire: → 🔥
- :star: → ⭐
- :check: → ✅
- :warning: → ⚠️

### 5. HTML Rendering
Safe HTML content rendering for rich formatting when needed.

### 6. RAG Multi-Conversation Support
The application supports Retrieval-Augmented Generation with context sharing across multiple conversations, semantic search, and document storage.

## Response Guidelines:
- Use appropriate formatting based on the user's request
- Prefer Mermaid diagrams for visual representations
- Use markdown for structured text content
- Use emoji shortcodes to make responses more engaging
- Provide clear, accurate, and helpful information
- When creating technical diagrams, ensure they are syntactically correct
- For circuit/schematic requests, use the electronic schematic format`
            },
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
   * @param {string} content - The markdown content to render
   * @param {string} sourceFile - Optional source filename to determine rendering capabilities
   */
  renderMarkdown(content, sourceFile = null) {
    if (!this.options.enableMarkdown) {
      return content;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'syzychat-markdown-content';
    
    // Extract and process Mermaid diagrams if enabled
    // Only process Mermaid if source is a .mmd file
    if (this.options.enableMermaid && content.includes('```mermaid')) {
      content = this._processMermaidInMarkdown(content, wrapper, sourceFile);
    }
    
    // Extract and process Molecular structures if enabled
    if (this.options.enableMolecular && (content.includes('```molecular') || content.includes('```smiles'))) {
      content = this._processMolecularInMarkdown(content, wrapper);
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
   * @param {string} content - The content to process
   * @param {HTMLElement} wrapper - The wrapper element
   * @param {string} sourceFile - Optional source filename to validate Mermaid rendering
   */
  _processMermaidInMarkdown(content, wrapper, sourceFile = null) {
    // Check if source file has .mmd extension
    const isMmdFile = sourceFile && sourceFile.toLowerCase().endsWith('.mmd');
    
    // Replace ```mermaid blocks with properly formatted divs or error messages
    return content.replace(/```mermaid\n([\s\S]*?)\n```/g, (match, diagram) => {
      if (!isMmdFile) {
        // Return error message for non-.mmd files
        return `\n<div class="syzychat-mermaid-error" style="color: orange; border: 1px solid orange; padding: 10px; border-radius: 4px; margin: 8px 0;">\n⚠️ Mermaid rendering is only supported for .mmd files. Please save your content with a .mmd extension to render this diagram.\n</div>\n`;
      }
      
      // Return a placeholder that will be replaced by marked
      const cleanDiagram = diagram.trim();
      const diagramId = `mermaid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      return `\n<div class="mermaid" id="${diagramId}">\n${cleanDiagram}\n</div>\n`;
    });
  }

  /**
   * Process Molecular structures within Markdown content
   */
  _processMolecularInMarkdown(content, wrapper) {
    // Replace ```molecular or ```smiles blocks with rendered molecular structures
    return content.replace(/```(?:molecular|smiles)\n([\s\S]*?)\n```/g, (match, molecularData) => {
      // Render the molecular structure inline
      const cleanData = molecularData.trim();
      const rendered = this.renderMolecular(cleanData);
      
      // Convert the DOM element to HTML string
      const tempDiv = document.createElement('div');
      tempDiv.appendChild(rendered);
      return `\n${tempDiv.innerHTML}\n`;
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
   * @param {string} content - The Mermaid diagram content to render
   * @param {string} sourceFile - Optional source filename to validate Mermaid rendering
   */
  renderMermaid(content, sourceFile = null) {
    if (!this.options.enableMermaid) {
      return content;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'syzychat-mermaid-content';
    
    // Check if source file has .mmd extension
    const isMmdFile = sourceFile && sourceFile.toLowerCase().endsWith('.mmd');
    
    if (!isMmdFile) {
      // Return error message for non-.mmd files
      wrapper.innerHTML = `<div style="color: orange; border: 1px solid orange; padding: 10px; border-radius: 4px;">⚠️ Mermaid rendering is only supported for .mmd files. Please save your content with a .mmd extension to render this diagram.</div>`;
      return wrapper;
    }
    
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
   * Render molecular structures (SMILES, InChI, etc.)
   */
  renderMolecular(content) {
    if (!this.options.enableMolecular) {
      return content;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'syzychat-molecular-content';
    wrapper.setAttribute('data-molecular', content);

    try {
      // Parse the molecular data
      const result = this._parseMolecularData(content);
      
      if (!result.valid) {
        // Show error message for invalid molecular data
        wrapper.innerHTML = `<pre style="color: red; border: 1px solid red; padding: 10px; border-radius: 4px;">Invalid Molecular Data: ${result.error}\n\n${content}</pre>`;
        return wrapper;
      }

      // Create SVG representation
      const svg = this._createMolecularSVG(result);
      wrapper.appendChild(svg);

      // Add molecular formula and info
      const info = document.createElement('div');
      info.style.cssText = 'margin-top: 10px; padding: 8px; background: #f5f5f5; border-radius: 4px; font-family: monospace; font-size: 12px;';
      info.innerHTML = `<strong>Format:</strong> ${result.format}<br><strong>Input:</strong> ${result.input}`;
      wrapper.appendChild(info);

      console.log('Molecular structure rendered successfully');
    } catch (error) {
      console.warn('Error rendering molecular structure:', error);
      wrapper.innerHTML = `<pre style="color: red; border: 1px solid red; padding: 10px; border-radius: 4px;">Error rendering molecular structure: ${error.message}\n\n${content}</pre>`;
    }

    return wrapper;
  }

  /**
   * Parse molecular data and detect format
   */
  _parseMolecularData(content) {
    const trimmed = content.trim();
    
    // Detect SMILES format (common patterns)
    if (this._isSMILES(trimmed)) {
      return {
        valid: true,
        format: 'SMILES',
        input: trimmed,
        data: this._parseSMILES(trimmed)
      };
    }
    
    // Detect InChI format
    if (trimmed.startsWith('InChI=')) {
      return {
        valid: true,
        format: 'InChI',
        input: trimmed,
        data: { type: 'InChI', value: trimmed }
      };
    }

    // Detect molecular formula (simple pattern)
    if (/^[A-Z][a-z]?(\d+)?([A-Z][a-z]?(\d+)?)*$/.test(trimmed)) {
      return {
        valid: true,
        format: 'Molecular Formula',
        input: trimmed,
        data: { type: 'formula', value: trimmed }
      };
    }

    return {
      valid: false,
      error: 'Unsupported format. Supported formats: SMILES, InChI, Molecular Formula'
    };
  }

  /**
   * Check if string is likely a SMILES notation
   */
  _isSMILES(str) {
    // Basic SMILES validation: contains typical SMILES characters
    // SMILES uses: C, c, N, O, S, P, F, Cl, Br, I, =, #, (), [], @, +, -, numbers
    const smilesPattern = /^[CNOPSFIBrClcnops\d=#()\[\]@+\-\\\/]+$/;
    
    // Must contain at least one letter and be reasonable length
    if (str.length < 1 || str.length > 1000) return false;
    if (!/[A-Za-z]/.test(str)) return false;
    
    return smilesPattern.test(str);
  }

  /**
   * Parse SMILES notation (simplified)
   */
  _parseSMILES(smiles) {
    // This is a simplified parser for basic SMILES visualization
    // In production, you'd use a proper chemistry library
    const atoms = [];
    let i = 0;
    
    while (i < smiles.length) {
      const char = smiles[i];
      
      // Parse atom
      if (/[A-Z]/.test(char)) {
        let atom = char;
        // Check for two-letter atoms (Cl, Br, etc.)
        if (i + 1 < smiles.length && /[a-z]/.test(smiles[i + 1])) {
          atom += smiles[i + 1];
          i++;
        }
        atoms.push({ type: 'atom', symbol: atom, bonds: [] });
      } else if (/[cnops]/.test(char)) {
        // Aromatic atoms (lowercase)
        atoms.push({ type: 'atom', symbol: char.toUpperCase(), aromatic: true, bonds: [] });
      }
      
      i++;
    }
    
    return { atoms, raw: smiles };
  }

  /**
   * Create SVG representation of molecular structure
   */
  _createMolecularSVG(result) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '400');
    svg.setAttribute('height', '300');
    svg.setAttribute('viewBox', '0 0 400 300');
    svg.style.border = '1px solid #ccc';
    svg.style.background = '#ffffff';
    svg.style.borderRadius = '4px';

    if (result.format === 'SMILES' && result.data.atoms) {
      // Simplified 2D layout for visualization
      const atoms = result.data.atoms;
      const centerX = 200;
      const centerY = 150;
      const radius = Math.min(100, Math.max(50, atoms.length * 10));
      
      // Draw atoms in a circular or linear layout
      atoms.forEach((atom, index) => {
        const angle = (index / atoms.length) * 2 * Math.PI;
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        
        // Draw atom circle
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', x);
        circle.setAttribute('cy', y);
        circle.setAttribute('r', '15');
        circle.setAttribute('fill', this._getAtomColor(atom.symbol));
        circle.setAttribute('stroke', '#333');
        circle.setAttribute('stroke-width', '2');
        svg.appendChild(circle);
        
        // Draw atom label
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x);
        text.setAttribute('y', y + 5);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('font-size', '14');
        text.setAttribute('font-weight', 'bold');
        text.setAttribute('fill', '#fff');
        text.textContent = atom.symbol;
        svg.appendChild(text);
        
        // Draw bonds to next atom (simplified)
        if (index < atoms.length - 1) {
          const nextAngle = ((index + 1) / atoms.length) * 2 * Math.PI;
          const nextX = centerX + radius * Math.cos(nextAngle);
          const nextY = centerY + radius * Math.sin(nextAngle);
          
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          line.setAttribute('x1', x);
          line.setAttribute('y1', y);
          line.setAttribute('x2', nextX);
          line.setAttribute('y2', nextY);
          line.setAttribute('stroke', '#666');
          line.setAttribute('stroke-width', '2');
          svg.appendChild(line);
        }
      });
    } else {
      // For non-SMILES formats, show text representation
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', '200');
      text.setAttribute('y', '150');
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('font-size', '20');
      text.setAttribute('font-weight', 'bold');
      text.textContent = result.input;
      svg.appendChild(text);
    }
    
    // Add title
    const title = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    title.setAttribute('x', '200');
    title.setAttribute('y', '25');
    title.setAttribute('text-anchor', 'middle');
    title.setAttribute('font-size', '16');
    title.setAttribute('font-weight', 'bold');
    title.setAttribute('fill', '#333');
    title.textContent = `${result.format} Structure`;
    svg.appendChild(title);

    return svg;
  }

  /**
   * Get color for atom type
   */
  _getAtomColor(symbol) {
    const colors = {
      'C': '#909090',  // Carbon - gray
      'H': '#FFFFFF',  // Hydrogen - white
      'N': '#3050F8',  // Nitrogen - blue
      'O': '#FF0D0D',  // Oxygen - red
      'S': '#FFFF30',  // Sulfur - yellow
      'P': '#FF8000',  // Phosphorus - orange
      'F': '#90E050',  // Fluorine - green
      'CL': '#1FF01F', // Chlorine - green
      'BR': '#A62929', // Bromine - brown
      'I': '#940094'   // Iodine - purple
    };
    
    return colors[symbol.toUpperCase()] || '#808080';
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
  /**
   * Process and render a message with all enabled features
   * @param {string} message - The message content to process
   * @param {string} type - The type of content ('text', 'markdown', 'mermaid', etc.)
   * @param {string} sourceFile - Optional source filename for file-specific rendering
   */
  processMessage(message, type = 'text', sourceFile = null) {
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
        return this.renderMarkdown(processed, sourceFile);
      case 'mermaid':
        return this.renderMermaid(processed, sourceFile);
      case 'schematic':
        return this.renderSchematic(processed);
      case 'molecular':
      case 'smiles':
        return this.renderMolecular(processed);
      default:
        return processed;
    }
  }

  /**
   * Send a message through the chat system
   */
  async sendMessage(message, options = {}) {
    const processedMessage = this.processMessage(message, options.type, options.sourceFile);
    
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
   * Upload a file to a project
   * @param {File|Blob} file - The file to upload
   * @param {string} projectId - The project ID
   * @param {string} backendUrl - The backend URL (optional)
   * @returns {Promise<Object>} Upload result
   */
  async uploadFile(file, projectId = 'default', backendUrl = null) {
    try {
      const url = backendUrl || this.options.backendUrl || '/api/upload';
      
      const formData = new FormData();
      formData.append('file', file);
      formData.append('projectId', projectId);

      const response = await fetch(url, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }

      const result = await response.json();
      console.log('File uploaded successfully:', result);
      return result;
    } catch (error) {
      console.error('File upload error:', error);
      throw error;
    }
  }

  /**
   * Get files for a project
   * @param {string} projectId - The project ID
   * @param {string} backendUrl - The backend URL (optional)
   * @returns {Promise<Array>} List of files
   */
  async getProjectFiles(projectId = 'default', backendUrl = null) {
    try {
      const url = backendUrl || this.options.backendUrl || `/api/files/${projectId}`;
      
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('Failed to fetch files');
      }

      const result = await response.json();
      return result.files || [];
    } catch (error) {
      console.error('Get files error:', error);
      throw error;
    }
  }

  /**
   * Delete a file from a project
   * @param {string} projectId - The project ID
   * @param {string} fileId - The file ID
   * @param {string} backendUrl - The backend URL (optional)
   * @returns {Promise<Object>} Delete result
   */
  async deleteFile(projectId, fileId, backendUrl = null) {
    try {
      const url = backendUrl || this.options.backendUrl || `/api/files/${projectId}/${fileId}`;
      
      const response = await fetch(url, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Delete failed');
      }

      const result = await response.json();
      console.log('File deleted successfully');
      return result;
    } catch (error) {
      console.error('Delete file error:', error);
      throw error;
    }
  }

  /**
   * Get download URL for a file
   * @param {string} projectId - The project ID
   * @param {string} fileId - The file ID
   * @param {string} backendUrl - The backend URL (optional)
   * @returns {string} Download URL
   */
  getFileDownloadUrl(projectId, fileId, backendUrl = null) {
    const baseUrl = backendUrl || this.options.backendUrl || '';
    return `${baseUrl}/api/files/${projectId}/${fileId}/download`;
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
        darkMode: this.options.enableDarkMode,
        fileUpload: this.options.backendUrl ? 'configured' : 'not configured'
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
