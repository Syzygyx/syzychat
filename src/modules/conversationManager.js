const { v4: uuidv4 } = require('uuid');

/**
 * ConversationManager - Manages multiple conversations within a project
 */
class ConversationManager {
  constructor() {
    this.projects = new Map(); // projectId -> Project
    this.conversations = new Map(); // conversationId -> Conversation
  }

  /**
   * Create a new project
   * @param {string} name - Project name
   * @returns {Object} Created project
   */
  createProject(name) {
    const projectId = uuidv4();
    const project = {
      id: projectId,
      name,
      conversationIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.projects.set(projectId, project);
    return project;
  }

  /**
   * Get a project by ID
   * @param {string} projectId - Project ID
   * @returns {Object|null} Project or null if not found
   */
  getProject(projectId) {
    return this.projects.get(projectId) || null;
  }

  /**
   * List all projects
   * @returns {Array} Array of projects
   */
  listProjects() {
    return Array.from(this.projects.values());
  }

  /**
   * Create a new conversation within a project
   * @param {string} projectId - Project ID
   * @param {string} name - Conversation name
   * @returns {Object|null} Created conversation or null if project not found
   */
  createConversation(projectId, name) {
    const project = this.projects.get(projectId);
    if (!project) {
      return null;
    }

    const conversationId = uuidv4();
    const conversation = {
      id: conversationId,
      projectId,
      name,
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.conversations.set(conversationId, conversation);
    project.conversationIds.push(conversationId);
    project.updatedAt = new Date().toISOString();

    return conversation;
  }

  /**
   * Get a conversation by ID
   * @param {string} conversationId - Conversation ID
   * @returns {Object|null} Conversation or null if not found
   */
  getConversation(conversationId) {
    return this.conversations.get(conversationId) || null;
  }

  /**
   * List all conversations in a project
   * @param {string} projectId - Project ID
   * @returns {Array} Array of conversations
   */
  listConversations(projectId) {
    const project = this.projects.get(projectId);
    if (!project) {
      return [];
    }

    return project.conversationIds
      .map(id => this.conversations.get(id))
      .filter(Boolean);
  }

  /**
   * Add a message to a conversation
   * @param {string} conversationId - Conversation ID
   * @param {string} role - Message role (user, assistant, system)
   * @param {string} content - Message content
   * @returns {Object|null} Updated conversation or null if not found
   */
  addMessage(conversationId, role, content) {
    const conversation = this.conversations.get(conversationId);
    if (!conversation) {
      return null;
    }

    const message = {
      id: uuidv4(),
      role,
      content,
      timestamp: new Date().toISOString()
    };

    conversation.messages.push(message);
    conversation.updatedAt = new Date().toISOString();

    return conversation;
  }

  /**
   * Get all messages from a conversation
   * @param {string} conversationId - Conversation ID
   * @returns {Array} Array of messages
   */
  getMessages(conversationId) {
    const conversation = this.conversations.get(conversationId);
    return conversation ? conversation.messages : [];
  }

  /**
   * Get all messages from all conversations in a project
   * @param {string} projectId - Project ID
   * @returns {Array} Array of all messages with conversation metadata
   */
  getAllProjectMessages(projectId) {
    const project = this.projects.get(projectId);
    if (!project) {
      return [];
    }

    const allMessages = [];
    for (const conversationId of project.conversationIds) {
      const conversation = this.conversations.get(conversationId);
      if (conversation) {
        conversation.messages.forEach(message => {
          allMessages.push({
            ...message,
            conversationId: conversation.id,
            conversationName: conversation.name
          });
        });
      }
    }

    return allMessages;
  }

  /**
   * Delete a conversation
   * @param {string} conversationId - Conversation ID
   * @returns {boolean} True if deleted, false otherwise
   */
  deleteConversation(conversationId) {
    const conversation = this.conversations.get(conversationId);
    if (!conversation) {
      return false;
    }

    const project = this.projects.get(conversation.projectId);
    if (project) {
      project.conversationIds = project.conversationIds.filter(id => id !== conversationId);
      project.updatedAt = new Date().toISOString();
    }

    this.conversations.delete(conversationId);
    return true;
  }
}

module.exports = ConversationManager;
