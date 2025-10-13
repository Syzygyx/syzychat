# SyzyChat 🚀

Syzygyx Chat - A comprehensive chat library with multiple integrations and rendering capabilities.

## Features

- **Rocket.Chat Integration** - Connect to Rocket.Chat servers
- **GoldenLayout Support** - Flexible layout management for chat interfaces
- **OpenRouter AI** - Integration with OpenRouter AI for intelligent responses
- **LangChain.js Support** - Advanced language model chaining capabilities
<<<<<<< HEAD
<<<<<<< HEAD
- **Google Docs Integration** - Create, read, and update Google Docs using natural language commands
=======
- **RAG Multi-Conversation Chat** - Retrieval-Augmented Generation with semantic search and context sharing
>>>>>>> 6c90828 (Changes before error encountered)
=======
- **RAG Multi-Conversation Chat** - Retrieval-Augmented Generation with semantic search and context sharing
>>>>>>> origin/copilot/add-multi-conversation-rag-chat
- **Pyodide Integration** - Execute Python code directly in the browser with AI assistance
- **File Upload Support** - Secure file uploads with project association, validation, and storage
- **Emoji Support** - Convert emoji shortcodes to actual emojis (`:smile:` → 😊)
- **Markdown Rendering** - Render markdown formatted messages
- **Mermaid Diagrams** - Display Mermaid diagrams in chat
- **Electronic Schematics** - Generate and view circuit diagrams from text descriptions
- **EasyEDA Integration** - Create and edit electronic schematics with OpenRouter AI assistance (NEW!)
- **Molecular Visualization** - Render molecular structures from SMILES, InChI, and molecular formulas
- **HTML Rendering** - Safely render HTML content
- **Raw Response Viewer** - Long-press on LLM responses to view raw API response data (including usage stats, model info, etc.)
- **Swipe Gestures** - Intuitive swipe gestures on mobile devices to open/close side panels (swipe right for Projects, swipe left for Documents)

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
    googleDocsApiKey: 'your-google-api-key',
    googleDocsClientId: 'your-google-client-id',
    enableEmoji: true,
    enableMarkdown: true,
    enableMermaid: true,
    enableHTML: true,
    enableRAG: true,  // Enable RAG features
    enableSchematic: true,
    enableMolecular: true,  // Enable molecular visualization
    enableEasyEDA: true  // Enable EasyEDA schematic creation and editing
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
    
    // Google Docs API credentials
    googleDocsApiKey: 'your-google-api-key',
    googleDocsClientId: 'your-google-client-id',
    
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
<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
    enableRAG: true         // Enable RAG (Retrieval-Augmented Generation)
=======
    enableSchematic: true   // Enable electronic schematic rendering
>>>>>>> 9b9c985 (Add electronic schematic editing and rendering feature)
=======
    enableSchematic: true   // Enable electronic schematic rendering
>>>>>>> 6556314 (Add electronic schematic editing and rendering feature)
=======
    enableSchematic: true   // Enable electronic schematic rendering
>>>>>>> origin/copilot/add-schematic-editing-rendering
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

### EasyEDA Integration Methods

#### `createEasyEDASchematic(name, description)`
Create a new empty schematic.

```javascript
const schematic = chat.createEasyEDASchematic('LED Circuit', 'Simple LED circuit');
```

#### `createEasyEDASchematicFromText(name, description)`
Create a schematic from text description.

```javascript
const circuit = `
BATTERY V1 9V
RESISTOR R1 220Ω
LED D1 Red
GROUND GND
`;
const schematic = chat.createEasyEDASchematicFromText('LED Circuit', circuit);
```

#### `addEasyEDAComponent(schematicId, component)`
Add a component to a schematic.

```javascript
chat.addEasyEDAComponent(schematic.id, {
    type: 'RESISTOR',
    value: '1kΩ',
    position: { x: 100, y: 100 }
});
```

#### `getEasyEDAAIAssistance(prompt, options)`
Get AI assistance for circuit design.

