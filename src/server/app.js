const express = require('express');
const path = require('path');
const rateLimit = require('express-rate-limit');
const ConversationManager = require('../modules/conversationManager');
const RAGEngine = require('../modules/ragEngine');

const app = express();
const conversationManager = new ConversationManager();
const ragEngine = new RAGEngine();

// Rate limiting middleware
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware
app.use(express.json());
app.use(limiter);
app.use(express.static(path.join(__dirname, '../public')));

// Initialize RAG engine
ragEngine.initialize().catch(console.error);

// API Routes

/**
 * Create a new project
 */
app.post('/api/projects', (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Project name is required' });
  }

  const project = conversationManager.createProject(name);
  res.json(project);
});

/**
 * List all projects
 */
app.get('/api/projects', (req, res) => {
  const projects = conversationManager.listProjects();
  res.json(projects);
});

/**
 * Get a specific project
 */
app.get('/api/projects/:projectId', (req, res) => {
  const project = conversationManager.getProject(req.params.projectId);
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  res.json(project);
});

/**
 * Create a new conversation in a project
 */
app.post('/api/projects/:projectId/conversations', (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Conversation name is required' });
  }

  const conversation = conversationManager.createConversation(req.params.projectId, name);
  if (!conversation) {
    return res.status(404).json({ error: 'Project not found' });
  }

  res.json(conversation);
});

/**
 * List all conversations in a project
 */
app.get('/api/projects/:projectId/conversations', (req, res) => {
  const conversations = conversationManager.listConversations(req.params.projectId);
  res.json(conversations);
});

/**
 * Get a specific conversation
 */
app.get('/api/conversations/:conversationId', (req, res) => {
  const conversation = conversationManager.getConversation(req.params.conversationId);
  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found' });
  }
  res.json(conversation);
});

/**
 * Add a message to a conversation
 */
app.post('/api/conversations/:conversationId/messages', async (req, res) => {
  const { role, content } = req.body;
  if (!role || !content) {
    return res.status(400).json({ error: 'Role and content are required' });
  }

  const conversation = conversationManager.addMessage(req.params.conversationId, role, content);
  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found' });
  }

  // Index the new message for RAG
  const lastMessage = conversation.messages[conversation.messages.length - 1];
  await ragEngine.indexMessage({
    ...lastMessage,
    conversationId: conversation.id,
    conversationName: conversation.name
  });

  res.json(conversation);
});

/**
 * Get messages from a conversation
 */
app.get('/api/conversations/:conversationId/messages', (req, res) => {
  const messages = conversationManager.getMessages(req.params.conversationId);
  res.json(messages);
});

/**
 * Delete a conversation
 */
app.delete('/api/conversations/:conversationId', (req, res) => {
  const deleted = conversationManager.deleteConversation(req.params.conversationId);
  if (!deleted) {
    return res.status(404).json({ error: 'Conversation not found' });
  }
  res.json({ success: true });
});

/**
 * Search across all conversations in a project
 */
app.post('/api/projects/:projectId/search', async (req, res) => {
  const { query, topK = 5 } = req.body;
  if (!query) {
    return res.status(400).json({ error: 'Query is required' });
  }

  try {
    const results = await ragEngine.search(query, topK);
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Search failed', details: error.message });
  }
});

/**
 * Get suggested context for a conversation
 */
app.post('/api/conversations/:conversationId/suggestions', async (req, res) => {
  const { recentContext, topK = 3 } = req.body;
  if (!recentContext) {
    return res.status(400).json({ error: 'Recent context is required' });
  }

  try {
    const suggestions = await ragEngine.getSuggestedContext(
      req.params.conversationId,
      recentContext,
      topK
    );
    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get suggestions', details: error.message });
  }
});

/**
 * Reindex all messages in a project for RAG
 */
app.post('/api/projects/:projectId/reindex', async (req, res) => {
  const project = conversationManager.getProject(req.params.projectId);
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }

  try {
    ragEngine.clearIndex();
    const allMessages = conversationManager.getAllProjectMessages(req.params.projectId);
    await ragEngine.indexMessages(allMessages);
    res.json({ 
      success: true, 
      indexed: allMessages.length,
      stats: ragEngine.getStats()
    });
  } catch (error) {
    res.status(500).json({ error: 'Reindexing failed', details: error.message });
  }
});

/**
 * Get RAG engine statistics
 */
app.get('/api/rag/stats', (req, res) => {
  res.json(ragEngine.getStats());
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

module.exports = app;
