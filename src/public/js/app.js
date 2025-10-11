// Syzychat Frontend Application
class SyzychatApp {
  constructor() {
    this.currentProject = null;
    this.conversations = new Map();
    this.tabs = new Map();
    this.activeTab = null;
    this.init();
  }

  async init() {
    this.setupEventListeners();
    await this.loadProjects();
  }

  setupEventListeners() {
    document.getElementById('newProjectBtn').addEventListener('click', () => this.createProject());
    document.getElementById('newConversationBtn').addEventListener('click', () => this.createConversation());
    document.getElementById('searchBtn').addEventListener('click', () => this.openSearch());
    document.getElementById('projectSelect').addEventListener('change', (e) => this.selectProject(e.target.value));
  }

  async loadProjects() {
    try {
      const response = await fetch('/api/projects');
      const projects = await response.json();
      const select = document.getElementById('projectSelect');
      
      // Clear existing options except the first one
      select.innerHTML = '<option value="">Select a project...</option>';
      
      projects.forEach(project => {
        const option = document.createElement('option');
        option.value = project.id;
        option.textContent = project.name;
        select.appendChild(option);
      });
    } catch (error) {
      console.error('Failed to load projects:', error);
      this.showError('Failed to load projects');
    }
  }

  async createProject() {
    const name = prompt('Enter project name:');
    if (!name) return;

    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });

      if (!response.ok) throw new Error('Failed to create project');

      const project = await response.json();
      await this.loadProjects();
      document.getElementById('projectSelect').value = project.id;
      await this.selectProject(project.id);
    } catch (error) {
      console.error('Failed to create project:', error);
      this.showError('Failed to create project');
    }
  }

  async selectProject(projectId) {
    if (!projectId) {
      this.currentProject = null;
      document.getElementById('newConversationBtn').disabled = true;
      document.getElementById('searchBtn').disabled = true;
      return;
    }

    try {
      const response = await fetch(`/api/projects/${projectId}`);
      if (!response.ok) throw new Error('Failed to load project');

      this.currentProject = await response.json();
      document.getElementById('newConversationBtn').disabled = false;
      document.getElementById('searchBtn').disabled = false;

      // Load conversations
      await this.loadConversations(projectId);

      // Reindex messages for RAG
      await this.reindexProject(projectId);
    } catch (error) {
      console.error('Failed to select project:', error);
      this.showError('Failed to load project');
    }
  }

  async loadConversations(projectId) {
    try {
      const response = await fetch(`/api/projects/${projectId}/conversations`);
      const conversations = await response.json();

      // Clear existing conversation panels
      this.conversations.clear();
      
      // Open each conversation in the layout
      conversations.forEach(conversation => {
        this.openConversation(conversation);
      });
    } catch (error) {
      console.error('Failed to load conversations:', error);
    }
  }

  async createConversation() {
    if (!this.currentProject) return;

    const name = prompt('Enter conversation name:');
    if (!name) return;

    try {
      const response = await fetch(`/api/projects/${this.currentProject.id}/conversations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });

      if (!response.ok) throw new Error('Failed to create conversation');

      const conversation = await response.json();
      this.openConversation(conversation);
    } catch (error) {
      console.error('Failed to create conversation:', error);
      this.showError('Failed to create conversation');
    }
  }

  openConversation(conversation) {
    if (this.tabs.has(conversation.id)) {
      this.switchTab(conversation.id);
      return;
    }

    this.conversations.set(conversation.id, conversation);
    this.createConversationTab(conversation);
  }

  createConversationTab(conversation) {
    const tabsContainer = document.getElementById('tabs');
    const contentContainer = document.getElementById('tabContent');

    // Create tab button
    const tab = document.createElement('button');
    tab.className = 'tab';
    tab.dataset.tabId = conversation.id;
    
    const tabTitle = document.createElement('span');
    tabTitle.textContent = conversation.name;
    tab.appendChild(tabTitle);
    
    const closeBtn = document.createElement('button');
    closeBtn.className = 'tab-close';
    closeBtn.textContent = '×';
    closeBtn.onclick = (e) => {
      e.stopPropagation();
      this.closeTab(conversation.id);
    };
    tab.appendChild(closeBtn);
    
    tab.onclick = () => this.switchTab(conversation.id);
    tabsContainer.appendChild(tab);

    // Create tab content panel
    const template = document.getElementById('conversationTemplate');
    const panel = template.content.cloneNode(true);
    const panelDiv = document.createElement('div');
    panelDiv.className = 'tab-panel';
    panelDiv.dataset.tabId = conversation.id;
    panelDiv.appendChild(panel);
    contentContainer.appendChild(panelDiv);

    // Setup panel
    this.setupConversationPanel(conversation.id, panelDiv);

    // Store tab reference
    this.tabs.set(conversation.id, { tab, panel: panelDiv });

    // Activate the tab
    this.switchTab(conversation.id);
  }

  setupConversationPanel(conversationId, element) {
    const conversation = this.conversations.get(conversationId);
    
    // Set conversation title
    element.querySelector('.conversation-title').textContent = conversation.name;
    
    // Load messages
    this.loadMessages(conversationId, element);
    
    // Setup event listeners
    const sendBtn = element.querySelector('.send-btn');
    const messageInput = element.querySelector('.message-input');
    
    sendBtn.addEventListener('click', () => this.sendMessage(conversationId, element));
    messageInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage(conversationId, element);
      }
    });

    element.querySelector('.close-conversation-btn').addEventListener('click', () => {
      this.closeTab(conversationId);
    });
  }

  switchTab(tabId) {
    // Deactivate all tabs
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

    // Activate selected tab
    const tabData = this.tabs.get(tabId);
    if (tabData) {
      tabData.tab.classList.add('active');
      tabData.panel.classList.add('active');
      this.activeTab = tabId;
    }
  }

  closeTab(tabId) {
    const tabData = this.tabs.get(tabId);
    if (!tabData) return;

    // Remove elements
    tabData.tab.remove();
    tabData.panel.remove();

    // Remove from maps
    this.tabs.delete(tabId);
    this.conversations.delete(tabId);

    // Switch to another tab if this was active
    if (this.activeTab === tabId) {
      const remainingTabs = Array.from(this.tabs.keys());
      if (remainingTabs.length > 0) {
        this.switchTab(remainingTabs[0]);
      } else {
        this.activeTab = null;
      }
    }
  }

  async loadMessages(conversationId, element) {
    try {
      const response = await fetch(`/api/conversations/${conversationId}/messages`);
      const messages = await response.json();
      
      const messagesContainer = element.querySelector('.messages-container');
      messagesContainer.innerHTML = '';
      
      messages.forEach(message => {
        this.appendMessage(messagesContainer, message);
      });

      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  }

  appendMessage(container, message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${message.role}`;
    
    const contentDiv = document.createElement('div');
    contentDiv.textContent = message.content;
    messageDiv.appendChild(contentDiv);
    
    const timestampDiv = document.createElement('div');
    timestampDiv.className = 'message-timestamp';
    timestampDiv.textContent = new Date(message.timestamp).toLocaleString();
    messageDiv.appendChild(timestampDiv);
    
    container.appendChild(messageDiv);
  }

  async sendMessage(conversationId, element) {
    const messageInput = element.querySelector('.message-input');
    const content = messageInput.value.trim();
    
    if (!content) return;

    try {
      // Send user message
      const response = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'user', content })
      });

      if (!response.ok) throw new Error('Failed to send message');

      messageInput.value = '';
      
      // Reload messages
      await this.loadMessages(conversationId, element);
      
      // Get suggestions
      await this.updateSuggestions(conversationId, content, element);
      
      // Simulate assistant response (in a real app, this would call an LLM)
      await this.sendAssistantResponse(conversationId, content, element);
    } catch (error) {
      console.error('Failed to send message:', error);
      this.showError('Failed to send message');
    }
  }

  async sendAssistantResponse(conversationId, userMessage, element) {
    // Simulate a simple response (in production, integrate with an LLM)
    const response = `I received your message: "${userMessage}". This is a demo response. In production, this would be powered by an AI model.`;
    
    try {
      await fetch(`/api/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'assistant', content: response })
      });

      await this.loadMessages(conversationId, element);
    } catch (error) {
      console.error('Failed to send assistant response:', error);
    }
  }

  async updateSuggestions(conversationId, recentContext, element) {
    try {
      const response = await fetch(`/api/conversations/${conversationId}/suggestions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recentContext, topK: 3 })
      });

      if (!response.ok) return;

      const suggestions = await response.json();
      const suggestionsList = element.querySelector('.suggestions-list');
      suggestionsList.innerHTML = '';

      if (suggestions.length === 0) {
        suggestionsList.innerHTML = '<div style="padding: 10px; color: #888; font-size: 12px;">No related context found</div>';
        return;
      }

      suggestions.forEach(suggestion => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        
        const meta = document.createElement('div');
        meta.className = 'suggestion-meta';
        meta.textContent = `From: ${suggestion.conversationName} • Similarity: ${(suggestion.similarity * 100).toFixed(1)}%`;
        
        const content = document.createElement('div');
        content.className = 'suggestion-content';
        content.textContent = suggestion.content;
        content.title = suggestion.content;
        
        item.appendChild(meta);
        item.appendChild(content);
        suggestionsList.appendChild(item);
      });
    } catch (error) {
      console.error('Failed to update suggestions:', error);
    }
  }

  async reindexProject(projectId) {
    try {
      await fetch(`/api/projects/${projectId}/reindex`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      console.log('Project reindexed for RAG');
    } catch (error) {
      console.error('Failed to reindex project:', error);
    }
  }

  openSearch() {
    if (!this.currentProject) return;

    const searchId = 'search-panel';
    if (this.tabs.has(searchId)) {
      this.switchTab(searchId);
      return;
    }

    this.createSearchTab();
  }

  createSearchTab() {
    const searchId = 'search-panel';
    const tabsContainer = document.getElementById('tabs');
    const contentContainer = document.getElementById('tabContent');

    // Create tab button
    const tab = document.createElement('button');
    tab.className = 'tab';
    tab.dataset.tabId = searchId;
    
    const tabTitle = document.createElement('span');
    tabTitle.textContent = '🔍 Search';
    tab.appendChild(tabTitle);
    
    const closeBtn = document.createElement('button');
    closeBtn.className = 'tab-close';
    closeBtn.textContent = '×';
    closeBtn.onclick = (e) => {
      e.stopPropagation();
      this.closeTab(searchId);
    };
    tab.appendChild(closeBtn);
    
    tab.onclick = () => this.switchTab(searchId);
    tabsContainer.appendChild(tab);

    // Create search panel
    const template = document.getElementById('searchTemplate');
    const panel = template.content.cloneNode(true);
    const panelDiv = document.createElement('div');
    panelDiv.className = 'tab-panel';
    panelDiv.dataset.tabId = searchId;
    panelDiv.appendChild(panel);
    contentContainer.appendChild(panelDiv);

    // Setup search functionality
    const searchBtn = panelDiv.querySelector('.search-execute-btn');
    const searchQuery = panelDiv.querySelector('.search-query');
    
    searchBtn.addEventListener('click', () => this.executeSearch(panelDiv));
    searchQuery.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.executeSearch(panelDiv);
      }
    });

    // Store tab reference
    this.tabs.set(searchId, { tab, panel: panelDiv });

    // Activate the tab
    this.switchTab(searchId);
  }

  async executeSearch(element) {
    if (!this.currentProject) return;

    const searchQuery = element.querySelector('.search-query');
    const query = searchQuery.value.trim();
    
    if (!query) return;

    try {
      const response = await fetch(`/api/projects/${this.currentProject.id}/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, topK: 10 })
      });

      if (!response.ok) throw new Error('Search failed');

      const results = await response.json();
      this.displaySearchResults(element, results);
    } catch (error) {
      console.error('Search failed:', error);
      this.showError('Search failed');
    }
  }

  displaySearchResults(element, results) {
    const resultsContainer = element.querySelector('.search-results');
    resultsContainer.innerHTML = '';

    if (results.length === 0) {
      resultsContainer.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🔍</div><div class="empty-state-text">No results found</div></div>';
      return;
    }

    results.forEach(result => {
      const item = document.createElement('div');
      item.className = 'search-result-item';
      
      const header = document.createElement('div');
      header.className = 'search-result-header';
      
      const conversation = document.createElement('div');
      conversation.className = 'search-result-conversation';
      conversation.textContent = result.conversationName;
      
      const similarity = document.createElement('div');
      similarity.className = 'search-result-similarity';
      similarity.textContent = `${(result.similarity * 100).toFixed(1)}% match`;
      
      header.appendChild(conversation);
      header.appendChild(similarity);
      
      const content = document.createElement('div');
      content.className = 'search-result-content';
      content.textContent = result.content;
      
      const meta = document.createElement('div');
      meta.className = 'search-result-meta';
      meta.textContent = `${result.role} • ${new Date(result.timestamp).toLocaleString()}`;
      
      item.appendChild(header);
      item.appendChild(content);
      item.appendChild(meta);
      
      resultsContainer.appendChild(item);
    });
  }

  showError(message) {
    alert(message); // In production, use a better notification system
  }
}

// Initialize the app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new SyzychatApp());
} else {
  new SyzychatApp();
}
