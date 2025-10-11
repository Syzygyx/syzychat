# SyzyChat 🚀

Syzygyx Chat - A comprehensive chat library with multiple integrations and rendering capabilities.

## Features

- **Rocket.Chat Integration** - Connect to Rocket.Chat servers
- **GoldenLayout Support** - Flexible layout management for chat interfaces
- **OpenRouter AI** - Integration with OpenRouter AI for intelligent responses
- **LangChain.js Support** - Advanced language model chaining capabilities
- **Emoji Support** - Convert emoji shortcodes to actual emojis (`:smile:` → 😊)
- **Markdown Rendering** - Render markdown formatted messages
- **Mermaid Diagrams** - Display Mermaid diagrams in chat
- **HTML Rendering** - Safely render HTML content
- **File Viewer** - View PDF and Markdown files directly within the chat interface

## Installation

```bash
npm install syzychat
```

Or use directly in the browser:

```html
<script src="syzychat.js"></script>
```

## Quick Start

```javascript
// Initialize SyzyChat
const chat = new SyzyChat({
    rocketChatUrl: 'https://your-rocket-chat.com',
    openRouterApiKey: 'your-api-key',
    enableEmoji: true,
    enableMarkdown: true,
    enableMermaid: true,
    enableHTML: true,
    enableFileViewer: true
});

// Initialize the library
await chat.initialize();

// Send a message
await chat.sendMessage('Hello :rocket: This is **markdown**!', {
    type: 'markdown'
});
```

## Configuration Options

```javascript
const options = {
    // Rocket.Chat configuration
    rocketChatUrl: 'https://demo.rocket.chat',
    
    // OpenRouter AI API key
    openRouterApiKey: 'your-api-key',
    
    // GoldenLayout configuration
    goldenLayoutConfig: {
        container: '#layout-container',
        // ... other GoldenLayout options
    },
    
    // Feature toggles
    enableEmoji: true,      // Enable emoji shortcode rendering
    enableMarkdown: true,   // Enable markdown rendering
    enableMermaid: true,    // Enable Mermaid diagram rendering
    enableHTML: true,       // Enable HTML rendering
    enableFileViewer: true, // Enable file viewing capabilities
    supportedFileTypes: ['pdf', 'md', 'markdown']  // Supported file types for viewing
};

const chat = new SyzyChat(options);
```

## API Reference

### Core Methods

#### `initialize()`
Initializes all configured integrations.

```javascript
await chat.initialize();
```

#### `sendMessage(message, options)`
Send a message through the chat system.

```javascript
await chat.sendMessage('Hello World!', {
    type: 'markdown',           // 'text', 'markdown', 'html', 'mermaid'
    sendToRocketChat: true,     // Send to Rocket.Chat
    sendToAI: false            // Send to OpenRouter AI
});
```

#### `processMessage(message, type)`
Process and render a message with the specified type.

```javascript
const rendered = chat.processMessage('# Title\n**Bold text**', 'markdown');
```

### Rocket.Chat Methods

#### `initializeRocketChat()`
Initialize the Rocket.Chat connection.

```javascript
await chat.initializeRocketChat();
```

### OpenRouter AI Methods

#### `sendToOpenRouter(message, options)`
Send a message to OpenRouter AI.

```javascript
const response = await chat.sendToOpenRouter('What is AI?', {
    model: 'openai/gpt-3.5-turbo'
});
```

### LangChain.js Methods

#### `configureLangChain(config)`
Configure LangChain.js integration.

```javascript
chat.configureLangChain({
    model: 'gpt-3.5-turbo',
    temperature: 0.7,
    maxTokens: 1000
});
```

#### `processWithLangChain(message)`
Process a message using LangChain.js.

```javascript
const result = await chat.processWithLangChain('Analyze this text');
```

### Rendering Methods

#### `renderEmoji(content)`
Convert emoji shortcodes to emojis.

```javascript
const text = chat.renderEmoji('Hello :smile: :rocket:');
// Result: "Hello 😊 🚀"
```

Supported emoji shortcodes:
- `:smile:` → 😊
- `:heart:` → ❤️
- `:thumbsup:` → 👍
- `:rocket:` → 🚀
- `:fire:` → 🔥
- `:star:` → ⭐
- `:check:` → ✅
- `:warning:` → ⚠️
- `:info:` → ℹ️
- `:question:` → ❓

