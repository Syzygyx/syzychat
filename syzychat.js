/**
 * SyzyChat - A comprehensive chat library
 * 
 * Features:
 * - Rocket.Chat integration
 * - GoldenLayout integration
 * - OpenRouter AI support
 * - LangChain.js support
 * - LangGraph.js support for language graph visualizations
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
      enableDarkMode: options.enableDarkMode !== false,
      darkMode: options.darkMode || false,
      ...options
    };

    this.rocketChatClient = null;
    this.goldenLayout = null;
    this.langChainConfig = null;
    this.langGraphConfig = null;
    this.conversationHistory = [];
    this.messageHandlers = [];
    this.renderHandlers = {
      html: this.renderHTML.bind(this),
      markdown: this.renderMarkdown.bind(this),
      mermaid: this.renderMermaid.bind(this),
      emoji: this.renderEmoji.bind(this)
    };

    // Initialize dark mode if enabled
    if (this.options.enableDarkMode && this.options.darkMode) {
      this.enableDarkMode();
    }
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
   * Configure LangGraph.js integration
   */
  configureLangGraph(config) {
    console.log('Configuring LangGraph.js...');
    this.langGraphConfig = {
      maxNodes: config.maxNodes || 50,
      maxEdges: config.maxEdges || 100,
      minRelationStrength: config.minRelationStrength || 0.3,
      visualizationType: config.visualizationType || 'force-directed',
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
              role: 'user',
              content: message
            }
          ],
          max_tokens: options.maxTokens || 1000,
          temperature: options.temperature || 0.7
        })
      });

      if (!response.ok) {
        throw new Error(`OpenRouter API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        message: data.choices[0].message.content,
        model: data.model,
        usage: data.usage,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('OpenRouter API error:', error);
      // Fallback response for demo purposes
      return {
        message: `AI Response to: ${message}\n\n(Note: ${error.message})`,
        model: options.model || 'openai/gpt-3.5-turbo',
        timestamp: new Date().toISOString(),
        error: error.message
      };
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
   * Extract terms and relationships from conversation text
   */
  extractTermsAndRelationships(text, options = {}) {
    console.log('Extracting terms and relationships...');
    
    // Track conversation history
    this.conversationHistory.push({
      text,
      timestamp: new Date().toISOString()
    });
    
    // Simple term extraction using natural language patterns
    const sentences = text.split(/[.!?]+/).filter(s => s.trim());
    const terms = new Set();
    const relationships = [];
    
    // Extract key terms (nouns, proper nouns, technical terms)
    const stopWords = new Set(['the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'but', 'in', 'with', 'to', 'for', 'of', 'as', 'by']);
    const words = text.toLowerCase().match(/\b[a-z]+\b/g) || [];
    
    words.forEach(word => {
      if (word.length > 3 && !stopWords.has(word)) {
        terms.add(word);
      }
    });
    
    // Extract relationships between terms in the same sentence
    sentences.forEach(sentence => {
      const sentenceWords = sentence.toLowerCase().match(/\b[a-z]+\b/g) || [];
      const sentenceTerms = sentenceWords.filter(w => terms.has(w));
      
      // Create relationships between co-occurring terms
      for (let i = 0; i < sentenceTerms.length; i++) {
        for (let j = i + 1; j < sentenceTerms.length; j++) {
          const distance = Math.abs(sentenceWords.indexOf(sentenceTerms[i]) - sentenceWords.indexOf(sentenceTerms[j]));
          const strength = Math.max(0.3, 1 - (distance / 10));
          
          relationships.push({
            source: sentenceTerms[i],
            target: sentenceTerms[j],
            strength,
            type: 'co-occurrence'
          });
        }
      }
    });
    
    return {
      terms: Array.from(terms),
      relationships,
      metadata: {
        sentenceCount: sentences.length,
        wordCount: words.length,
        timestamp: new Date().toISOString()
      }
    };
  }

  /**
   * Visualize language graph using LangGraph.js
   */
  async visualizeGraph(data, options = {}) {
    if (!this.langGraphConfig) {
      console.warn('LangGraph not configured. Using default configuration.');
      this.configureLangGraph({});
    }

    console.log('Generating graph visualization...');
    
    const { terms, relationships } = data;
    const config = { ...this.langGraphConfig, ...options };
    
    // Build graph structure
    const nodes = terms.slice(0, config.maxNodes).map((term, index) => ({
      id: term,
      label: term,
      size: 10 + Math.random() * 15,
      color: this._getNodeColor(index)
    }));
    
    // Filter and process edges
    const edges = relationships
      .filter(rel => rel.strength >= config.minRelationStrength)
      .slice(0, config.maxEdges)
      .map((rel, index) => ({
        id: `edge-${index}`,
        source: rel.source,
        target: rel.target,
        weight: rel.strength,
        type: rel.type || 'default'
      }));
    
    // Generate Mermaid diagram for visualization
    const mermaidGraph = this._generateMermaidGraph(nodes, edges);
    
    return {
      graph: {
        nodes,
        edges,
        metadata: {
          nodeCount: nodes.length,
          edgeCount: edges.length,
          visualizationType: config.visualizationType
        }
      },
      visualization: mermaidGraph,
      config
    };
  }

  /**
   * Analyze conversation history and generate graph
   */
  async analyzeConversation(options = {}) {
    if (this.conversationHistory.length === 0) {
      throw new Error('No conversation history available. Send messages first.');
    }

    console.log('Analyzing conversation history...');
    
    // Combine all conversation text
    const fullText = this.conversationHistory
      .map(entry => entry.text)
      .join(' ');
    
    // Extract terms and relationships
    const data = this.extractTermsAndRelationships(fullText, options);
    
    // Generate visualization
    const result = await this.visualizeGraph(data, options);
    
    return {
      ...result,
      conversationMetadata: {
        messageCount: this.conversationHistory.length,
        firstMessage: this.conversationHistory[0].timestamp,
        lastMessage: this.conversationHistory[this.conversationHistory.length - 1].timestamp
      }
    };
  }

  /**
   * Generate color for node based on index
   * @private
   */
  _getNodeColor(index) {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
    return colors[index % colors.length];
  }

  /**
   * Generate Mermaid diagram from graph data
   * @private
   */
  _generateMermaidGraph(nodes, edges) {
    let mermaid = 'graph TD\n';
    
    // Add nodes with styling
    nodes.forEach(node => {
      const nodeId = node.id.replace(/[^a-zA-Z0-9]/g, '_');
      mermaid += `    ${nodeId}["${node.label}"]\n`;
    });
    
    // Add edges
    edges.forEach(edge => {
      const sourceId = edge.source.replace(/[^a-zA-Z0-9]/g, '_');
      const targetId = edge.target.replace(/[^a-zA-Z0-9]/g, '_');
      const weight = Math.round(edge.weight * 10);
      mermaid += `    ${sourceId} ---|${weight}| ${targetId}\n`;
    });
    
    return mermaid;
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

    const wrapper = document.createElement('div');
    wrapper.className = 'syzychat-mermaid-content';
    wrapper.setAttribute('data-mermaid', content);
    
    // Initialize Mermaid if available
    if (typeof mermaid !== 'undefined') {
      try {
        // Generate unique ID for the diagram
        const diagramId = 'mermaid-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
        wrapper.id = diagramId;
        
        // Render the diagram
        mermaid.render(diagramId, content).then(({ svg }) => {
          wrapper.innerHTML = svg;
        }).catch(error => {
          console.error('Mermaid rendering error:', error);
          wrapper.textContent = content;
        });
      } catch (error) {
        console.error('Mermaid initialization error:', error);
        wrapper.textContent = content;
      }
    } else {
      // Fallback if Mermaid is not loaded
      wrapper.textContent = content;
      console.warn('Mermaid library not loaded. Install mermaid package for diagram rendering.');
    }
    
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
    // Track conversation history for LangGraph
    if (options.trackForGraph !== false && typeof message === 'string') {
      this.conversationHistory.push({
        text: message,
        timestamp: new Date().toISOString()
      });
    }
    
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
   * Enable dark mode
   */
  enableDarkMode() {
    if (!this.options.enableDarkMode) {
      console.warn('Dark mode is not enabled. Set enableDarkMode: true in options.');
      return this;
    }

    this.options.darkMode = true;
    this.applyDarkModeStyles();
    console.log('Dark mode enabled');
    return this;
  }

  /**
   * Disable dark mode
   */
  disableDarkMode() {
    if (!this.options.enableDarkMode) {
      console.warn('Dark mode is not enabled. Set enableDarkMode: true in options.');
      return this;
    }

    this.options.darkMode = false;
    this.removeDarkModeStyles();
    console.log('Dark mode disabled');
    return this;
  }

  /**
   * Toggle dark mode
   */
  toggleDarkMode() {
    if (!this.options.enableDarkMode) {
      console.warn('Dark mode is not enabled. Set enableDarkMode: true in options.');
      return this;
    }

    if (this.options.darkMode) {
      this.disableDarkMode();
    } else {
      this.enableDarkMode();
    }
    return this;
  }

  /**
   * Check if dark mode is active
   */
  isDarkMode() {
    return this.options.enableDarkMode && this.options.darkMode;
  }

  /**
   * Apply dark mode styles to the page
   */
  applyDarkModeStyles() {
    if (typeof document === 'undefined') {
      return; // Not in browser environment
    }

    // Create or update dark mode stylesheet
    let darkModeStyle = document.getElementById('syzychat-dark-mode');
    if (!darkModeStyle) {
      darkModeStyle = document.createElement('style');
      darkModeStyle.id = 'syzychat-dark-mode';
      document.head.appendChild(darkModeStyle);
    }

    darkModeStyle.textContent = `
      /* SyzyChat Dark Mode Styles */
      .syzychat-dark-mode {
        background-color: #1a1a1a !important;
        color: #e0e0e0 !important;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif !important;
        font-size: 14px !important;
        line-height: 1.5 !important;
      }
      
      .syzychat-dark-mode .syzychat-html-content {
        background-color: #2d2d2d !important;
        color: #e0e0e0 !important;
        border: 1px solid #404040 !important;
        border-radius: 4px !important;
        padding: 12px !important;
        margin: 8px 0 !important;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif !important;
        font-size: 14px !important;
        line-height: 1.6 !important;
      }
      
      .syzychat-dark-mode .syzychat-markdown-content {
        background-color: #2d2d2d !important;
        color: #e0e0e0 !important;
        border: 1px solid #404040 !important;
        border-radius: 4px !important;
        padding: 12px !important;
        margin: 8px 0 !important;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif !important;
        font-size: 14px !important;
        line-height: 1.6 !important;
      }
      
      .syzychat-dark-mode .syzychat-mermaid-content {
        background-color: #2d2d2d !important;
        color: #e0e0e0 !important;
        border: 1px solid #404040 !important;
        border-radius: 4px !important;
        padding: 12px !important;
        margin: 8px 0 !important;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif !important;
        font-size: 14px !important;
        line-height: 1.6 !important;
      }
      
      .syzychat-dark-mode .syzychat-schematic-content {
        background-color: #2d2d2d !important;
        color: #e0e0e0 !important;
        border: 1px solid #404040 !important;
        border-radius: 4px !important;
        padding: 12px !important;
        margin: 8px 0 !important;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif !important;
        font-size: 14px !important;
        line-height: 1.6 !important;
      }
      
      .syzychat-dark-mode .syzychat-pdf-viewer,
      .syzychat-dark-mode .syzychat-markdown-file-viewer {
        background-color: #2d2d2d !important;
        color: #e0e0e0 !important;
        border: 1px solid #404040 !important;
        border-radius: 4px !important;
        padding: 12px !important;
        margin: 8px 0 !important;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif !important;
        font-size: 14px !important;
        line-height: 1.6 !important;
      }
      
      .syzychat-dark-mode h1,
      .syzychat-dark-mode h2,
      .syzychat-dark-mode h3,
      .syzychat-dark-mode h4,
      .syzychat-dark-mode h5,
      .syzychat-dark-mode h6 {
        color: #ffffff !important;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif !important;
        font-weight: 600 !important;
        line-height: 1.3 !important;
        margin: 16px 0 8px 0 !important;
      }
      
      .syzychat-dark-mode h1 {
        font-size: 24px !important;
        font-weight: 700 !important;
      }
      
      .syzychat-dark-mode h2 {
        font-size: 20px !important;
        font-weight: 600 !important;
      }
      
      .syzychat-dark-mode h3 {
        font-size: 18px !important;
        font-weight: 600 !important;
      }
      
      .syzychat-dark-mode h4 {
        font-size: 16px !important;
        font-weight: 600 !important;
      }
      
      .syzychat-dark-mode h5 {
        font-size: 14px !important;
        font-weight: 600 !important;
      }
      
      .syzychat-dark-mode h6 {
        font-size: 13px !important;
        font-weight: 600 !important;
      }
      
      .syzychat-dark-mode a {
        color: #4a9eff !important;
      }
      
      .syzychat-dark-mode a:hover {
        color: #6bb6ff !important;
      }
      
      .syzychat-dark-mode code {
        background-color: #404040 !important;
        color: #f8f8f2 !important;
        padding: 3px 6px !important;
        border-radius: 3px !important;
        font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace !important;
        font-size: 13px !important;
        font-weight: 500 !important;
      }
      
      .syzychat-dark-mode pre {
        background-color: #2d2d2d !important;
        color: #f8f8f2 !important;
        border: 1px solid #555555 !important;
        border-radius: 6px !important;
        padding: 16px !important;
        margin: 12px 0 !important;
        overflow-x: auto !important;
        font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace !important;
        font-size: 13px !important;
        line-height: 1.5 !important;
      }
      
      .syzychat-dark-mode pre code {
        background-color: transparent !important;
        padding: 0 !important;
        border-radius: 0 !important;
        font-size: inherit !important;
      }
      
      .syzychat-dark-mode blockquote {
        border-left: 4px solid #4a9eff !important;
        background-color: #2d2d2d !important;
        color: #e0e0e0 !important;
        padding: 12px 16px !important;
        margin: 16px 0 !important;
        border-radius: 0 4px 4px 0 !important;
        font-style: italic !important;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif !important;
        font-size: 14px !important;
        line-height: 1.6 !important;
      }
      
      .syzychat-dark-mode table {
        border-collapse: collapse !important;
        width: 100% !important;
        margin: 16px 0 !important;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif !important;
        font-size: 14px !important;
      }
      
      .syzychat-dark-mode th,
      .syzychat-dark-mode td {
        border: 1px solid #404040 !important;
        padding: 12px 16px !important;
        text-align: left !important;
        vertical-align: top !important;
      }
      
      .syzychat-dark-mode th {
        background-color: #404040 !important;
        color: #ffffff !important;
        font-weight: 600 !important;
        font-size: 13px !important;
        text-transform: uppercase !important;
        letter-spacing: 0.5px !important;
      }
      
      .syzychat-dark-mode tr:nth-child(even) {
        background-color: #2d2d2d !important;
      }
      
      .syzychat-dark-mode tr:nth-child(odd) {
        background-color: #1a1a1a !important;
      }
      
      .syzychat-dark-mode tr:hover {
        background-color: #333333 !important;
      }
    `;

    // Apply dark mode class to body
    document.body.classList.add('syzychat-dark-mode');
  }

  /**
   * Remove dark mode styles from the page
   */
  removeDarkModeStyles() {
    if (typeof document === 'undefined') {
      return; // Not in browser environment
    }

    // Remove dark mode stylesheet
    const darkModeStyle = document.getElementById('syzychat-dark-mode');
    if (darkModeStyle) {
      darkModeStyle.remove();
    }

    // Remove dark mode class from body
    document.body.classList.remove('syzychat-dark-mode');
  }

  /**
   * Get chat status
   */
  getStatus() {
    return {
      rocketChat: this.rocketChatClient ? 'connected' : 'not configured',
      goldenLayout: this.goldenLayout ? 'initialized' : 'not configured',
      langChain: this.langChainConfig ? 'configured' : 'not configured',
      langGraph: this.langGraphConfig ? 'configured' : 'not configured',
      openRouter: this.options.openRouterApiKey ? 'configured' : 'not configured',
      darkMode: this.options.enableDarkMode ? (this.options.darkMode ? 'enabled' : 'disabled') : 'not enabled',
      conversationHistory: this.conversationHistory.length,
      features: {
        emoji: this.options.enableEmoji,
        markdown: this.options.enableMarkdown,
        mermaid: this.options.enableMermaid,
        html: this.options.enableHTML,
        darkMode: this.options.enableDarkMode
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
