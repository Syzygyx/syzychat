/**
 * Server - Express server for syzychat
 */

import express, { Request, Response } from 'express';
import path from 'path';
import { ChatManager } from './chat/ChatManager';
import { SchematicGenerator } from './schematic/SchematicGenerator';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// Create instances
const chatManager = new ChatManager();
const schematicGenerator = new SchematicGenerator();

// API Routes

/**
 * POST /api/message - Send a message
 */
app.post('/api/message', (req: Request, res: Response) => {
  const { content } = req.body;
  
  if (!content) {
    return res.status(400).json({ error: 'Content is required' });
  }
  
  try {
    const messages = chatManager.processInput(content);
    const renderedMessages = messages.map(m => ({
      id: m.id,
      html: chatManager.renderMessage(m)
    }));
    
    res.json({ messages: renderedMessages });
  } catch (error) {
    console.error('Error processing message:', error);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

/**
 * POST /api/schematic - Generate a schematic
 */
app.post('/api/schematic', (req: Request, res: Response) => {
  const { description } = req.body;
  
  if (!description) {
    return res.status(400).json({ error: 'Description is required' });
  }
  
  try {
    const svg = schematicGenerator.generateFromRequest({ description });
    res.json({ svg });
  } catch (error) {
    console.error('Error generating schematic:', error);
    res.status(500).json({ error: 'Failed to generate schematic' });
  }
});

/**
 * GET /api/messages - Get all messages
 */
app.get('/api/messages', (req: Request, res: Response) => {
  try {
    const messages = chatManager.getMessages();
    const renderedMessages = messages.map(m => ({
      id: m.id,
      html: chatManager.renderMessage(m)
    }));
    
    res.json({ messages: renderedMessages });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

/**
 * DELETE /api/messages - Clear all messages
 */
app.delete('/api/messages', (req: Request, res: Response) => {
  try {
    chatManager.clear();
    res.json({ success: true });
  } catch (error) {
    console.error('Error clearing messages:', error);
    res.status(500).json({ error: 'Failed to clear messages' });
  }
});

/**
 * GET / - Serve the main HTML page
 */
app.get('/', (req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Syzychat server running on http://localhost:${PORT}`);
});

export default app;