```javascript
const help = await chat.getEasyEDAAIAssistance(
    'How do I calculate resistor value for an LED?'
);
console.log(help.response);
```

#### `exportEasyEDASchematic(schematicId)`
Export schematic to EasyEDA JSON format.

```javascript
const json = chat.exportEasyEDASchematic(schematic.id);
```

#### `listEasyEDASchematics()`
List all schematics.

```javascript
const schematics = chat.listEasyEDASchematics();
schematics.forEach(s => console.log(s.name));
```

#### `validateEasyEDASchematic(schematicId)`
Validate a schematic.

```javascript
const validation = chat.validateEasyEDASchematic(schematic.id);
if (validation.valid) {
    console.log('✅ Circuit is valid');
}
```

For complete documentation, see [EASYEDA_INTEGRATION.md](EASYEDA_INTEGRATION.md).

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

<<<<<<< HEAD
<<<<<<< HEAD
### Google Docs Methods

#### `initializeGoogleDocs()`
Initialize the Google Docs connection.

```javascript
await chat.initializeGoogleDocs();
```

#### `createGoogleDoc(title, content)`
Create a new Google Doc.

```javascript
const result = await chat.createGoogleDoc('My Document', 'Initial content');
console.log(result.documentId); // doc_1234567890
console.log(result.url); // https://docs.google.com/document/d/doc_1234567890/edit
```

#### `getGoogleDoc(documentId)`
Retrieve a Google Doc by ID.

```javascript
const result = await chat.getGoogleDoc('doc_1234567890');
console.log(result.document.title);
console.log(result.document.content);
```

#### `updateGoogleDoc(documentId, updates)`
Update a Google Doc.

```javascript
// Replace content
await chat.updateGoogleDoc('doc_1234567890', {
    content: 'New content'
});

// Append content
await chat.updateGoogleDoc('doc_1234567890', {
    append: '\nAdditional content'
});

// Update title
await chat.updateGoogleDoc('doc_1234567890', {
    title: 'New Title'
});
```

#### `executeGoogleDocsCommand(command)`
Execute Google Docs operations using natural language commands.

```javascript
// Create a document
await chat.executeGoogleDocsCommand('create document "Meeting Notes"');

// Get a document
await chat.executeGoogleDocsCommand('get document doc_1234567890');

// Update a document
await chat.executeGoogleDocsCommand('update document doc_1234567890 with "New content"');

// Append to a document
await chat.executeGoogleDocsCommand('append "More text" to document doc_1234567890');
```

Supported natural language patterns:
- `"create document 'Title'"` or `"create doc named Title"`
- `"get document doc_123"` or `"retrieve doc doc_123"`
- `"update document doc_123 with 'content'"` or `"update doc doc_123 to 'content'"`
- `"append 'text' to document doc_123"` or `"add 'text' to doc doc_123"`
=======
=======
>>>>>>> origin/copilot/add-multi-conversation-rag-chat
### RAG (Retrieval-Augmented Generation) Methods

#### `createConversation(name, options)`
Create a new conversation for RAG chat.

```javascript
const conversation = chat.createConversation('Customer Support', {
    metadata: { department: 'support' }
});
```

#### `switchConversation(conversationId)`
Switch to a different conversation.

```javascript
chat.switchConversation(conversation.id);
```

#### `listConversations()`
List all conversations.

```javascript
const conversations = chat.listConversations();
// Returns: [{ id, name, created, messageCount, contextCount, metadata }]
```

#### `deleteConversation(conversationId)`
Delete a conversation.

```javascript
chat.deleteConversation(conversation.id);
```

#### `addDocument(content, metadata)`
Add a document to the RAG knowledge base.

```javascript
chat.addDocument('JavaScript is a programming language.', {
    source: 'documentation',
    category: 'programming'
});
```

#### `semanticSearch(query, options)`
Search across documents and context using semantic similarity.

```javascript
const results = chat.semanticSearch('programming languages', {
    limit: 5,           // Maximum results
    threshold: 0.1,     // Minimum similarity score
    searchIn: 'all'     // 'documents', 'conversation', 'shared', 'all'
});
```

