/**
 * SyzyChat - Simplified version with collapsible panels
 * Works without GoldenLayout dependency
 */

/**
 * SyzyChat - A comprehensive chat library
 * 
 * Features:
 * - Rocket.Chat integration
 * - OpenRouter AI support
 * - LangChain.js support
 * - Google Docs integration with natural language commands
 * - Emoji support
 * - HTML, Markdown, Mermaid, Electronic Schematic, and Molecular Structure rendering
 * - Collapsible panels (Projects, Chat, Documents)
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
    if (this.sensitiveKeys.has(key)) {
      if (typeof value !== 'string' || value.length === 0) {
        console.warn(`Warning: ${key} is empty or invalid`);
        return '';
      }
    }
    return value;
  }
}

/**
 * SyzyChat - Main chat library class
 */
class SyzyChat {
  constructor(options = {}) {
    this.configManager = new ConfigManager();
    this.options = {
      // Core features
      enableEmoji: true,
      enableMarkdown: true,
      enableMermaid: true,
      enableHTML: true,
      enableDarkMode: true,
      darkMode: true,
      
      // API configuration
      openRouterApiKey: this.configManager.get('openRouterApiKey', options),
      backendUrl: options.backendUrl || '',
      
      // Panel system
      panelSystem: {
        leftPanelCollapsed: false,
        rightPanelCollapsed: false
      },
      
      // Event handlers
      onConversationSwitch: null,
      onProjectSwitch: null,
      onDocumentOpen: null,
      
      ...options
    };

    // Panel system state
    this.panelSystem = {
      initialized: true,
      projects: new Map(),
      conversations: new Map(),
      documents: new Map(),
      currentProject: 'default',
      currentConversation: 'conv-1',
      leftPanelCollapsed: false,
      rightPanelCollapsed: true, // Documents panel starts collapsed
      leftPanelWidth: 300,
      rightPanelWidth: 300
    };

    // Initialize default data
    this.initializeDefaultData();
  }

  /**
   * Initialize default data
   */
  initializeDefaultData() {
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
  }

  /**
   * Initialize SyzyChat
   */
  async initialize() {
    console.log('Initializing SyzyChat...');
    
    // Load conversation history
    this.loadConversationHistory();
    
    // Initialize panel system
    this.initializePanelSystem();
    
    console.log('SyzyChat initialized successfully');
    return this;
  }

  /**
   * Initialize panel system
   */
  initializePanelSystem() {
    console.log('Initializing Panel System...');
    
    // Create the main layout
    this.createMainLayout();
    
    // Render all panels
    this.renderAllPanels();
    
    // Setup event listeners
    this.setupPanelEventListeners();
  }

  /**
   * Create main layout
   */
  createMainLayout() {
    const container = document.getElementById('layout-container');
    if (!container) {
      console.error('Layout container not found');
      return;
    }

    container.innerHTML = `
      <div class="syzychat-layout">
        <div class="left-panel ${this.panelSystem.leftPanelCollapsed ? 'collapsed' : ''}" 
             id="left-panel" 
             style="width: ${this.panelSystem.leftPanelWidth}px; min-width: ${this.panelSystem.leftPanelWidth}px;">
          ${this.createLeftPanelHTML()}
        </div>
        <div class="resizer" id="left-resizer"></div>
        <div class="center-panel" id="center-panel">
          ${this.createCenterPanelHTML()}
        </div>
        <div class="resizer" id="right-resizer"></div>
        <div class="right-panel ${this.panelSystem.rightPanelCollapsed ? 'collapsed' : ''}" 
             id="right-panel"
             style="width: ${this.panelSystem.rightPanelWidth}px; min-width: ${this.panelSystem.rightPanelWidth}px;">
          ${this.createRightPanelHTML()}
        </div>
      </div>
    `;
  }

