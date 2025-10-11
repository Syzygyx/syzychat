/**
 * SyzyChat - A comprehensive chat library
 * 
 * Features:
 * - Rocket.Chat integration
 * - GoldenLayout integration
 * - OpenRouter AI support
 * - LangChain.js support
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
      enableRAG: options.enableRAG !== false,
      ...options
    };

    this.rocketChatClient = null;
    this.goldenLayout = null;
    this.langChainConfig = null;
    this.messageHandlers = [];
    this.renderHandlers = {
      html: this.renderHTML.bind(this),
      markdown: this.renderMarkdown.bind(this),
      mermaid: this.renderMermaid.bind(this),
      emoji: this.renderEmoji.bind(this)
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
   * Send a message to OpenRouter AI
   */
  async sendToOpenRouter(message, options = {}) {
    if (!this.options.openRouterApiKey) {
      throw new Error('OpenRouter API key not configured');
    }

    console.log('Sending message to OpenRouter AI...');
    
    // This is a placeholder for actual OpenRouter API integration
    const response = {
      message: `AI Response to: ${message}`,
      model: options.model || 'openai/gpt-3.5-turbo',
      timestamp: new Date().toISOString()
    };

    return response;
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

    // Mermaid rendering placeholder
    const wrapper = document.createElement('div');
    wrapper.className = 'syzychat-mermaid-content';
    wrapper.setAttribute('data-mermaid', content);
    wrapper.textContent = content;
    
    // In a real implementation, this would initialize mermaid.js
    console.log('Mermaid diagram queued for rendering');
    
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
   * Get chat status
   */
  getStatus() {
    return {
      rocketChat: this.rocketChatClient ? 'connected' : 'not configured',
      goldenLayout: this.goldenLayout ? 'initialized' : 'not configured',
      langChain: this.langChainConfig ? 'configured' : 'not configured',
      openRouter: this.options.openRouterApiKey ? 'configured' : 'not configured',
      rag: this.options.enableRAG ? {
        enabled: true,
        conversations: this.conversations.size,
        currentConversation: this.currentConversationId,
        documents: this.documentStore.length,
        sharedContext: this.sharedContext.length
      } : 'not enabled',
      features: {
        emoji: this.options.enableEmoji,
        markdown: this.options.enableMarkdown,
        mermaid: this.options.enableMermaid,
        html: this.options.enableHTML,
        rag: this.options.enableRAG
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