#### `addContextToConversation(content, metadata)`
Add context to the current conversation.

```javascript
chat.addContextToConversation('User prefers dark mode', {
    type: 'preference'
});
```

#### `addSharedContext(content, metadata)`
Add context accessible by all conversations.

```javascript
chat.addSharedContext('Company policy: Support available 24/7');
```

#### `shareContextBetweenConversations(fromConvId, toConvId, contextId)`
Share specific context between conversations.

```javascript
chat.shareContextBetweenConversations(conv1.id, conv2.id, contextId);
```

#### `sendRAGMessage(message, options)`
Send a message with automatic context retrieval.

```javascript
const result = await chat.sendRAGMessage('How do I reset my password?', {
    sendToAI: true,
    contextLimit: 3,        // Number of context items to retrieve
    contextThreshold: 0.1,  // Minimum similarity for context
    searchIn: 'all'         // Where to search for context
});
```

#### `getConversationHistory(conversationId)`
Get the full history of a conversation.

```javascript
const history = chat.getConversationHistory();
// Returns: { id, name, created, messages, context, metadata }
```
<<<<<<< HEAD
>>>>>>> 6c90828 (Changes before error encountered)
=======
>>>>>>> origin/copilot/add-multi-conversation-rag-chat

### File Upload Methods

SyzyChat supports secure file uploads with project association. Files can be uploaded to a backend server and associated with specific projects for organized file management.

#### `uploadFile(file, projectId, backendUrl)`
Upload a file to a project.

```javascript
const fileInput = document.getElementById('fileInput');
const file = fileInput.files[0];

const result = await chat.uploadFile(file, 'project-123', 'http://localhost:3000');
console.log('File uploaded:', result.file.filename);
```

**Parameters:**
- `file` (File|Blob): The file to upload
- `projectId` (string): The project ID (default: 'default')
- `backendUrl` (string): The backend URL (optional, uses `options.backendUrl` if not provided)

**Returns:** Promise<Object> with file details including `id`, `originalName`, `filename`, `size`, `mimetype`, `projectId`, and `uploadedAt`.

**Security Features:**
- File type validation (whitelist approach)
- File size limits (default 10MB, configurable)
- Filename sanitization
- Project-based file organization

#### `getProjectFiles(projectId, backendUrl)`
Get all files associated with a project.

```javascript
const files = await chat.getProjectFiles('project-123', 'http://localhost:3000');
files.forEach(file => {
    console.log(`${file.filename} - ${file.size} bytes`);
});
```

**Parameters:**
- `projectId` (string): The project ID (default: 'default')
- `backendUrl` (string): The backend URL (optional)

**Returns:** Promise<Array> of file objects with `id`, `filename`, `size`, and `uploadedAt` properties.

#### `deleteFile(projectId, fileId, backendUrl)`
Delete a file from a project.

```javascript
await chat.deleteFile('project-123', 'file-id-123', 'http://localhost:3000');
console.log('File deleted successfully');
```

**Parameters:**
- `projectId` (string): The project ID
- `fileId` (string): The file ID
- `backendUrl` (string): The backend URL (optional)

**Returns:** Promise<Object> with success confirmation.

#### `getFileDownloadUrl(projectId, fileId, backendUrl)`
Get the download URL for a file.

```javascript
const url = chat.getFileDownloadUrl('project-123', 'file-id-123', 'http://localhost:3000');
window.open(url, '_blank'); // Download the file
```

**Parameters:**
- `projectId` (string): The project ID
- `fileId` (string): The file ID
- `backendUrl` (string): The backend URL (optional)

**Returns:** string - The download URL for the file.

**Supported File Types:**
- Images: JPEG, PNG, GIF, WebP
- Documents: PDF, TXT, Markdown, CSV, JSON
- Office: DOCX, XLSX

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
Render Mermaid diagrams with full support for various diagram types.

