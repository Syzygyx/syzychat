# SyzyChat

A powerful chat library with integrated Google Docs functionality, enabling seamless document creation, editing, and management directly within a chat interface.

## 🌟 Features

- **Google Docs Integration**: Create, read, update, and delete Google Docs through natural language commands
- **OAuth2 Authentication**: Secure authentication with Google using OAuth2
- **Natural Language Processing**: Intuitive command parsing for easy interaction
- **Golden Layout Support**: Multi-panel interface for viewing documents alongside chat
- **Real-time Document Interaction**: Display and edit Google Docs content in-chat
- **Command History**: Track conversation and command history
- **Extensible Architecture**: Modular design for easy customization

## 📦 Installation

```bash
npm install syzychat
```

Or clone the repository:

```bash
git clone https://github.com/Syzygyx/syzychat.git
cd syzychat
npm install
```

## 🚀 Quick Start

### Basic Usage

```javascript
import { SyzyChat } from 'syzychat';

// Initialize SyzyChat
const chat = new SyzyChat({
  credentials: {
    client_id: 'YOUR_GOOGLE_CLIENT_ID',
    client_secret: 'YOUR_CLIENT_SECRET',
    redirect_uri: 'http://localhost:3000/oauth2callback'
  }
});

await chat.initialize();

// Authenticate with Google
const { authUrl } = await chat.authenticate();
console.log('Visit this URL to authenticate:', authUrl);

// After getting the authorization code from OAuth2 callback:
await chat.authenticate(code);

// Send commands
const response = await chat.sendMessage('Create a Google Doc titled "Meeting Notes"');
console.log(response.message);
```

### CLI Demo

Run the interactive CLI demo:

```bash
npm start
# or
node examples/cli-demo.js
```

### Web Interface

Open `public/index.html` in a browser to see the web interface demo.

## 📖 Available Commands

### Document Creation
```
Create a Google Doc titled "Meeting Notes"
Create doc "Project Plan" with content "Initial planning document"
```

### Document Viewing
```
Show Google Doc "Meeting Notes"
View doc "Project Plan"
Get document "Status Report"
```

### Document Updates
```
Update Google Doc "Meeting Notes" with "Additional notes from today"
Update doc "Project Plan" with "New milestone added"
```

### Document Deletion
```
Delete Google Doc "Old Notes"
Delete doc "Archived Document"
```

### Listing Documents
```
List all Google Docs
Show all docs
List documents
```

### Searching Documents
```
Search Google Docs "Meeting"
Search docs with "Project"
Search for documents "Q4"
```

### Help
```
help
commands
what can you do
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in your project root:

```env
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/oauth2callback
```

### Configuration Options

```javascript
const chat = new SyzyChat({
  // Google OAuth2 credentials
  credentials: {
    client_id: 'YOUR_CLIENT_ID',
    client_secret: 'YOUR_CLIENT_SECRET',
    redirect_uri: 'YOUR_REDIRECT_URI'
  },
  
  // Container element for Golden Layout (browser only)
  containerElement: document.getElementById('chat-container'),
  
  // Enable Golden Layout multi-panel interface
  enableGoldenLayout: true,
  
  // Automatically initiate authentication
  autoAuth: false
});
```

## 🏗️ Architecture

### Core Components

- **SyzyChat**: Main class that orchestrates all components
- **GoogleAuth**: Handles OAuth2 authentication with Google
- **GoogleDocsAPI**: Provides methods for Google Docs operations
- **ChatHandler**: Processes messages and executes commands
- **CommandParser**: Parses natural language commands
- **GoldenLayoutManager**: Manages multi-panel layout (optional)

### Project Structure

```
syzychat/
├── src/
│   ├── auth/
│   │   └── googleAuth.js          # OAuth2 authentication
│   ├── api/
│   │   └── googleDocsAPI.js       # Google Docs API wrapper
│   ├── components/
│   │   ├── chatHandler.js         # Message processing
│   │   └── goldenLayoutManager.js # Layout management
│   ├── utils/
│   │   └── commandParser.js       # Command parsing
│   ├── config/
│   │   └── example.config.js      # Configuration example
│   ├── syzychat.js                # Main class
│   └── index.js                   # Entry point
├── examples/
│   ├── basic-usage.js             # Basic usage example
│   └── cli-demo.js                # Interactive CLI demo
├── public/
│   ├── index.html                 # Web demo
│   └── styles.css                 # Styling
└── package.json
```

## 🔐 Google OAuth2 Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google Docs API and Google Drive API
4. Create OAuth2 credentials:
   - Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
   - Choose "Web application"
   - Add authorized redirect URIs (e.g., `http://localhost:3000/oauth2callback`)
