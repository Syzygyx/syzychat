# Syzychat

A powerful multi-conversation chat application with Retrieval-Augmented Generation (RAG) capabilities that enables contextual awareness and information sharing across different conversations within a project.

## Features

### 🗨️ Multiple Conversation Management
- Create and manage multiple conversations within a single project
- Organize related chats together for better collaboration
- Switch between conversations seamlessly
- Each conversation maintains its own message history

### 🔍 Retrieval-Augmented Generation (RAG)
- Automatic indexing of all messages using semantic embeddings
- Cross-conversation context retrieval
- Real-time suggestions of relevant content from other conversations
- Powered by `Xenova/all-MiniLM-L6-v2` transformer model for efficient embeddings

### 🔎 Advanced Search
- Search across all conversations in a project
- Semantic search using vector similarity
- Relevance scoring for search results
- Context-aware suggestions

### 🎨 Golden Layout Integration
- Multi-panel interface for viewing multiple conversations simultaneously
- Drag-and-drop panel management
- Flexible layout customization
- Responsive design

## Architecture

```
syzychat/
├── src/
│   ├── modules/
│   │   ├── conversationManager.js  # Manages projects and conversations
│   │   └── ragEngine.js            # RAG implementation with embeddings
│   ├── server/
│   │   ├── app.js                  # Express API server
│   │   └── index.js                # Server entry point
│   └── public/
│       ├── css/                    # Stylesheets
│       ├── js/
│       │   └── app.js              # Frontend application
│       └── index.html              # Main UI
└── tests/                          # Jest test suites
```

## Installation

### Prerequisites
- Node.js 18.x or higher
- npm or yarn

### Setup

1. Clone the repository:
```bash
git clone https://github.com/Syzygyx/syzychat.git
cd syzychat
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Usage

### Creating a Project

1. Click the "New Project" button in the header
2. Enter a project name
3. The project will be created and selected automatically

### Managing Conversations

1. Select a project from the dropdown
2. Click "New Conversation" to create a chat
3. Enter a conversation name
4. The conversation will open in a new panel

### Sending Messages

1. Type your message in the input field at the bottom of a conversation panel
2. Press Enter or click "Send"
3. The message will be indexed automatically for RAG

### Using RAG Context Suggestions

- After sending a message, check the "💡 Related Context" section
- RAG automatically finds relevant messages from other conversations
- Suggestions show similarity scores and source conversation names

### Searching Across Conversations

1. Click the "Search All" button
2. Enter your search query
3. View results ranked by relevance with similarity scores
4. Results show which conversation each message came from

### Managing Panels

- Drag panel tabs to rearrange
- Click the × button to close a conversation panel
- Multiple conversations can be open simultaneously

## API Endpoints

### Projects

```
POST   /api/projects              - Create a new project
GET    /api/projects              - List all projects
GET    /api/projects/:id          - Get a specific project
```

### Conversations

```
POST   /api/projects/:id/conversations          - Create a conversation
GET    /api/projects/:id/conversations          - List conversations
GET    /api/conversations/:id                   - Get a conversation
DELETE /api/conversations/:id                   - Delete a conversation
```

### Messages

```
POST   /api/conversations/:id/messages          - Add a message
GET    /api/conversations/:id/messages          - Get messages
```

### RAG & Search

```
POST   /api/projects/:id/search                 - Search across all conversations
POST   /api/conversations/:id/suggestions       - Get context suggestions
POST   /api/projects/:id/reindex                - Reindex all messages
GET    /api/rag/stats                           - Get RAG statistics
```

## Testing

Run the test suite:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

View test coverage:
```bash
npm test
# Coverage report will be in coverage/
```

## Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000                           # Server port (default: 3000)
```

### RAG Configuration

The RAG engine uses the following defaults:
- Model: `Xenova/all-MiniLM-L6-v2`
- Top K results: 5 (for search), 3 (for suggestions)
- Similarity metric: Cosine similarity

These can be adjusted in `src/modules/ragEngine.js`

## How RAG Works

1. **Message Indexing**: When a message is sent, it's automatically converted to a semantic embedding vector using a transformer model

2. **Vector Storage**: Embeddings are stored in memory with metadata (conversation ID, name, timestamp, etc.)

3. **Similarity Search**: When searching or getting suggestions, the query is embedded and compared to all stored vectors using cosine similarity

4. **Context Retrieval**: The most relevant messages are returned, ranked by similarity score

5. **Cross-Conversation Awareness**: Messages from other conversations are suggested based on semantic similarity, enabling context sharing

## Performance Considerations

- **In-Memory Storage**: Current implementation stores all data in memory. For production use, consider adding a persistent database
- **Embedding Model**: Uses a lightweight model (MiniLM-L6) for fast inference. Can be upgraded to larger models for better accuracy
- **Scalability**: For large datasets (1000+ messages), consider implementing vector database solutions like Pinecone or Milvus

## Development

### Project Structure

- `src/modules/`: Core business logic
- `src/server/`: Express API server
- `src/public/`: Frontend assets (HTML, CSS, JS)
- `tests/`: Test files

### Running in Development Mode

```bash
npm run dev
```

This uses nodemon to automatically restart the server on file changes.

### Building for Production

For production deployment:
1. Set environment variables
2. Use a process manager like PM2
3. Consider adding a reverse proxy (nginx)
4. Implement data persistence

## Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes with tests
4. Submit a pull request

## License

ISC License

## Acknowledgments

- [Xenova Transformers](https://github.com/xenova/transformers.js) for JavaScript transformer models
- [Golden Layout](https://golden-layout.com/) for the multi-panel UI
- [Express](https://expressjs.com/) for the web framework