#### `renderMarkdown(content)`
Render markdown to HTML.

```javascript
const html = chat.renderMarkdown('# Title\n**bold** *italic*');
```

#### `renderHTML(content)`
Render HTML content.

```javascript
const element = chat.renderHTML('<div>HTML content</div>');
```

#### `renderMermaid(content)`
Prepare Mermaid diagram for rendering.

```javascript
const diagram = chat.renderMermaid(`
graph TD
    A[Start] --> B[End]
`);
```

#### `renderPDF(fileUrl)`
Render a PDF file viewer.

```javascript
const viewer = chat.renderPDF('https://example.com/document.pdf');
```

#### `renderMarkdownFile(content, filename)`
Render a Markdown file with proper formatting.

```javascript
const viewer = chat.renderMarkdownFile('# Hello\nMarkdown content', 'readme.md');
```

#### `viewFile(fileUrl, options)`
View a file with automatic type detection. Supports PDF and Markdown files.

```javascript
// View a PDF file
const pdfViewer = chat.viewFile('document.pdf');

// View a Markdown file (content must be provided)
const mdViewer = chat.viewFile('readme.md', {
    content: '# Title\n\nMarkdown content here'
});

// Explicitly specify file type
const viewer = chat.viewFile('file.pdf', { type: 'pdf' });
```

### Event Handling

#### `onMessage(handler)`
Register a message handler.

```javascript
chat.onMessage((message, options) => {
    console.log('Message received:', message);
});
```

### Status Methods

#### `getStatus()`
Get the current status of all integrations.

```javascript
const status = chat.getStatus();
console.log(status);
// {
//   rocketChat: 'connected',
//   goldenLayout: 'initialized',
//   langChain: 'configured',
//   openRouter: 'configured',
//   features: { emoji: true, markdown: true, ... }
// }
```

## Usage Examples

### Example 1: Basic Chat with Emoji

```javascript
const chat = new SyzyChat({ enableEmoji: true });
await chat.initialize();

await chat.sendMessage('Great work! :thumbsup: :fire:', {
    type: 'text'
});
```

### Example 2: Markdown Messages

```javascript
const chat = new SyzyChat({ enableMarkdown: true });
await chat.initialize();

const markdown = `
# Meeting Notes
## Attendees
- Alice
- Bob

**Action Items:**
1. Review PR
2. Deploy to production
`;

await chat.sendMessage(markdown, { type: 'markdown' });
```

### Example 3: AI-Powered Chat

```javascript
const chat = new SyzyChat({
    openRouterApiKey: 'your-key'
});
await chat.initialize();

const response = await chat.sendMessage('What is quantum computing?', {
    sendToAI: true,
    model: 'openai/gpt-3.5-turbo'
});

console.log(response);
```

### Example 4: Mermaid Diagrams

```javascript
const chat = new SyzyChat({ enableMermaid: true });
await chat.initialize();

const diagram = `
graph LR
    A[Client] --> B[Server]
    B --> C[Database]
    C --> B
    B --> A
`;

await chat.sendMessage(diagram, { type: 'mermaid' });
```

### Example 5: File Viewing

```javascript
const chat = new SyzyChat({ 
    enableFileViewer: true,
    enableMarkdown: true
});
await chat.initialize();

// View a PDF file
const pdfViewer = chat.viewFile('https://example.com/report.pdf');
document.body.appendChild(pdfViewer);

// View a Markdown file
const markdownContent = `
# Project Documentation

## Overview
This is a comprehensive guide to our project.

### Features
- Feature 1
- Feature 2

**Note:** This document is updated regularly.
`;

const mdViewer = chat.viewFile('documentation.md', {
    content: markdownContent
});
document.body.appendChild(mdViewer);
```

## Demo

Open `example.html` in your browser to see a live demonstration of all features.

## Browser Compatibility

SyzyChat works in all modern browsers that support ES6+:
- Chrome 60+
- Firefox 60+
- Safari 12+
- Edge 79+

## Dependencies

- `@rocket.chat/sdk` - Rocket.Chat integration
- `golden-layout` - Layout management
- `langchain` - LangChain.js support
- `marked` - Markdown parsing
- `mermaid` - Mermaid diagram rendering
- `emoji-regex` - Emoji detection and handling

## License

ISC

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues and questions, please use the GitHub issue tracker.