5. Copy your Client ID and Client Secret
6. Set them as environment variables or pass them in the configuration

## 🎨 Golden Layout Integration

SyzyChat supports Golden Layout for creating a multi-panel interface:

```javascript
const chat = new SyzyChat({
  containerElement: document.getElementById('chat-container'),
  enableGoldenLayout: true
});

// Documents will automatically open in new panels
const response = await chat.sendMessage('Show Google Doc "Project Plan"');
// The document viewer panel is available in response.panel
```

## 📚 API Reference

### SyzyChat Methods

#### `initialize()`
Initialize the chat system.

#### `authenticate(code?)`
Authenticate with Google. Returns auth URL if no code provided.

#### `setCredentials(tokens)`
Set OAuth2 tokens directly.

#### `sendMessage(message)`
Send a message to the chat and execute commands.

#### `getHistory()`
Get conversation history.

#### `clearHistory()`
Clear conversation history.

#### `isAuth()`
Check authentication status.

#### `signOut()`
Sign out and revoke tokens.

### GoogleDocsAPI Methods

#### `createDocument(title)`
Create a new Google Doc.

#### `getDocument(documentId)`
Retrieve document content.

#### `updateDocument(documentId, content, index?)`
Update document with new content.

#### `deleteDocument(documentId)`
Delete a document (move to trash).

#### `listDocuments(maxResults?)`
List user's documents.

#### `searchDocuments(title)`
Search for documents by title.

#### `extractTextContent(document)`
Extract plain text from document.

#### `replaceAllText(documentId, newContent)`
Replace all text in a document.

## 🧪 Examples

### Create and Update a Document

```javascript
// Create a document
let response = await chat.sendMessage('Create a Google Doc titled "My Notes"');
console.log(response.message);

// Update it with content
response = await chat.sendMessage('Update Google Doc "My Notes" with "First note: Remember to..."');
console.log(response.message);
```

### Search and View Documents

```javascript
// Search for documents
let response = await chat.sendMessage('Search Google Docs "Meeting"');
console.log(response.message);

// View a specific document
response = await chat.sendMessage('Show Google Doc "Meeting Notes"');
console.log(response.data.content); // Document content
```

### Using the API Directly

```javascript
const api = chat.getAPI();

// Create a document
const doc = await api.createDocument('Direct API Usage');
console.log('Created:', doc.documentId);

// Update it
await api.updateDocument(doc.documentId, 'Content added via API');

// Get content
const fullDoc = await api.getDocument(doc.documentId);
const text = api.extractTextContent(fullDoc);
console.log('Content:', text);
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

ISC License

## 🙏 Acknowledgments

- Google Docs API
- Golden Layout
- React and React DOM

## 📚 Documentation

- **[Setup Guide](docs/SETUP.md)** - Detailed setup instructions and Google OAuth2 configuration
- **[API Reference](docs/API.md)** - Complete API documentation for all classes and methods
- **[Usage Guide](docs/USAGE.md)** - Practical examples and best practices

## 📞 Support

For issues, questions, or contributions, please visit the [GitHub repository](https://github.com/Syzygyx/syzychat).

## Screenshots

### Web Interface Demo

![SyzyChat Demo](https://github.com/user-attachments/assets/2e3d7c2f-2e5c-4e87-9b96-03b41d7a279e)

*Initial chat interface with welcome message and available commands*

![Command Parsing](https://github.com/user-attachments/assets/789d2d01-79a2-411f-9e67-2a95d515f150)

*Command parsing in action - showing how the library interprets natural language commands*
