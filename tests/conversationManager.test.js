// Mock uuid module
jest.mock('uuid', () => ({
  v4: jest.fn(() => 'mock-uuid-' + Math.random().toString(36).substr(2, 9))
}));

const ConversationManager = require('../src/modules/conversationManager');

describe('ConversationManager', () => {
  let manager;

  beforeEach(() => {
    manager = new ConversationManager();
  });

  describe('Project Management', () => {
    test('should create a new project', () => {
      const project = manager.createProject('Test Project');
      
      expect(project).toBeDefined();
      expect(project.id).toBeDefined();
      expect(project.name).toBe('Test Project');
      expect(project.conversationIds).toEqual([]);
      expect(project.createdAt).toBeDefined();
    });

    test('should get a project by ID', () => {
      const project = manager.createProject('Test Project');
      const retrieved = manager.getProject(project.id);
      
      expect(retrieved).toEqual(project);
    });

    test('should return null for non-existent project', () => {
      const retrieved = manager.getProject('non-existent-id');
      expect(retrieved).toBeNull();
    });

    test('should list all projects', () => {
      manager.createProject('Project 1');
      manager.createProject('Project 2');
      
      const projects = manager.listProjects();
      expect(projects.length).toBe(2);
      expect(projects[0].name).toBe('Project 1');
      expect(projects[1].name).toBe('Project 2');
    });
  });

  describe('Conversation Management', () => {
    let project;

    beforeEach(() => {
      project = manager.createProject('Test Project');
    });

    test('should create a new conversation', () => {
      const conversation = manager.createConversation(project.id, 'Test Chat');
      
      expect(conversation).toBeDefined();
      expect(conversation.id).toBeDefined();
      expect(conversation.name).toBe('Test Chat');
      expect(conversation.projectId).toBe(project.id);
      expect(conversation.messages).toEqual([]);
    });

    test('should return null when creating conversation for non-existent project', () => {
      const conversation = manager.createConversation('non-existent-id', 'Test Chat');
      expect(conversation).toBeNull();
    });

    test('should get a conversation by ID', () => {
      const conversation = manager.createConversation(project.id, 'Test Chat');
      const retrieved = manager.getConversation(conversation.id);
      
      expect(retrieved).toEqual(conversation);
    });

    test('should list all conversations in a project', () => {
      manager.createConversation(project.id, 'Chat 1');
      manager.createConversation(project.id, 'Chat 2');
      
      const conversations = manager.listConversations(project.id);
      expect(conversations.length).toBe(2);
      expect(conversations[0].name).toBe('Chat 1');
      expect(conversations[1].name).toBe('Chat 2');
    });

    test('should delete a conversation', () => {
      const conversation = manager.createConversation(project.id, 'Test Chat');
      const deleted = manager.deleteConversation(conversation.id);
      
      expect(deleted).toBe(true);
      expect(manager.getConversation(conversation.id)).toBeNull();
      expect(manager.listConversations(project.id).length).toBe(0);
    });
  });

  describe('Message Management', () => {
    let conversation;

    beforeEach(() => {
      const project = manager.createProject('Test Project');
      conversation = manager.createConversation(project.id, 'Test Chat');
    });

    test('should add a message to a conversation', () => {
      const updated = manager.addMessage(conversation.id, 'user', 'Hello world');
      
      expect(updated).toBeDefined();
      expect(updated.messages.length).toBe(1);
      expect(updated.messages[0].content).toBe('Hello world');
      expect(updated.messages[0].role).toBe('user');
      expect(updated.messages[0].id).toBeDefined();
    });

    test('should return null when adding message to non-existent conversation', () => {
      const updated = manager.addMessage('non-existent-id', 'user', 'Hello');
      expect(updated).toBeNull();
    });

    test('should get all messages from a conversation', () => {
      manager.addMessage(conversation.id, 'user', 'Hello');
      manager.addMessage(conversation.id, 'assistant', 'Hi there');
      
      const messages = manager.getMessages(conversation.id);
      expect(messages.length).toBe(2);
      expect(messages[0].content).toBe('Hello');
      expect(messages[1].content).toBe('Hi there');
    });

    test('should get all messages from all conversations in a project', () => {
      const project = manager.createProject('Test Project 2');
      const conv1 = manager.createConversation(project.id, 'Chat 1');
      const conv2 = manager.createConversation(project.id, 'Chat 2');
      
      manager.addMessage(conv1.id, 'user', 'Message 1');
      manager.addMessage(conv2.id, 'user', 'Message 2');
      
      const allMessages = manager.getAllProjectMessages(project.id);
      expect(allMessages.length).toBe(2);
      expect(allMessages[0].conversationName).toBe('Chat 1');
      expect(allMessages[1].conversationName).toBe('Chat 2');
    });
  });
});
