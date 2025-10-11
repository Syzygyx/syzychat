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
- **Dark Mode** - Toggle between light and dark themes with comprehensive styling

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
    enableDarkMode: true,
    darkMode: false
});

// Initialize the library
await chat.initialize();

// Send a message
await chat.sendMessage('Hello :rocket: This is **markdown**!', {
    type: 'markdown'
});

// Toggle dark mode
chat.toggleDarkMode();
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
    enableDarkMode: true,   // Enable dark mode functionality
    darkMode: false         // Start in dark mode (requires enableDarkMode: true)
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

### LangGraph.js Methods

#### `configureLangGraph(config)`
Configure LangGraph.js integration for language graph visualizations.

```javascript
chat.configureLangGraph({
    maxNodes: 50,                    // Maximum number of nodes in graph
    maxEdges: 100,                   // Maximum number of edges in graph
    minRelationStrength: 0.3,        // Minimum strength for relationships
    visualizationType: 'force-directed' // Type of visualization
});
```

#### `extractTermsAndRelationships(text, options)`
Extract terms and relationships from text for graph visualization.

```javascript
const data = chat.extractTermsAndRelationships('The cat sat on the mat. The dog ran in the park.', {
    minTermLength: 3,
    includeStopWords: false
});
console.log(data.terms);        // ['cat', 'sat', 'mat', 'dog', 'ran', 'park']
console.log(data.relationships); // Array of relationship objects
```

#### `visualizeGraph(data, options)`
Create a language graph visualization from extracted data.

```javascript
const visualization = await chat.visualizeGraph(data, {
    layout: 'force-directed',
    showLabels: true
});
console.log(visualization.nodes); // Array of node objects
console.log(visualization.edges); // Array of edge objects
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

### Event Handling

#### `onMessage(handler)`
Register a message handler.

```javascript
chat.onMessage((message, options) => {
    console.log('Message received:', message);
});
```

### Dark Mode Methods

#### `enableDarkMode()`
Enable dark mode for the chat interface.

```javascript
chat.enableDarkMode();
```

#### `disableDarkMode()`
Disable dark mode and return to light theme.

```javascript
chat.disableDarkMode();
```

#### `toggleDarkMode()`
Toggle between light and dark modes.

```javascript
chat.toggleDarkMode();
```

#### `isDarkMode()`
Check if dark mode is currently active.

```javascript
const isDark = chat.isDarkMode();
console.log(isDark); // true or false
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
//   darkMode: 'enabled',
//   features: { emoji: true, markdown: true, darkMode: true, ... }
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

### Example 8: Dark Mode

```javascript
const chat = new SyzyChat({
    enableDarkMode: true,
    darkMode: false  // Start in light mode
});
await chat.initialize();

// Toggle dark mode
chat.toggleDarkMode();
console.log('Dark mode:', chat.isDarkMode()); // true

// Check status
const status = chat.getStatus();
console.log('Dark mode status:', status.darkMode); // 'enabled'

// Disable dark mode
chat.disableDarkMode();
console.log('Dark mode:', chat.isDarkMode()); // false
```

### Example 9: LangGraph Visualizations

```javascript
const chat = new SyzyChat();
await chat.initialize();

// Configure LangGraph
chat.configureLangGraph({
    maxNodes: 20,
    maxEdges: 30,
    minRelationStrength: 0.2
});

// Extract terms and relationships from text
const text = 'The artificial intelligence system processes natural language data. Machine learning algorithms analyze patterns.';
const data = chat.extractTermsAndRelationships(text);

// Create visualization
const graph = await chat.visualizeGraph(data);
console.log(`Graph has ${graph.nodes.length} nodes and ${graph.edges.length} edges`);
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
