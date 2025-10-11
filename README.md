# SyzyChat 🚀

Syzygyx Chat - A comprehensive chat library with multiple integrations and rendering capabilities.

## Features

- **Extensible Chat Provider Framework** - Easily integrate multiple AI chat providers
- **OpenRouter AI with Model Selection** - Switch between different AI models dynamically
- **Rocket.Chat Integration** - Connect to Rocket.Chat servers
- **GoldenLayout Support** - Flexible layout management for chat interfaces
- **LangChain.js Support** - Advanced language model chaining capabilities
- **Emoji Support** - Convert emoji shortcodes to actual emojis (`:smile:` → 😊)
- **Markdown Rendering** - Render markdown formatted messages
- **Mermaid Diagrams** - Display Mermaid diagrams in chat
- **HTML Rendering** - Safely render HTML content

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
// Initialize SyzyChat with OpenRouter
const chat = new SyzyChat({
    rocketChatUrl: 'https://your-rocket-chat.com',
    openRouterApiKey: 'your-api-key',
    defaultModel: 'openai/gpt-4',  // Optional: specify default model
    enableEmoji: true,
    enableMarkdown: true,
    enableMermaid: true,
    enableHTML: true
});

// Initialize the library
await chat.initialize();

// Send a message
await chat.sendMessage('Hello :rocket: This is **markdown**!', {
    type: 'markdown'
});

// Send to AI with specific model
const response = await chat.sendMessage('What is AI?', {
    sendToAI: true,
    model: 'anthropic/claude-3-opus'
});
```

## Configuration Options

```javascript
const options = {
    // Rocket.Chat configuration
    rocketChatUrl: 'https://demo.rocket.chat',
    
    // OpenRouter AI configuration
    openRouterApiKey: 'your-api-key',
    defaultModel: 'openai/gpt-3.5-turbo',  // Default AI model
    defaultProvider: 'openrouter',          // Default chat provider
    
    // GoldenLayout configuration
    goldenLayoutConfig: {
        container: '#layout-container',
        // ... other GoldenLayout options
    },
    
    // Feature toggles
    enableEmoji: true,      // Enable emoji shortcode rendering
    enableMarkdown: true,   // Enable markdown rendering
    enableMermaid: true,    // Enable Mermaid diagram rendering
    enableHTML: true        // Enable HTML rendering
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

### Chat Provider Framework Methods

#### `registerProvider(name, provider)`
Register a custom chat provider.

```javascript
// Create a custom provider
class MyCustomProvider extends ChatProvider {
    async sendMessage(message, options) {
        // Your implementation
        return { response: 'Custom response' };
    }
}

chat.registerProvider('mycustom', new MyCustomProvider({ apiKey: 'key' }));
```

#### `setActiveProvider(name)`
Set the active chat provider.

```javascript
chat.setActiveProvider('openrouter');
```

#### `getActiveProvider()`
Get the current active provider instance.

```javascript
const provider = chat.getActiveProvider();
console.log(provider.name); // 'OpenRouter'
```

#### `getAvailableModels()`
Get list of available models for the active provider.

```javascript
const models = await chat.getAvailableModels();
// ['openai/gpt-4', 'openai/gpt-3.5-turbo', 'anthropic/claude-3-opus', ...]
```

#### `setModel(model)`
Switch to a different AI model.

```javascript
chat.setModel('anthropic/claude-3-opus');
```

#### `getModel()`
Get the current active model.

```javascript
const currentModel = chat.getModel();
console.log(currentModel); // 'anthropic/claude-3-opus'
```

#### `sendToProvider(message, options)`
Send a message using the active provider.

```javascript
const response = await chat.sendToProvider('Hello AI!', {
    model: 'openai/gpt-4'  // Optional: override current model
});
```

### OpenRouter AI Methods

#### `sendToOpenRouter(message, options)`
Send a message to OpenRouter AI. (Deprecated: use `sendToProvider()` instead)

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
