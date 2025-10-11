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
 * - HTML, Markdown, Mermaid, and Electronic Schematic rendering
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
      goldenLayoutConfig: options.goldenLayoutConfig || {},
      enableEmoji: options.enableEmoji !== false,
      enableMarkdown: options.enableMarkdown !== false,
      enableMermaid: options.enableMermaid !== false,
      enableHTML: options.enableHTML !== false,
      enableRAG: options.enableRAG !== false,
      enableSchematic: options.enableSchematic !== false,
      enableMolecule: options.enableMolecule !== false,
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
      molecule: this.renderMolecule.bind(this)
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
   */
  renderMarkdown(content) {
    if (!this.options.enableMarkdown) {
      return content;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'syzychat-markdown-content';
    
    // Extract and process Mermaid diagrams if enabled
    if (this.options.enableMermaid && content.includes('```mermaid')) {
      content = this._processMermaidInMarkdown(content, wrapper);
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
   */
  _processMermaidInMarkdown(content, wrapper) {
    // Replace ```mermaid blocks with properly formatted divs
    return content.replace(/```mermaid\n([\s\S]*?)\n```/g, (match, diagram) => {
      // Return a placeholder that will be replaced by marked
      const cleanDiagram = diagram.trim();
      const diagramId = `mermaid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      return `\n<div class="mermaid" id="${diagramId}">\n${cleanDiagram}\n</div>\n`;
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
   */
  renderMermaid(content) {
    if (!this.options.enableMermaid) {
      return content;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'syzychat-mermaid-content';
    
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
   * Render molecular structures (2D and 3D visualization)
   * Supports SMILES strings, PDB files, and UniProt integration
   */
  renderMolecule(content) {
    if (!this.options.enableMolecule) {
      return content;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'syzychat-molecule-content';
    wrapper.setAttribute('data-molecule', content);
    
    // Parse the molecule definition
    const config = this._parseMoleculeConfig(content);
    
    // Create viewer container
    const viewerContainer = this._createMoleculeViewer(config);
    wrapper.appendChild(viewerContainer);
    
    console.log('Molecular structure queued for rendering');
    
    return wrapper;
  }

  /**
   * Parse molecule configuration from content
   */
  _parseMoleculeConfig(content) {
    const config = {
      type: '2d', // Default to 2D view
      source: 'smiles',
      data: '',
      name: 'Molecule',
      showControls: true
    };

    const lines = content.trim().split('\n');
    
    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#')) {
        return; // Skip empty lines and comments
      }

      // Parse configuration: KEY value
      const match = trimmed.match(/^(\w+):\s*(.+)$/);
      if (match) {
        const [, key, value] = match;
        const lowerKey = key.toLowerCase();
        
        switch (lowerKey) {
          case 'type':
            config.type = value.toLowerCase();
            break;
          case 'source':
            config.source = value.toLowerCase();
            break;
          case 'smiles':
          case 'data':
            config.data = value;
            config.source = 'smiles';
            break;
          case 'pdb':
            config.data = value;
            config.source = 'pdb';
            break;
          case 'uniprot':
            config.data = value;
            config.source = 'uniprot';
            break;
          case 'name':
            config.name = value;
            break;
          case 'controls':
            config.showControls = value.toLowerCase() === 'true';
            break;
        }
      }
    });

    return config;
  }

  /**
   * Create molecular viewer with controls
   */
  _createMoleculeViewer(config) {
    const container = document.createElement('div');
    container.className = 'molecule-viewer-container';
    container.style.cssText = 'position: relative; background: #ffffff; border-radius: 8px; padding: 15px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);';

    // Header with molecule name and view toggle
    const header = document.createElement('div');
    header.style.cssText = 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #e0e0e0;';
    
    const title = document.createElement('h3');
    title.textContent = config.name || 'Molecular Structure';
    title.style.cssText = 'margin: 0; color: #333; font-size: 1.2em;';
    header.appendChild(title);

    if (config.showControls) {
      const controls = this._createViewerControls(container, config);
      header.appendChild(controls);
    }

    container.appendChild(header);

    // Viewer area
    const viewerDiv = document.createElement('div');
    viewerDiv.className = 'molecule-viewer';
    viewerDiv.id = `molecule-viewer-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    viewerDiv.style.cssText = 'width: 100%; height: 400px; background: #f9f9f9; border: 1px solid #ddd; border-radius: 4px; position: relative;';
    
    // Render based on source and type
    this._renderMolecularStructure(viewerDiv, config);
    
    container.appendChild(viewerDiv);

    // Info panel
    const info = this._createInfoPanel(config);
    container.appendChild(info);

    return container;
  }

  /**
   * Create viewer control buttons (2D/3D toggle, rotation, etc.)
   */
  _createViewerControls(container, config) {
    const controlsDiv = document.createElement('div');
    controlsDiv.className = 'molecule-controls';
    controlsDiv.style.cssText = 'display: flex; gap: 8px;';

    // 2D/3D Toggle
    const toggleButton = document.createElement('button');
    toggleButton.textContent = config.type === '2d' ? '3D' : '2D';
    toggleButton.className = 'molecule-toggle-btn';
    toggleButton.style.cssText = 'padding: 6px 12px; background: #667eea; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: 600;';
    toggleButton.title = `Switch to ${config.type === '2d' ? '3D' : '2D'} view`;
    
    toggleButton.addEventListener('click', () => {
      config.type = config.type === '2d' ? '3d' : '2d';
      toggleButton.textContent = config.type === '2d' ? '3D' : '2D';
      toggleButton.title = `Switch to ${config.type === '2d' ? '3D' : '2D'} view`;
      
      // Re-render the viewer
      const viewer = container.querySelector('.molecule-viewer');
      if (viewer) {
        viewer.innerHTML = '';
        this._renderMolecularStructure(viewer, config);
      }
    });
    
    controlsDiv.appendChild(toggleButton);

    // Rotate button (for 3D view)
    if (config.type === '3d') {
      const rotateButton = document.createElement('button');
      rotateButton.textContent = '⟳';
      rotateButton.className = 'molecule-rotate-btn';
      rotateButton.style.cssText = 'padding: 6px 12px; background: #4a9eff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 14px;';
      rotateButton.title = 'Auto-rotate';
      
      let rotating = false;
      rotateButton.addEventListener('click', () => {
        rotating = !rotating;
        rotateButton.style.background = rotating ? '#28a745' : '#4a9eff';
        // Note: Actual rotation would be handled by 3Dmol.js
      });
      
      controlsDiv.appendChild(rotateButton);
    }

    return controlsDiv;
  }

  /**
   * Render molecular structure based on configuration
   */
  _renderMolecularStructure(viewerDiv, config) {
    // Check if 3Dmol.js is available for 3D rendering
    const has3Dmol = typeof $3Dmol !== 'undefined';
    
    if (config.type === '3d' && has3Dmol) {
      this._render3DMolecule(viewerDiv, config);
    } else if (config.type === '2d') {
      this._render2DMolecule(viewerDiv, config);
    } else {
      // Fallback: Show placeholder
      this._renderMoleculePlaceholder(viewerDiv, config, !has3Dmol);
    }
  }

  /**
   * Render 2D molecular structure
   */
  _render2DMolecule(viewerDiv, config) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('viewBox', '0 0 400 400');
    svg.style.cssText = 'background: #ffffff;';

    // Draw placeholder 2D structure
    // In production, this would use RDKit.js or similar library
    const centerX = 200;
    const centerY = 200;
    
    // Example: Draw a simple molecular structure (limonene-like)
    if (config.source === 'smiles' && config.data.toLowerCase().includes('limonene')) {
      this._drawLimonene2D(svg, centerX, centerY);
    } else {
      this._drawGenericMolecule2D(svg, centerX, centerY, config);
    }

    viewerDiv.appendChild(svg);
  }

  /**
   * Draw 2D representation of limonene
   */
  _drawLimonene2D(svg, cx, cy) {
    // Simplified limonene structure (cyclohexene ring with methyl and isopropenyl groups)
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    
    // Draw cyclohexene ring
    const ringPoints = [
      {x: cx, y: cy - 50},
      {x: cx + 43, y: cy - 25},
      {x: cx + 43, y: cy + 25},
      {x: cx, y: cy + 50},
      {x: cx - 43, y: cy + 25},
      {x: cx - 43, y: cy - 25}
    ];
    
    // Draw ring bonds
    for (let i = 0; i < ringPoints.length; i++) {
      const p1 = ringPoints[i];
      const p2 = ringPoints[(i + 1) % ringPoints.length];
      
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', p1.x);
      line.setAttribute('y1', p1.y);
      line.setAttribute('x2', p2.x);
      line.setAttribute('y2', p2.y);
      line.setAttribute('stroke', '#000');
      line.setAttribute('stroke-width', '2');
      g.appendChild(line);
    }
    
    // Draw double bond in ring
    const doubleBondLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    doubleBondLine.setAttribute('x1', cx + 38);
    doubleBondLine.setAttribute('y1', cy - 20);
    doubleBondLine.setAttribute('x2', cx + 38);
    doubleBondLine.setAttribute('y2', cy + 20);
    doubleBondLine.setAttribute('stroke', '#000');
    doubleBondLine.setAttribute('stroke-width', '2');
    g.appendChild(doubleBondLine);
    
    // Add carbon atoms at vertices
    ringPoints.forEach((p, i) => {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', p.x);
      circle.setAttribute('cy', p.y);
      circle.setAttribute('r', '4');
      circle.setAttribute('fill', '#333');
      g.appendChild(circle);
    });
    
    // Add methyl group label
    const methylText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    methylText.setAttribute('x', cx - 70);
    methylText.setAttribute('y', cy + 30);
    methylText.setAttribute('font-size', '14');
    methylText.setAttribute('font-weight', 'bold');
    methylText.textContent = 'CH₃';
    g.appendChild(methylText);
    
    // Add isopropenyl group label
    const isopropenylText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    isopropenylText.setAttribute('x', cx + 50);
    isopropenylText.setAttribute('y', cy);
    isopropenylText.setAttribute('font-size', '14');
    isopropenylText.setAttribute('font-weight', 'bold');
    isopropenylText.textContent = 'C=C(CH₃)₂';
    g.appendChild(isopropenylText);
    
    // Add title
    const title = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    title.setAttribute('x', '200');
    title.setAttribute('y', '30');
    title.setAttribute('text-anchor', 'middle');
    title.setAttribute('font-size', '16');
    title.setAttribute('font-weight', 'bold');
    title.setAttribute('fill', '#667eea');
    title.textContent = 'Limonene (2D Structure)';
    g.appendChild(title);
    
    svg.appendChild(g);
  }

  /**
   * Draw generic 2D molecule
   */
  _drawGenericMolecule2D(svg, cx, cy, config) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    
    // Draw a simple molecule representation
    const atoms = [
      {x: cx, y: cy - 40, label: 'C'},
      {x: cx + 40, y: cy, label: 'C'},
      {x: cx, y: cy + 40, label: 'C'},
      {x: cx - 40, y: cy, label: 'C'}
    ];
    
    // Draw bonds
    for (let i = 0; i < atoms.length; i++) {
      const a1 = atoms[i];
      const a2 = atoms[(i + 1) % atoms.length];
      
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', a1.x);
      line.setAttribute('y1', a1.y);
      line.setAttribute('x2', a2.x);
      line.setAttribute('y2', a2.y);
      line.setAttribute('stroke', '#000');
      line.setAttribute('stroke-width', '2');
      g.appendChild(line);
    }
    
    // Draw atoms
    atoms.forEach(atom => {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', atom.x);
      circle.setAttribute('cy', atom.y);
      circle.setAttribute('r', '15');
      circle.setAttribute('fill', '#4a9eff');
      circle.setAttribute('stroke', '#333');
      circle.setAttribute('stroke-width', '2');
      g.appendChild(circle);
      
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', atom.x);
      text.setAttribute('y', atom.y + 5);
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('font-size', '14');
      text.setAttribute('font-weight', 'bold');
      text.setAttribute('fill', 'white');
      text.textContent = atom.label;
      g.appendChild(text);
    });
    
    // Add title
    const title = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    title.setAttribute('x', '200');
    title.setAttribute('y', '30');
    title.setAttribute('text-anchor', 'middle');
    title.setAttribute('font-size', '16');
    title.setAttribute('font-weight', 'bold');
    title.setAttribute('fill', '#667eea');
    title.textContent = `${config.name} (2D Structure)`;
    g.appendChild(title);
    
    svg.appendChild(g);
  }

  /**
   * Render 3D molecular structure using 3Dmol.js
   */
  _render3DMolecule(viewerDiv, config) {
    // Initialize 3Dmol viewer
    // Note: This requires 3Dmol.js library to be loaded
    const viewer = $3Dmol.createViewer(viewerDiv, {
      backgroundColor: 'white'
    });

    // Load structure based on source
    if (config.source === 'pdb') {
      // Load PDB data
      if (config.data.startsWith('http')) {
        // Load from URL
        $3Dmol.download('pdb:' + config.data, viewer, {}, function() {
          viewer.setStyle({}, {stick: {}});
          viewer.zoomTo();
          viewer.render();
        });
      } else {
        // Load PDB ID
        viewer.addModel(config.data, 'pdb');
        viewer.setStyle({}, {stick: {}});
        viewer.zoomTo();
        viewer.render();
      }
    } else if (config.source === 'uniprot') {
      // Fetch from UniProt and render
      // Note: Would need actual API call in production
      viewerDiv.innerHTML = `<div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #666;">
        <div style="text-align: center;">
          <div style="font-size: 48px; margin-bottom: 10px;">🧬</div>
          <div>Loading from UniProt: ${config.data}</div>
          <div style="margin-top: 10px; font-size: 12px;">In production, this would fetch protein structure from UniProt</div>
        </div>
      </div>`;
    } else {
      // Default: Show placeholder for SMILES or other formats
      viewerDiv.innerHTML = `<div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #666;">
        <div style="text-align: center;">
          <div style="font-size: 48px; margin-bottom: 10px;">🧪</div>
          <div>3D View</div>
          <div style="margin-top: 10px; font-size: 12px;">SMILES: ${config.data}</div>
          <div style="margin-top: 5px; font-size: 12px;">In production, this would show a 3D molecular structure</div>
        </div>
      </div>`;
    }
  }

  /**
   * Render placeholder when library is not available
   */
  _renderMoleculePlaceholder(viewerDiv, config, missing3Dmol) {
    const message = missing3Dmol 
      ? '3Dmol.js library not available. Please include 3Dmol.js to view 3D structures.'
      : `${config.type.toUpperCase()} molecular visualization`;
    
    viewerDiv.innerHTML = `<div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #666;">
      <div style="text-align: center; padding: 20px;">
        <div style="font-size: 48px; margin-bottom: 15px;">⚗️</div>
        <div style="font-size: 16px; margin-bottom: 10px; font-weight: bold;">${config.name}</div>
        <div style="margin-bottom: 10px;">Source: ${config.source.toUpperCase()}</div>
        <div style="margin-bottom: 10px;">Data: ${config.data}</div>
        <div style="margin-top: 15px; padding: 10px; background: #fff3cd; border-radius: 4px; color: #856404; font-size: 14px;">
          ${message}
        </div>
      </div>
    </div>`;
  }

  /**
   * Create information panel for molecule
   */
  _createInfoPanel(config) {
    const infoDiv = document.createElement('div');
    infoDiv.className = 'molecule-info';
    infoDiv.style.cssText = 'margin-top: 15px; padding: 12px; background: #f0f8ff; border-radius: 4px; font-size: 13px;';
    
    const infoHTML = `
      <div style="display: grid; grid-template-columns: auto 1fr; gap: 8px;">
        <strong>View Type:</strong> <span>${config.type.toUpperCase()}</span>
        <strong>Source:</strong> <span>${config.source.toUpperCase()}</span>
        <strong>Data:</strong> <span style="word-break: break-all;">${config.data || 'N/A'}</span>
      </div>
    `;
    
    infoDiv.innerHTML = infoHTML;
    return infoDiv;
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
      case 'schematic':
        return this.renderSchematic(processed);
      default:
        return processed;
    }
  }

  /**
   * Send a message through the chat system
   */
  async sendMessage(message, options = {}) {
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
        molecule: this.options.enableMolecule,
        darkMode: this.options.enableDarkMode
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