**Features:**
- Supports all Mermaid diagram types (flowchart, sequence, class, Gantt, state, etc.)
- Automatic rendering when embedded in Markdown (```mermaid blocks)
- Modern Mermaid API (mermaid.run) for better performance
- Error handling with detailed error messages
- Dark mode support with custom theme variables
- Responsive design

**Usage:**

Direct rendering:
```javascript
const diagram = chat.renderMermaid(`
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Success]
    B -->|No| D[Retry]
`);
```

In Markdown (automatic detection):
```javascript
const content = chat.renderMarkdown(`
Here's a diagram:

\`\`\`mermaid
sequenceDiagram
    User->>App: Request
    App->>Server: API Call
    Server-->>App: Response
    App-->>User: Display
\`\`\`

Text continues here.
`);
```

**Supported Diagram Types:**
- Flowcharts (`graph`, `flowchart`)
- Sequence diagrams (`sequenceDiagram`)
- Class diagrams (`classDiagram`)
- State diagrams (`stateDiagram`, `stateDiagram-v2`)
- Entity Relationship diagrams (`erDiagram`)
- Gantt charts (`gantt`)
- Pie charts (`pie`)
- Git graphs (`gitGraph`)
- And more...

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

#### `renderMolecular(content)`
Render molecular structures from SMILES notation, InChI identifiers, or molecular formulas.

```javascript
// Render SMILES notation
const structure = chat.renderMolecular('CCO');  // Ethanol

// Render molecular formula
const formula = chat.renderMolecular('C6H12O6');  // Glucose

// Render InChI identifier
const inchi = chat.renderMolecular('InChI=1S/C2H6O/c1-2-3/h3H,2H2,1H3');
```

**Features:**
- Automatic format detection (SMILES, InChI, Molecular Formula)
- 2D structure visualization with proper atom coloring
- Error handling for invalid molecular data
- Support for aromatic compounds (lowercase SMILES notation)
- Embedded in Markdown via ` ```smiles ` or ` ```molecular ` code blocks

**Supported Formats:**
- **SMILES**: Simplified Molecular Input Line Entry System
  - Example: `CCO` (ethanol), `c1ccccc1` (benzene), `CN1C=NC2=C1C(=O)N(C(=O)N2C)C` (caffeine)
- **InChI**: International Chemical Identifier
  - Example: `InChI=1S/C2H6O/c1-2-3/h3H,2H2,1H3`
- **Molecular Formula**: Standard chemical notation
  - Example: `H2O`, `C6H12O6`, `NaCl`

**Error Handling:**

Invalid molecular data displays a user-friendly error message:
```javascript
const invalid = chat.renderMolecular('invalid data');
// Shows: "Invalid Molecular Data: Unsupported format..."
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
<<<<<<< HEAD
<<<<<<< HEAD
//   openRouterKey: 'sk-o***r123',  // Masked for security
=======
//   googleDocs: 'connected',
>>>>>>> 74aad20 (Add Google Docs integration with natural language interface)
=======
//   googleDocs: 'connected',
>>>>>>> origin/copilot/add-google-docs-integration-2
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

SyzyChat now has full support for Mermaid diagrams with automatic detection in Markdown:

```javascript
const chat = new SyzyChat({ 
    enableMarkdown: true,
    enableMermaid: true 
});
await chat.initialize();

// Diagrams are automatically detected and rendered in Markdown
const message = `
Here's a system architecture:

\`\`\`mermaid
graph LR
    A[Client] --> B[Load Balancer]
    B --> C[Server 1]
    B --> D[Server 2]
    C --> E[Database]
    D --> E
\`\`\`

Multiple diagram types are supported:

\`\`\`mermaid
sequenceDiagram
    User->>App: Login Request
    App->>Auth: Validate
    Auth-->>App: Token
    App-->>User: Success
\`\`\`
`;

// Render the markdown with embedded diagrams
const rendered = chat.renderMarkdown(message);
// Diagrams will be automatically rendered!

// Or render a diagram directly
const diagram = chat.renderMermaid(`
graph TD
    Start --> Process
    Process --> End
`);
```

<<<<<<< HEAD
<<<<<<< HEAD
<<<<<<< HEAD
### Example 5: Google Docs with Natural Language

```javascript
const chat = new SyzyChat({
    googleDocsApiKey: 'your-api-key',
    googleDocsClientId: 'your-client-id'
});
await chat.initialize();

// Create a document using natural language
const createResult = await chat.executeGoogleDocsCommand('create document "Project Plan"');
console.log(`Document created: ${createResult.url}`);

// Update the document
const docId = createResult.documentId;
await chat.executeGoogleDocsCommand(`update document ${docId} with "## Goals\n1. Complete phase 1\n2. Review feedback"`);

// Retrieve and display the document
const doc = await chat.getGoogleDoc(docId);
console.log(`Title: ${doc.document.title}`);
console.log(`Content: ${doc.document.content}`);
=======
=======
>>>>>>> 6556314 (Add electronic schematic editing and rendering feature)
=======
>>>>>>> origin/copilot/add-schematic-editing-rendering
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
<<<<<<< HEAD
<<<<<<< HEAD
>>>>>>> 9b9c985 (Add electronic schematic editing and rendering feature)
=======
>>>>>>> 6556314 (Add electronic schematic editing and rendering feature)
=======
>>>>>>> origin/copilot/add-schematic-editing-rendering
```

### Example 6: EasyEDA Integration - Create and Edit Schematics

SyzyChat integrates with EasyEDA for electronic schematic creation and editing, with OpenRouter AI assistance:

```javascript
const chat = new SyzyChat({
    openRouterApiKey: 'your-api-key',
    enableEasyEDA: true
});
await chat.init();

// Create a schematic from text description
const circuit = `
BATTERY V1 9V
RESISTOR R1 220Ω
LED D1 Red
GROUND GND
`;

const schematic = chat.createEasyEDASchematicFromText('LED Circuit', circuit);
console.log(`Created schematic: ${schematic.name} with ${schematic.components.length} components`);

// Get AI assistance for circuit design
const help = await chat.getEasyEDAAIAssistance(
    'How do I calculate the resistor value for an LED with a 12V supply?'
);
console.log(help.response);

// Validate the circuit
const validation = chat.validateEasyEDASchematic(schematic.id);
if (validation.valid) {
    console.log('✅ Circuit is valid!');
}

// Export to EasyEDA format
const easyedaJson = chat.exportEasyEDASchematic(schematic.id);
// Use this JSON to import into EasyEDA

// List all schematics
const allSchematics = chat.listEasyEDASchematics();
console.log(`Total schematics: ${allSchematics.length}`);
```

For detailed documentation, see [EASYEDA_INTEGRATION.md](EASYEDA_INTEGRATION.md).

### Example 7: Molecular Visualization

SyzyChat supports rendering molecular structures from SMILES notation, InChI identifiers, and molecular formulas:

```javascript
const chat = new SyzyChat({ 
    enableMolecular: true,
    enableMarkdown: true
});
await chat.initialize();

// Render a SMILES notation directly
const ethanol = await chat.sendMessage('CCO', { type: 'molecular' });
// Displays: 2D molecular structure of ethanol

// Render a molecular formula
const glucose = await chat.sendMessage('C6H12O6', { type: 'molecular' });
// Displays: Text representation of glucose formula

// Embed molecular structures in Markdown
const message = `
## Chemical Structure Analysis

Here is the structure of caffeine:

\`\`\`smiles
CN1C=NC2=C1C(=O)N(C(=O)N2C)C
\`\`\`

And benzene (aromatic):

\`\`\`molecular
c1ccccc1
\`\`\`
`;

const rendered = chat.renderMarkdown(message);
// Molecular structures are automatically rendered in the markdown!
```

**Supported Formats:**
- **SMILES** - Simplified Molecular Input Line Entry System
- **InChI** - International Chemical Identifier (e.g., `InChI=1S/C2H6O/c1-2-3/h3H,2H2,1H3`)
- **Molecular Formulas** - Standard chemical formulas (e.g., `C6H12O6`, `H2O`)

**Error Handling:**

Invalid molecular data is handled gracefully with user-friendly error messages:

```javascript
// Invalid input
const invalid = await chat.sendMessage('Not a valid molecule!', { type: 'molecular' });
// Displays: Error message explaining unsupported format
```

### Example 8: File Uploads for Projects

```javascript
const chat = new SyzyChat({ 
    backendUrl: 'http://localhost:3000'
});
await chat.initialize();

// Upload a file to a project
const fileInput = document.getElementById('fileInput');
const file = fileInput.files[0];
const projectId = 'project-123';

try {
    const result = await chat.uploadFile(file, projectId);
    console.log('File uploaded:', result.file.filename);
    console.log('File ID:', result.file.id);
    
    // Get all files for the project
    const files = await chat.getProjectFiles(projectId);
    console.log(`Project has ${files.length} files`);
    
    // Download a file
    const downloadUrl = chat.getFileDownloadUrl(projectId, result.file.id);
    window.open(downloadUrl, '_blank');
    
    // Delete a file
    await chat.deleteFile(projectId, result.file.id);
    console.log('File deleted successfully');
} catch (error) {
    console.error('File operation error:', error);
}
```

**Backend Setup:**

The file upload feature requires a backend server. You can use the provided `backend-proxy-example.js`:

```bash
# Install dependencies
npm install

# Set environment variables
export UPLOAD_DIR=/path/to/uploads
export MAX_FILE_SIZE=10485760  # 10MB in bytes

# Start the server
node backend-proxy-example.js
```

### Example 8: Python Code Execution with Pyodide

```javascript
// Initialize SyzyChat with Pyodide enabled
const chat = new SyzyChat({ 
    enablePyodide: true,
    pyodideConfig: {
        timeout: 30000,
        allowPackageInstall: true
    }
});
await chat.initialize();

// Execute Python code
const result = await chat.pyodideTool.executeCode(`
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(f"Factorial of 5: {factorial(5)}")
`);

console.log('Output:', result.stdout);
// Output: Factorial of 5: 120

// Execute Python with automatic package installation
const dataAnalysis = await chat.pyodideTool.executeCodeWithAutoInstall(`
import numpy as np

data = np.array([1, 2, 3, 4, 5])
print(f"Array: {data}")
print(f"Mean: {np.mean(data)}")
print(f"Standard Deviation: {np.std(data):.2f}")
`);

console.log('Analysis output:', dataAnalysis.stdout);
```

**Using the Pyodide UI Component:**

```html
<!DOCTYPE html>
<html>
<head>
    <title>Python in Browser</title>
</head>
<body>
    <div id="pyodide-container"></div>

    <script src="pyodide-tool.js"></script>
    <script src="pyodide-ui.js"></script>
    <script>
        const tool = new PyodideTool();
        const ui = new PyodideUI(tool, {
            containerId: 'pyodide-container',
            theme: 'dark',
            showPackageManager: true
        });
        
        ui.render();
        await tool.initialize();
    </script>
</body>
</html>
```

For more details, see [PYODIDE_INTEGRATION.md](PYODIDE_INTEGRATION.md).

The backend provides these endpoints:
- `POST /api/upload` - Upload a file
- `GET /api/files/:projectId` - List project files
- `DELETE /api/files/:projectId/:fileId` - Delete a file
- `GET /api/files/:projectId/:fileId/download` - Download a file

**Security Considerations:**
- Files are validated by type (whitelist approach)
- File sizes are limited (configurable, default 10MB)
- Filenames are sanitized to prevent directory traversal
- Files are organized by project ID
- All uploads are stored securely on the server

## Raw Response Viewer

The Raw Response Viewer feature allows users to inspect the complete LLM API response data by long-pressing on assistant messages. This is useful for debugging, monitoring usage, and understanding the full context of AI responses.

### How It Works

**Desktop:**
- Click and hold on any assistant message for 750ms
- A modal will appear showing the raw JSON response data

**Mobile:**
- Touch and hold on any assistant message for 750ms
- A modal will appear showing the raw JSON response data

**Dismissing the Modal:**
- Click the × button in the modal header
- Click outside the modal
- Press the Escape key

### What Data Is Shown

The raw response typically includes:
- **Content**: The actual message text
- **Model**: The AI model used (e.g., "gpt-3.5-turbo")
- **Usage**: Token counts (prompt_tokens, completion_tokens, total_tokens)
- **Timestamp**: When the response was received
- **Error Information**: If applicable, error messages and status codes

### Example Usage

```javascript
// When adding messages, pass the raw response data
addMessage('assistant', 'Hello! How can I help?', {
    reply: 'Hello! How can I help?',
    model: 'openai/gpt-3.5-turbo',
    usage: {
        prompt_tokens: 10,
        completion_tokens: 15,
        total_tokens: 25
    },
    timestamp: new Date().toISOString()
});
```

### Testing

A comprehensive test page is available at `test-long-press.html` that demonstrates:
- Simple responses with basic data
- Complex responses with usage statistics
- Error responses
- Cross-device compatibility (mobile and desktop)

### Browser Compatibility

The long-press feature works on:
- **Desktop**: All modern browsers with mouse support
- **Mobile**: iOS Safari, Chrome, Firefox, and other touch-enabled browsers
- **Tablets**: Full touch support with proper event handling

### Implementation Details

The feature uses a combination of:
- Touch events (`touchstart`, `touchend`, `touchmove`) for mobile devices
- Mouse events (`mousedown`, `mouseup`, `mouseleave`) for desktop
- A 750ms timer to distinguish between regular taps/clicks and long presses
- Context menu prevention during long press to avoid interference

---

## Swipe Gestures

SyzyChat supports intuitive swipe gestures on mobile devices (screen width ≤768px) to open and close side panels, providing a modern touch-based user experience.

### How to Use

**Swipe Right:**
- Swipe right on the chat area to open the left panel (Projects & Conversations)
- If the right panel is open, it will automatically close

**Swipe Left:**
- Swipe left on the chat area to open the right panel (Documents)
- If the left panel is open, it will automatically close

**Tap to Close:**
- Tap anywhere on the chat messages area to close any open panels
- Provides quick access back to the full chat view

**Hamburger Buttons:**
- Traditional hamburger menu buttons (☰) remain available
- Located at the top-right corner of the chat interface
- Work on both mobile and desktop devices

### Features

- **Minimum Swipe Distance**: 50 pixels to prevent accidental triggers
- **Horizontal Swipe Detection**: Distinguishes horizontal swipes from vertical scrolling
- **Smooth Animations**: CSS transitions provide fluid panel movements (0.3s ease)
- **Mobile-First**: Optimized for touch devices but maintains desktop compatibility
- **Auto-Close Behavior**: Opposite panel automatically closes when opening a new panel
- **Accessibility**: Maintains WCAG 2.1 compliance with 44×44px minimum touch targets

### Testing

Test the swipe functionality with:
- `test-swipe-gestures.html` - Interactive test page with visual feedback
- Works on mobile devices, tablets, and desktop (with mouse drag simulation)
- Includes test instructions and real-time panel state indicators

### Implementation Details

The swipe gesture detection system:
- Uses touch events (`touchstart`, `touchmove`, `touchend`) with passive listeners for performance
- Calculates swipe direction and distance in real-time
- Prevents interference with vertical scrolling
- Maintains event handler references for proper cleanup
- Works alongside existing hamburger menu functionality without conflicts

### Browser Compatibility

Swipe gestures work on:
- **Mobile**: iOS Safari, Android Chrome, Firefox Mobile, and all touch-enabled browsers
- **Tablets**: iPad, Android tablets with full touch support
- **Desktop**: Mouse drag can simulate swipes for testing purposes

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
