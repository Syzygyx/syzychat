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
- **Electronic Schematics** - Generate and view circuit diagrams from text descriptions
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
// Initialize SyzyChat
const chat = new SyzyChat({
    rocketChatUrl: 'https://your-rocket-chat.com',
    openRouterApiKey: 'your-api-key',
    enableEmoji: true,
    enableMarkdown: true,
    enableMermaid: true,
    enableHTML: true,
    enableSchematic: true
});

// Initialize the library
await chat.initialize();

// Send a message
await chat.sendMessage('Hello :rocket: This is **markdown**!', {
    type: 'markdown'
});
```

## Configuration Options

### Secure Configuration Management

SyzyChat includes built-in secure configuration management for API keys and secrets with the following features:

- **Environment Variable Support** - Load configuration from environment variables (Node.js)
- **Secret Masking** - Automatically masks sensitive values in logs
- **Configuration Validation** - Validates URLs and detects placeholder API keys
- **Priority System** - Options > Environment Variables

#### Using Environment Variables

Create a `.env` file (see `.env.example`):

```bash
SYZYCHAT_ROCKET_CHAT_URL=https://your-rocket-chat.com
SYZYCHAT_OPEN_ROUTER_API_KEY=your-actual-api-key
```

Then initialize without passing sensitive values:

```javascript
// API keys automatically loaded from environment
const chat = new SyzyChat({
    enableEmoji: true,
    enableMarkdown: true
});
```

#### Using Options (Direct Configuration)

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
    enableSchematic: true   // Enable electronic schematic rendering
};

const chat = new SyzyChat(options);
```

### Security Best Practices

1. **Never commit API keys** - Use environment variables or `.env` files (already in `.gitignore`)
2. **Use `.env.example`** - Document required environment variables
3. **Masked Logging** - All sensitive values are automatically masked in console output
4. **Validation** - Configuration values are validated on initialization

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
    type: 'markdown',           // 'text', 'markdown', 'html', 'mermaid', 'schematic'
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

#### `renderSchematic(content)`
Render electronic circuit schematics from text descriptions.

```javascript
const schematic = chat.renderSchematic(`
# LED Circuit
BATTERY V1 9V
RESISTOR R1 220Ω
LED D1 Red
GROUND GND
`);
```

Supported component types:
- `RESISTOR` or `R` - Resistor with value (e.g., `R1 220Ω`)
- `CAPACITOR` or `C` - Capacitor with value (e.g., `C1 100µF`)
- `INDUCTOR` or `L` - Inductor with value (e.g., `L1 10mH`)
- `LED` - Light Emitting Diode (e.g., `D1 Red`)
- `BATTERY` or `V` - Battery/voltage source (e.g., `V1 9V`)
- `GROUND` or `GND` - Ground connection
- Custom components are rendered as generic boxes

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
//   openRouterKey: 'sk-o***r123',  // Masked for security
//   features: { emoji: true, markdown: true, ... }
// }
```

### ConfigManager Methods

The `ConfigManager` class is used internally but can also be accessed directly:

#### `mask(value)`
Mask a sensitive value for safe logging.

```javascript
const configManager = new SyzyConfigManager();
const masked = configManager.mask('sk-or-v1-secret123456');
console.log(masked); // 'sk-o***3456'
```

#### `isSensitive(key)`
Check if a configuration key contains sensitive information.

```javascript
configManager.isSensitive('openRouterApiKey'); // true
configManager.isSensitive('enableEmoji');       // false
```

#### `createSafeLogObject(obj)`
Create a logging-safe version of an object with masked sensitive values.

```javascript
const safe = configManager.createSafeLogObject({
    openRouterApiKey: 'secret-key',
    rocketChatUrl: 'https://chat.example.com'
});
// { openRouterApiKey: 'sec***key', rocketChatUrl: 'https://chat.example.com' }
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

### Example 3: AI-Powered Chat (Secure Configuration)

```javascript
// Using environment variables (recommended)
// Set SYZYCHAT_OPEN_ROUTER_API_KEY in your environment
const chat = new SyzyChat();
await chat.initialize();

const response = await chat.sendMessage('What is quantum computing?', {
    sendToAI: true,
    model: 'openai/gpt-3.5-turbo'
});

console.log(response);
// API key is automatically masked in logs: "Sending message to OpenRouter AI with key: sk-o***r123"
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

### Example 5: Electronic Schematics

```javascript
const chat = new SyzyChat({ enableSchematic: true });
await chat.initialize();

const circuit = `
# Simple LED Circuit
BATTERY V1 9V
RESISTOR R1 220Ω
LED D1 Red
GROUND GND
`;

await chat.sendMessage(circuit, { type: 'schematic' });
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
