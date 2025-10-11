import { CommandParser } from '../utils/commandParser.js';

/**
 * ChatHandler class manages chat interactions and Google Docs operations
 */
export class ChatHandler {
  constructor(googleDocsAPI) {
    this.api = googleDocsAPI;
    this.parser = new CommandParser();
    this.conversationHistory = [];
  }

  /**
   * Process user message and execute appropriate action
   * @param {string} message - User message
   * @returns {Promise<Object>} Response object
   */
  async processMessage(message) {
    this.addToHistory('user', message);

    const command = this.parser.parse(message);

    if (!this.parser.isValid(command)) {
      const response = this.handleUnknown(command.params.input);
      this.addToHistory('assistant', response.message);
      return response;
    }

    try {
      let response;
      switch (command.action) {
        case 'create':
          response = await this.handleCreate(command.params);
          break;
        case 'update':
          response = await this.handleUpdate(command.params);
          break;
        case 'get':
          response = await this.handleGet(command.params);
          break;
        case 'delete':
          response = await this.handleDelete(command.params);
          break;
        case 'list':
          response = await this.handleList();
          break;
        case 'search':
          response = await this.handleSearch(command.params);
          break;
        case 'help':
          response = this.handleHelp();
          break;
        default:
          response = this.handleUnknown(message);
      }

      this.addToHistory('assistant', response.message);
      return response;
    } catch (error) {
      const errorResponse = {
        success: false,
        message: `❌ Error: ${error.message}`,
        error: error.message
      };
      this.addToHistory('assistant', errorResponse.message);
      return errorResponse;
    }
  }

  /**
   * Handle document creation
   * @param {Object} params - Command parameters
   * @returns {Promise<Object>} Response
   */
  async handleCreate(params) {
    const { title, content } = params;
    const doc = await this.api.createDocument(title);

    if (content) {
      await this.api.updateDocument(doc.documentId, content);
    }

    return {
      success: true,
      message: `✅ Created document "${title}"\n📄 Document ID: ${doc.documentId}\n🔗 URL: ${doc.url}`,
      data: doc
    };
  }

  /**
   * Handle document update
   * @param {Object} params - Command parameters
   * @returns {Promise<Object>} Response
   */
  async handleUpdate(params) {
    const { title, content } = params;

    if (!content) {
      return {
        success: false,
        message: '❌ Please specify content to add using "with" followed by the content.'
      };
    }

    const docs = await this.api.searchDocuments(title);
    if (docs.length === 0) {
      return {
        success: false,
        message: `❌ No document found with title "${title}"`
      };
    }

    if (docs.length > 1) {
      return {
        success: false,
        message: `❌ Multiple documents found with title "${title}". Please be more specific.`,
        data: docs
      };
    }

    const doc = docs[0];
    await this.api.updateDocument(doc.id, `\n${content}`);

    return {
      success: true,
      message: `✅ Updated document "${doc.name}"\n🔗 URL: ${doc.webViewLink}`,
      data: doc
    };
  }

  /**
   * Handle document retrieval
   * @param {Object} params - Command parameters
   * @returns {Promise<Object>} Response
   */
  async handleGet(params) {
    const { title } = params;
    const docs = await this.api.searchDocuments(title);

    if (docs.length === 0) {
      return {
        success: false,
        message: `❌ No document found with title "${title}"`
      };
    }

    if (docs.length > 1) {
      const docList = docs.map((d, i) => `${i + 1}. ${d.name} (${d.id})`).join('\n');
      return {
        success: false,
        message: `❌ Multiple documents found:\n${docList}\n\nPlease be more specific.`,
        data: docs
      };
    }

    const doc = docs[0];
    const fullDoc = await this.api.getDocument(doc.id);
    const content = this.api.extractTextContent(fullDoc);

    return {
      success: true,
      message: `📄 Document: "${doc.name}"\n🔗 URL: ${doc.webViewLink}\n\n📝 Content:\n${content || '(Empty document)'}`,
      data: { ...doc, content, fullDoc }
    };
  }

  /**
   * Handle document deletion
   * @param {Object} params - Command parameters
   * @returns {Promise<Object>} Response
   */
  async handleDelete(params) {
    const { title } = params;
    const docs = await this.api.searchDocuments(title);

    if (docs.length === 0) {
      return {
        success: false,
        message: `❌ No document found with title "${title}"`
      };
    }

    if (docs.length > 1) {
      const docList = docs.map((d, i) => `${i + 1}. ${d.name} (${d.id})`).join('\n');
      return {
        success: false,
        message: `❌ Multiple documents found:\n${docList}\n\nPlease be more specific.`,
        data: docs
      };
    }

    const doc = docs[0];
    await this.api.deleteDocument(doc.id);

    return {
      success: true,
      message: `✅ Deleted document "${doc.name}"`
    };
  }

  /**
   * Handle document listing
   * @returns {Promise<Object>} Response
   */
  async handleList() {
    const docs = await this.api.listDocuments(20);

    if (docs.length === 0) {
      return {
        success: true,
        message: '📋 No documents found.'
      };
    }

    const docList = docs.map((d, i) => 
      `${i + 1}. ${d.name}\n   📅 Modified: ${new Date(d.modifiedTime).toLocaleString()}\n   🔗 ${d.webViewLink}`
    ).join('\n\n');

    return {
      success: true,
      message: `📋 Your Google Documents (${docs.length}):\n\n${docList}`,
      data: docs
    };
  }

  /**
   * Handle document search
   * @param {Object} params - Command parameters
   * @returns {Promise<Object>} Response
   */
  async handleSearch(params) {
    const { query } = params;
    const docs = await this.api.searchDocuments(query);

    if (docs.length === 0) {
      return {
        success: true,
        message: `🔍 No documents found matching "${query}"`
      };
    }

    const docList = docs.map((d, i) => 
      `${i + 1}. ${d.name}\n   📅 Modified: ${new Date(d.modifiedTime).toLocaleString()}\n   🔗 ${d.webViewLink}`
    ).join('\n\n');

    return {
      success: true,
      message: `🔍 Found ${docs.length} document(s) matching "${query}":\n\n${docList}`,
      data: docs
    };
  }

  /**
   * Handle help request
   * @returns {Object} Response
   */
  handleHelp() {
    return {
      success: true,
      message: this.parser.getHelpText()
    };
  }

  /**
   * Handle unknown commands
   * @param {string} input - User input
   * @returns {Object} Response
   */
  handleUnknown(input) {
    return {
      success: false,
      message: `❓ I didn't understand that command. Type "help" to see available commands.`
    };
  }

  /**
   * Add message to conversation history
   * @param {string} role - 'user' or 'assistant'
   * @param {string} content - Message content
   */
  addToHistory(role, content) {
    this.conversationHistory.push({
      role,
      content,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Get conversation history
   * @returns {Array} Conversation history
   */
  getHistory() {
    return this.conversationHistory;
  }

  /**
   * Clear conversation history
   */
  clearHistory() {
    this.conversationHistory = [];
  }
}

export default ChatHandler;