  /**
   * Create left panel HTML (Projects with Conversations)
   */
  createLeftPanelHTML() {
    return `
      <div class="syzychat-panel">
        <div class="panel-content">
          <div class="project-selector">
            <label for="project-select">Project:</label>
            <select id="project-select" onchange="window.syzyChat.switchProject(this.value)">
              <!-- Projects will be populated here -->
            </select>
            <button class="btn-add-project" onclick="window.syzyChat.addProject()" title="Add Project">+</button>
          </div>
          <div class="conversations-section">
            <div class="conversations-list" id="conversations-list">
              <!-- Conversations will be rendered here -->
            </div>
            <div class="new-conversation-item">
              <button class="btn-add-conversation" onclick="window.syzyChat.addConversation()" title="New Conversation">
                <span class="btn-icon">+</span>
                <span class="btn-text">New Conversation</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Create center panel HTML (Chat)
   */
  createCenterPanelHTML() {
    return `
      <div class="syzychat-container">
        <div class="chat-header">
          <div class="chat-title">SyzyChat</div>
          <div class="chat-controls">
            <button class="panel-toggle" id="left-panel-toggle" onclick="window.syzyChat.toggleLeftPanel()" title="Toggle Projects Panel">📁</button>
            <button class="panel-toggle" id="right-panel-toggle" onclick="window.syzyChat.toggleRightPanel()" title="Toggle Documents Panel">📄</button>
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
    `;
  }

  /**
   * Create right panel HTML (Documents)
   */
  createRightPanelHTML() {
    return `
      <div class="documents-panel">
        <div class="documents-header">
          <h3>Documents</h3>
          <button class="btn-add-document" onclick="window.syzyChat.addDocument()" title="Add Document">+</button>
        </div>
        <div class="documents-content">
          <div class="documents-list" id="documents-list">
            <!-- Documents will be rendered here -->
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Render all panels
   */
  renderAllPanels() {
    this.renderProjects();
    this.renderDocuments();
    this.updatePanelToggleButtons();
  }

  /**
   * Render projects dropdown and conversations list
   */
  renderProjects() {
    this.renderProjectSelector();
    this.renderConversations();
  }

  /**
   * Render project selector dropdown
   */
  renderProjectSelector() {
    const projectSelect = document.getElementById('project-select');
    if (!projectSelect) {
      console.log('Project selector not found');
      return;
    }

    let html = '';
    for (const [id, project] of this.panelSystem.projects) {
      const isSelected = id === this.panelSystem.currentProject;
      html += `<option value="${id}" ${isSelected ? 'selected' : ''}>${project.name}</option>`;
    }
    
    projectSelect.innerHTML = html;
    console.log('Project selector rendered:', this.panelSystem.projects.size, 'projects');
  }

  /**
   * Render conversations for current project
   */
  renderConversations() {
    const conversationsList = document.getElementById('conversations-list');
    if (!conversationsList) {
      console.log('Conversations list not found');
      return;
    }

    // Get conversations for current project
    const currentProject = this.panelSystem.projects.get(this.panelSystem.currentProject);
    if (!currentProject) return;

    let html = '';
    for (const conversationId of currentProject.conversations) {
      const conversation = this.panelSystem.conversations.get(conversationId);
      if (!conversation) continue;

      const isActive = conversationId === this.panelSystem.currentConversation;
      
      html += `
        <div class="conversation-item ${isActive ? 'active' : ''}" data-conversation-id="${conversationId}">
          <div class="conversation-name" onclick="window.syzyChat.switchConversation('${conversationId}')">
            <span class="conversation-title">${conversation.name}</span>
            <span class="conversation-meta">${conversation.messages.length} messages</span>
          </div>
          <div class="conversation-actions">
            <button class="btn-edit" onclick="event.stopPropagation(); window.syzyChat.editConversation('${conversationId}')" title="Rename">✏️</button>
            <button class="btn-delete" onclick="event.stopPropagation(); window.syzyChat.deleteConversation('${conversationId}')" title="Delete">🗑️</button>
          </div>
        </div>
      `;
    }
    
    conversationsList.innerHTML = html;
    console.log('Conversations rendered:', currentProject.conversations.length, 'conversations for project', this.panelSystem.currentProject);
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
          <div class="conversation-name" onclick="window.syzyChat.switchConversation('${convId}')">
            ${conversation.name}
          </div>
          <div class="conversation-actions">
            <button class="btn-edit" onclick="event.stopPropagation(); window.syzyChat.editConversation('${convId}')" title="Rename">✏️</button>
            <button class="btn-delete" onclick="event.stopPropagation(); window.syzyChat.deleteConversation('${convId}')" title="Delete">🗑️</button>
          </div>
        </div>
      `;
    }
    return html;
  }

  // renderConversations() removed - conversations are now shown in renderProjects()

  /**
   * Render documents HTML
   */
  renderDocuments() {
    const documentsList = document.getElementById('documents-list');
    if (!documentsList) return;

    let html = '';
    for (const [id, document] of this.panelSystem.documents) {
      html += `
        <div class="document-item" data-document-id="${id}">
          <div class="document-name" onclick="window.syzyChat.openDocument('${id}')">
            ${document.name}
          </div>
          <div class="document-actions">
            <button class="btn-edit" onclick="event.stopPropagation(); window.syzyChat.editDocument('${id}')" title="Edit">✏️</button>
            <button class="btn-delete" onclick="event.stopPropagation(); window.syzyChat.deleteDocument('${id}')" title="Delete">🗑️</button>
          </div>
        </div>
      `;
    }
    
    if (html === '') {
      html = '<div class="no-documents">No documents yet. Click + to add one.</div>';
    }
    
    documentsList.innerHTML = html;
  }

  /**
   * Setup panel event listeners
   */
  setupPanelEventListeners() {
    // Panel toggle buttons
    const leftToggle = document.getElementById('left-panel-toggle');
    const rightToggle = document.getElementById('right-panel-toggle');
    
    if (leftToggle) {
      leftToggle.addEventListener('click', () => this.toggleLeftPanel());
    }
    
    if (rightToggle) {
      rightToggle.addEventListener('click', () => this.toggleRightPanel());
    }
    
    // Setup resizers
    this.setupResizers();
  }

  /**
   * Setup resizable panels
   */
  setupResizers() {
    const leftResizer = document.getElementById('left-resizer');
    const rightResizer = document.getElementById('right-resizer');
    const leftPanel = document.getElementById('left-panel');
    const rightPanel = document.getElementById('right-panel');
    const centerPanel = document.getElementById('center-panel');

    if (leftResizer && leftPanel && centerPanel) {
      this.setupResizer(leftResizer, leftPanel, centerPanel, 'left');
    }

    if (rightResizer && rightPanel && centerPanel) {
      this.setupResizer(rightResizer, rightPanel, centerPanel, 'right');
    }
  }

  /**
   * Setup individual resizer
   */
  setupResizer(resizer, panel1, panel2, side) {
    let isResizing = false;

    resizer.addEventListener('mousedown', (e) => {
      isResizing = true;
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
      if (!isResizing) return;

      const containerRect = document.querySelector('.syzychat-layout').getBoundingClientRect();
      const containerWidth = containerRect.width;
      
      let newWidth;
      if (side === 'left') {
        newWidth = e.clientX - containerRect.left;
        this.panelSystem.leftPanelWidth = Math.max(200, Math.min(600, newWidth));
        panel1.style.width = this.panelSystem.leftPanelWidth + 'px';
        panel1.style.minWidth = this.panelSystem.leftPanelWidth + 'px';
      } else {
        newWidth = containerRect.right - e.clientX;
        this.panelSystem.rightPanelWidth = Math.max(200, Math.min(600, newWidth));
        panel2.style.width = this.panelSystem.rightPanelWidth + 'px';
        panel2.style.minWidth = this.panelSystem.rightPanelWidth + 'px';
      }
    });

    document.addEventListener('mouseup', () => {
      if (isResizing) {
        isResizing = false;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    });
  }

  /**
   * Toggle left panel (Projects & Conversations)
   */
  toggleLeftPanel() {
    this.panelSystem.leftPanelCollapsed = !this.panelSystem.leftPanelCollapsed;
    const leftPanel = document.getElementById('left-panel');
    if (leftPanel) {
      leftPanel.classList.toggle('collapsed', this.panelSystem.leftPanelCollapsed);
      if (!this.panelSystem.leftPanelCollapsed) {
        // Restore width when expanding
        leftPanel.style.width = this.panelSystem.leftPanelWidth + 'px';
        leftPanel.style.minWidth = this.panelSystem.leftPanelWidth + 'px';
      } else {
        // Clear width when collapsing
        leftPanel.style.width = '0px';
        leftPanel.style.minWidth = '0px';
      }
    }
    this.updatePanelToggleButtons();
    console.log('Left panel toggled, collapsed:', this.panelSystem.leftPanelCollapsed);
  }

  /**
   * Toggle right panel (Documents)
   */
  toggleRightPanel() {
    this.panelSystem.rightPanelCollapsed = !this.panelSystem.rightPanelCollapsed;
    const rightPanel = document.getElementById('right-panel');
    if (rightPanel) {
      rightPanel.classList.toggle('collapsed', this.panelSystem.rightPanelCollapsed);
      if (!this.panelSystem.rightPanelCollapsed) {
        // Restore width when expanding
        rightPanel.style.width = this.panelSystem.rightPanelWidth + 'px';
        rightPanel.style.minWidth = this.panelSystem.rightPanelWidth + 'px';
      } else {
        // Clear width when collapsing
        rightPanel.style.width = '0px';
        rightPanel.style.minWidth = '0px';
      }
    }
    this.updatePanelToggleButtons();
    console.log('Right panel toggled, collapsed:', this.panelSystem.rightPanelCollapsed);
  }

  /**
   * Update panel toggle button states
   */
  updatePanelToggleButtons() {
    const leftToggle = document.getElementById('left-panel-toggle');
    const rightToggle = document.getElementById('right-panel-toggle');
    
    if (leftToggle) {
      leftToggle.classList.toggle('active', this.panelSystem.leftPanelCollapsed);
    }
    if (rightToggle) {
      rightToggle.classList.toggle('active', this.panelSystem.rightPanelCollapsed);
    }
  }

  /**
   * Toggle project expansion
   */
  toggleProject(projectId) {
    const project = this.panelSystem.projects.get(projectId);
    if (project) {
      project.expanded = !project.expanded;
      this.renderProjects();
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
      this.renderProjects();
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
        this.renderProjects();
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
        
        this.renderProjects();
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
      
      this.renderProjects();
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
        this.renderProjects();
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
      
      this.renderProjects();
    }
  }

  /**
   * Switch to a conversation
   */
  switchConversation(conversationId) {
    this.panelSystem.currentConversation = conversationId;
    this.renderProjects();
    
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
    this.renderProjects();
    
    // Emit event for external handling
    if (this.options.onProjectSwitch) {
      this.options.onProjectSwitch(projectId);
    }
  }

  /**
   * Add new document
   */
  addDocument() {
    const name = prompt('Enter document name:');
    if (name && name.trim()) {
      const id = 'doc-' + Date.now();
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
   * Create a new conversation when chat starts
   */
  createConversationFromChat() {
    // Check if we already have a conversation for this chat
    if (this.panelSystem.conversations.has(this.panelSystem.currentConversation)) {
      return this.panelSystem.currentConversation;
    }
    
    // Create a new conversation
    const conversationId = 'conv-' + Date.now();
    const conversationName = 'New Conversation';
    
    this.panelSystem.conversations.set(conversationId, {
      id: conversationId,
      name: conversationName,
      projectId: this.panelSystem.currentProject,
      messages: [],
      createdAt: new Date().toISOString(),
      lastActivity: new Date().toISOString()
    });
    
    // Add to current project
    const currentProject = this.panelSystem.projects.get(this.panelSystem.currentProject);
    if (currentProject) {
      currentProject.conversations.push(conversationId);
    }
    
    // Set as current conversation
    this.panelSystem.currentConversation = conversationId;
    
    // Re-render the list
    this.renderProjects();
    
    console.log('Created new conversation:', conversationId);
    return conversationId;
  }

  /**
   * Update conversation name using AI
   */
  async updateConversationNameWithAI(conversationId, firstMessage) {
    const conversation = this.panelSystem.conversations.get(conversationId);
    if (!conversation || conversation.name !== 'New Conversation') {
      return;
    }

    try {
      // Use AI to generate a better title
      const title = await this.generateConversationTitle(firstMessage);
      if (title) {
        conversation.name = title;
        conversation.lastActivity = new Date().toISOString();
        this.renderProjects();
        console.log('Updated conversation title with AI:', title);
      }
    } catch (error) {
      console.error('Failed to generate AI title:', error);
      // Fallback to simple title
      this.updateConversationName(conversationId, firstMessage);
    }
  }

  /**
   * Generate conversation title using AI
   */
  async generateConversationTitle(message) {
    try {
      const response = await fetch(this.options.backendUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: 'Generate a short, descriptive title (max 50 characters) for a conversation that starts with this message. Return only the title, no quotes or extra text.'
            },
            {
              role: 'user',
              content: message
            }
          ]
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      return data.reply ? data.reply.trim() : null;
    } catch (error) {
      console.error('AI title generation failed:', error);
      return null;
    }
  }

  /**
   * Update conversation name based on first message (fallback)
   */
  updateConversationName(conversationId, firstMessage) {
    const conversation = this.panelSystem.conversations.get(conversationId);
    if (conversation && conversation.name === 'New Conversation') {
      // Extract a meaningful name from the first message
      let newName = firstMessage.substring(0, 50);
      if (firstMessage.length > 50) {
        newName += '...';
      }
      conversation.name = newName;
      conversation.lastActivity = new Date().toISOString();
      this.renderProjects();
    }
  }

  /**
   * Add message to conversation history
   */
  addMessageToConversation(conversationId, role, content, options = {}) {
    const conversation = this.panelSystem.conversations.get(conversationId);
    if (!conversation) return;

    const message = {
      role: role,
      content: content,
      options: options,
      timestamp: new Date().toISOString()
    };

    conversation.messages.push(message);
    conversation.lastActivity = new Date().toISOString();

    // Save to localStorage
    this.saveConversationHistory();

    console.log('Added message to conversation:', conversationId, 'Total messages:', conversation.messages.length);
  }

  /**
   * Load conversation history from localStorage
   */
  loadConversationHistory() {
    try {
      const saved = localStorage.getItem('syzychat-conversations');
      if (saved) {
        const data = JSON.parse(saved);
        
        // Restore conversations
        if (data.conversations) {
          for (const [id, conv] of Object.entries(data.conversations)) {
            this.panelSystem.conversations.set(id, conv);
          }
        }
        
        // Restore projects with conversations
        if (data.projects) {
          for (const [id, project] of Object.entries(data.projects)) {
            this.panelSystem.projects.set(id, project);
          }
        }
        
        console.log('Loaded conversation history:', this.panelSystem.conversations.size, 'conversations');
      }
    } catch (error) {
      console.error('Failed to load conversation history:', error);
    }
  }

  /**
   * Save conversation history to localStorage
   */
  saveConversationHistory() {
    try {
      const data = {
        conversations: Object.fromEntries(this.panelSystem.conversations),
        projects: Object.fromEntries(this.panelSystem.projects),
        currentProject: this.panelSystem.currentProject,
        currentConversation: this.panelSystem.currentConversation,
        timestamp: new Date().toISOString()
      };
      
      localStorage.setItem('syzychat-conversations', JSON.stringify(data));
      console.log('Saved conversation history');
    } catch (error) {
      console.error('Failed to save conversation history:', error);
    }
  }

  /**
   * Get status information
   */
  getStatus() {
    return {
      openRouter: this.options.openRouterApiKey ? 'Connected' : 'Not configured',
      darkMode: this.options.darkMode ? 'Enabled' : 'Disabled',
      features: {
        emoji: this.options.enableEmoji,
        markdown: this.options.enableMarkdown,
        mermaid: this.options.enableMermaid,
        html: this.options.enableHTML,
        darkMode: this.options.enableDarkMode
      },
      panelSystem: this.panelSystem ? 'initialized' : 'not configured'
    };
  }
}

// Make SyzyChat available globally
window.SyzyChat = SyzyChat;