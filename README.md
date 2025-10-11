# syzychat
Syzygyx Chat

A flexible JavaScript chat library with support for multiple conversations, HTML/Markdown rendering, and Mermaid diagrams.

## Features

- 💬 **Multiple Conversations**: Manage multiple chat conversations simultaneously
- 📝 **Rich Content**: Support for text, HTML, and Markdown messages
- 📊 **Mermaid Diagrams**: Render flowcharts, sequence diagrams, Gantt charts, and more
- 🎨 **Multi-Panel View**: Grid-based interface for viewing multiple conversations side-by-side
- 🎯 **Lightweight**: No heavy framework dependencies - just Marked.js and Mermaid.js
- 🌗 **Dark Mode**: Built-in dark theme support

## Quick Start

### Using the Library

1. Include the required dependencies in your HTML:

```html
<!-- SyzyChat CSS -->
<link rel="stylesheet" href="syzychat.css">

<!-- Dependencies (from CDN or local installation) -->
<script src="https://cdn.jsdelivr.net/npm/marked@16.4.0/marked.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/mermaid@11.12.0/dist/mermaid.min.js"></script>

<!-- Or use local npm packages -->
<script src="node_modules/marked/marked.min.js"></script>
<script src="node_modules/mermaid/dist/mermaid.min.js"></script>

<!-- SyzyChat Library -->
<script src="syzychat.js"></script>
```

2. Initialize SyzyChat:

```javascript
// Create a new chat instance
const chat = new SyzyChat({
    container: document.getElementById('chat-container'),
    enableMarkdown: true,
    enableMermaid: true,
    theme: 'light'
});

// Create a conversation
const conversation = chat.createConversation('conv1', {
    title: 'My First Chat',
    participants: ['User1', 'User2']
});

// Add messages
chat.addMessage('conv1', {
    sender: 'User1',
    content: 'Hello, world!',
    type: 'text'
});

chat.addMessage('conv1', {
    sender: 'User2',
    content: '# Welcome!\n\nThis is a **Markdown** message.',
    type: 'markdown'
});

// Render the conversation
const container = document.getElementById('chat-container');
chat.renderConversation('conv1', container);
```

## Demo

To see SyzyChat in action, open `example.html` in your browser:

```bash
# Simply open the file in your browser
open example.html
# or
python -m http.server 8000
# Then navigate to http://localhost:8000/example.html
```

The demo showcases:
- Single and multi-panel views
- Text, HTML, and Markdown messages
- Mermaid diagram rendering
- Dynamic message addition
- Dark mode toggle

## API Reference

### Constructor

```javascript
new SyzyChat(options)
```

**Options:**
- `container` (Element): DOM element to render the chat
- `enableMarkdown` (Boolean): Enable Markdown rendering (default: true)
- `enableMermaid` (Boolean): Enable Mermaid diagram rendering (default: true)
- `theme` (String): Theme ('light' or 'dark', default: 'light')

### Methods

#### `createConversation(id, options)`
Create a new conversation.

**Parameters:**
- `id` (String): Unique conversation identifier
- `options` (Object): 
  - `title` (String): Conversation title
  - `participants` (Array): List of participant names
  - `metadata` (Object): Additional metadata

**Returns:** Conversation object

#### `addMessage(conversationId, message)`
Add a message to a conversation.

**Parameters:**
- `conversationId` (String): ID of the target conversation
- `message` (Object):
  - `sender` (String): Message sender name
  - `content` (String): Message content
  - `type` (String): Message type ('text', 'html', 'markdown', 'mermaid')
  - `timestamp` (Date): Message timestamp (optional)
  - `metadata` (Object): Additional metadata (optional)

**Returns:** Message object

#### `renderConversation(conversationId, targetElement)`
Render a conversation in a DOM element.

**Parameters:**
- `conversationId` (String): ID of the conversation to render
- `targetElement` (Element): DOM element to render into

#### `getConversation(conversationId)`
Get a conversation by ID.

**Returns:** Conversation object or undefined

#### `getAllConversations()`
Get all conversations.

**Returns:** Array of conversation objects

## Message Types

### Text Messages
Plain text messages without formatting.

```javascript
chat.addMessage('conv1', {
    sender: 'Alice',
    content: 'This is a plain text message',
    type: 'text'
});
```

### HTML Messages
Messages with custom HTML formatting.

```javascript
chat.addMessage('conv1', {
    sender: 'Bob',
    content: '<strong>Bold</strong> and <em>italic</em> text',
    type: 'html'
});
```

### Markdown Messages
Messages formatted with Markdown syntax.

```javascript
chat.addMessage('conv1', {
    sender: 'Charlie',
    content: '# Heading\n\n**Bold** and *italic* text\n\n- List item 1\n- List item 2',
    type: 'markdown'
});
```

### Mermaid Diagrams
Render diagrams using Mermaid syntax.

```javascript
chat.addMessage('conv1', {
    sender: 'Dave',
    content: 'graph TD\n    A[Start] --> B[End]',
    type: 'mermaid'
});
```

## Multi-Panel View

The example page demonstrates a multi-panel grid layout for viewing multiple conversations simultaneously. You can implement your own layout using CSS Grid or flexbox:

```javascript
// Create multiple conversations
chat.createConversation('conv1', { title: 'Chat 1' });
chat.createConversation('conv2', { title: 'Chat 2' });
chat.createConversation('conv3', { title: 'Chat 3' });

// Render each conversation in its own panel
const panel1 = document.getElementById('panel-1');
const panel2 = document.getElementById('panel-2');
const panel3 = document.getElementById('panel-3');

chat.renderConversation('conv1', panel1);
chat.renderConversation('conv2', panel2);
chat.renderConversation('conv3', panel3);
```

## Browser Support

SyzyChat works in all modern browsers that support ES6:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License

MIT License

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
