# SyzyChat Usage Guide

This guide provides practical examples and best practices for using SyzyChat.

## Table of Contents

1. [Quick Start](#quick-start)
2. [Command Examples](#command-examples)
3. [Advanced Usage](#advanced-usage)
4. [Integration Patterns](#integration-patterns)
5. [Best Practices](#best-practices)
6. [Troubleshooting](#troubleshooting)

## Quick Start

### Installation

```bash
npm install syzychat
```

### Basic Setup

```javascript
import { SyzyChat } from 'syzychat';

const chat = new SyzyChat({
  credentials: {
    client_id: process.env.GOOGLE_CLIENT_ID,
    client_secret: process.env.GOOGLE_CLIENT_SECRET,
    redirect_uri: 'http://localhost:3000/oauth2callback'
  }
});

await chat.initialize();
```

### Authentication Flow

```javascript
// Step 1: Get auth URL
const { authUrl } = await chat.authenticate();
console.log('Please visit:', authUrl);

// Step 2: User visits URL and authorizes
// Step 3: Get code from callback URL parameter

// Step 4: Complete authentication
await chat.authenticate(code);

// Step 5: Start using the chat
const response = await chat.sendMessage('List all Google Docs');
console.log(response.message);
```

## Command Examples

### Creating Documents

```javascript
// Simple document creation
await chat.sendMessage('Create a Google Doc titled "Meeting Notes"');

// Create with initial content
await chat.sendMessage('Create doc "Project Proposal" with content "Executive Summary..."');

// Shorthand syntax
await chat.sendMessage('Create doc MyDocument');
```

### Viewing Documents

```javascript
// View by exact title
await chat.sendMessage('Show Google Doc "Meeting Notes"');

// Alternative commands
await chat.sendMessage('View doc "Project Plan"');
await chat.sendMessage('Get document "Status Report"');
await chat.sendMessage('Display Google Doc "My Notes"');
```

### Updating Documents

```javascript
// Append content
await chat.sendMessage('Update Google Doc "Notes" with "New information added today"');

// Update with longer content
await chat.sendMessage('Update doc "Plan" with "Phase 2: Implementation details..."');
```

### Deleting Documents

```javascript
// Delete by title
await chat.sendMessage('Delete Google Doc "Old Notes"');

// Alternative syntax
await chat.sendMessage('Delete doc "Archived Document"');
```

### Listing and Searching

```javascript
// List all documents
await chat.sendMessage('List all Google Docs');
await chat.sendMessage('Show all docs');
await chat.sendMessage('List documents');

// Search by keyword
await chat.sendMessage('Search Google Docs "Meeting"');
await chat.sendMessage('Search docs with "Project"');
await chat.sendMessage('Search for documents "Q4"');
```

### Getting Help

```javascript
// Show all commands
await chat.sendMessage('help');
await chat.sendMessage('commands');
await chat.sendMessage('what can you do');
```

## Advanced Usage

### Using the API Directly

For more control, you can use the GoogleDocsAPI directly:

```javascript
const api = chat.getAPI();

// Create a document
const doc = await api.createDocument('Direct API Document');
console.log('Created:', doc.documentId);

// Get document content
const fullDoc = await api.getDocument(doc.documentId);
const text = api.extractTextContent(fullDoc);
console.log('Content:', text);

// Update document
await api.updateDocument(doc.documentId, 'New content at position 1', 1);

// Replace all text
await api.replaceAllText(doc.documentId, 'Completely new content');

// List with custom limit
const docs = await api.listDocuments(50);

// Search
const results = await api.searchDocuments('keyword');
```

### Message Event Handlers

Register callbacks to react to messages:

```javascript
chat.onMessage((userMessage, response) => {
  console.log('User said:', userMessage);
  console.log('Response:', response);
  
  if (response.success && response.data) {
    // Handle successful operation
    console.log('Operation successful!');
    
    if (response.data.documentId) {
      console.log('Document URL:', response.data.url);
    }
  }
});
```

### Conversation History

```javascript
// Get full history
const history = chat.getHistory();
history.forEach(msg => {
  console.log(`[${msg.role}] ${msg.content}`);
});

// Clear history
chat.clearHistory();
```

### Token Management

```javascript
// Check authentication status
if (chat.isAuth()) {
  console.log('User is authenticated');
}

// Manually refresh token
await chat.auth.refreshToken();

// Sign out
await chat.signOut();
```

## Integration Patterns

### Express.js Server

```javascript
import express from 'express';
import { SyzyChat } from 'syzychat';

const app = express();
const chatInstances = new Map();

app.get('/auth', async (req, res) => {
  const userId = req.session.userId;
  const chat = new SyzyChat({ /* config */ });
  await chat.initialize();
  
  const { authUrl } = await chat.authenticate();
  chatInstances.set(userId, chat);
  
  res.redirect(authUrl);
});

app.get('/oauth2callback', async (req, res) => {
  const userId = req.session.userId;
  const code = req.query.code;
  const chat = chatInstances.get(userId);
  
  if (chat && code) {
    await chat.authenticate(code);
    res.redirect('/chat');
  } else {
    res.status(400).send('Invalid request');
  }
});

app.post('/api/message', async (req, res) => {
  const userId = req.session.userId;
  const chat = chatInstances.get(userId);
  
  if (!chat || !chat.isAuth()) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  const response = await chat.sendMessage(req.body.message);
  res.json(response);
});

app.listen(3000);
```

### React Component

```javascript
import React, { useState, useEffect } from 'react';
import { SyzyChat } from 'syzychat';

function ChatComponent() {
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');

  useEffect(() => {
    const initChat = async () => {
      const newChat = new SyzyChat({ /* config */ });
      await newChat.initialize();
      
      newChat.onMessage((userMsg, response) => {
        setMessages(prev => [
          ...prev,
          { role: 'user', content: userMsg },
          { role: 'assistant', content: response.message }
        ]);
      });
      
      setChat(newChat);
    };
    
    initChat();
  }, []);

  const sendMessage = async () => {
    if (chat && input) {
      await chat.sendMessage(input);
      setInput('');
    }
  };

  return (
    <div>
      <div className="messages">
        {messages.map((msg, i) => (
          <div key={i} className={msg.role}>
            {msg.content}
          </div>
        ))}
      </div>
      <input 
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyPress={e => e.key === 'Enter' && sendMessage()}
      />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
}
```

### CLI Application

```javascript
import readline from 'readline';
import { SyzyChat } from 'syzychat';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: 'You: '
});

const chat = new SyzyChat({ /* config */ });
await chat.initialize();

// Authenticate...
// await chat.authenticate(code);

rl.on('line', async (input) => {
  const response = await chat.sendMessage(input);
  console.log(`\nAssistant: ${response.message}\n`);
  rl.prompt();
});

rl.prompt();
```

## Best Practices

### 1. Secure Credential Storage

```javascript
// ❌ Bad: Hardcoded credentials
const chat = new SyzyChat({
  credentials: {
    client_id: 'abc123.apps.googleusercontent.com',
    client_secret: 'secret123'
  }
});

// ✅ Good: Environment variables
const chat = new SyzyChat({
  credentials: {
    client_id: process.env.GOOGLE_CLIENT_ID,
    client_secret: process.env.GOOGLE_CLIENT_SECRET
  }
});
```

### 2. Error Handling

```javascript
try {
  const response = await chat.sendMessage('Create doc "Test"');
  console.log(response.message);
} catch (error) {
  if (error.message.includes('invalid_grant')) {
    // Token expired, re-authenticate
    await handleReauth();
  } else if (error.message.includes('quota')) {
    // API quota exceeded
    console.error('API quota exceeded, try again later');
  } else {
    console.error('Unexpected error:', error.message);
  }
}
```

### 3. Token Persistence

```javascript
// Save tokens after authentication
const tokens = await chat.authenticate(code);
await saveTokensToDatabase(userId, tokens);

// Restore on subsequent sessions
const savedTokens = await loadTokensFromDatabase(userId);
chat.setCredentials(savedTokens);
```

### 4. Rate Limiting

```javascript
// Simple rate limiter
const rateLimiter = new Map();

async function sendMessageWithRateLimit(chat, message, userId) {
  const lastCall = rateLimiter.get(userId) || 0;
  const now = Date.now();
  
  if (now - lastCall < 1000) {
    throw new Error('Rate limit exceeded');
  }
  
  rateLimiter.set(userId, now);
  return await chat.sendMessage(message);
}
```

### 5. Graceful Degradation

```javascript
async function robustSendMessage(chat, message) {
  if (!chat.isAuth()) {
    return {
      success: false,
      message: 'Please authenticate first'
    };
  }
  
  try {
    return await chat.sendMessage(message);
  } catch (error) {
    return {
      success: false,
      message: `Error: ${error.message}`,
      error: error.message
    };
  }
}
```

## Troubleshooting

### Common Issues

#### Commands Not Working

```javascript
// Check authentication
if (!chat.isAuth()) {
  console.log('Not authenticated');
  // Re-authenticate
}

// Verify API setup
const api = chat.getAPI();
if (!api) {
  console.log('API not initialized');
}
```

#### Token Expiration

```javascript
// Implement automatic refresh
chat.onMessage(async (msg, response) => {
  if (response.error && response.error.includes('invalid_grant')) {
    console.log('Token expired, refreshing...');
    await chat.auth.refreshToken();
    // Retry the operation
    return await chat.sendMessage(msg);
  }
});
```

#### Parsing Issues

```javascript
// Test command parsing
import { CommandParser } from 'syzychat';

const parser = new CommandParser();
const command = parser.parse('Create doc "Test"');

if (!parser.isValid(command)) {
  console.log('Invalid command');
  console.log('Try:', parser.getHelpText());
}
```

### Debugging

Enable verbose logging:

```javascript
// Add logging to message handler
chat.onMessage((userMsg, response) => {
  console.log('DEBUG: User message:', userMsg);
  console.log('DEBUG: Response:', JSON.stringify(response, null, 2));
});

// Log API calls
const api = chat.getAPI();
const originalCreate = api.createDocument.bind(api);
api.createDocument = async (title) => {
  console.log('API: Creating document:', title);
  const result = await originalCreate(title);
  console.log('API: Document created:', result.documentId);
  return result;
};
```

## Performance Tips

1. **Reuse Chat Instances**: Create once per user session
2. **Cache Document Lists**: Cache frequently accessed document lists
3. **Batch Operations**: When possible, batch multiple operations
4. **Use Direct API**: For bulk operations, use the API directly
5. **Implement Pagination**: For large document lists

## Security Considerations

1. **Validate Input**: Always validate user input before processing
2. **Sanitize Output**: Sanitize document content before display
3. **Use HTTPS**: Always use HTTPS in production
4. **Rotate Credentials**: Regularly rotate OAuth credentials
5. **Monitor Usage**: Set up monitoring for unusual activity

## Additional Resources

- [API Documentation](./API.md)
- [Setup Guide](./SETUP.md)
- [Google Docs API](https://developers.google.com/docs/api)
- [OAuth 2.0](https://oauth.net/2/)
