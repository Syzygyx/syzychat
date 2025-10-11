# Syzychat Quick Start Guide

## Installation

```bash
git clone https://github.com/Syzygyx/syzychat.git
cd syzychat
npm install
npm start
```

Visit http://localhost:3000

## Basic Workflow

### 1. Create a Project

1. Click **"New Project"** button in the header
2. Enter a project name (e.g., "My AI Project")
3. Project is created and automatically selected

### 2. Create Conversations

1. Make sure a project is selected
2. Click **"New Conversation"**
3. Enter a conversation name (e.g., "Backend Development")
4. Conversation opens in a new tab

### 3. Chat in Conversations

1. Type your message in the input box at the bottom
2. Press **Enter** or click **"Send"**
3. Message appears in the chat
4. Assistant responds automatically (demo response)

### 4. See RAG Suggestions

After sending a message:
- Check the **"💡 Related Context"** panel
- RAG automatically shows relevant messages from OTHER conversations
- Each suggestion shows:
  - Source conversation name
  - Similarity score (e.g., "90.5% match")
  - Message preview

### 5. Create Multiple Conversations

1. Click **"New Conversation"** again
2. Create different topics (e.g., "Frontend Development")
3. Switch between conversations using tabs
4. Each conversation is independent but RAG connects them!

### 6. Search Across All Conversations

1. Click **"Search All"** button
2. Enter your search query (e.g., "authentication JWT")
3. Click **"Search"** or press Enter
4. See results from ALL conversations, ranked by relevance
5. Each result shows:
   - Conversation name
   - Similarity score
   - Message content
   - Timestamp

## RAG in Action - Example

### Scenario: Multiple Related Conversations

**Conversation 1: "Backend Development"**
```
User: How do I implement authentication in Node.js using JWT tokens?
Assistant: [responds with JWT implementation details]
```

**Conversation 2: "Frontend Development"**
```
User: What's the best way to handle user authentication on the frontend?

💡 Related Context automatically shows:
- From: Backend Development • Similarity: 90.5%
  "How do I implement authentication in Node.js using JWT tokens?"
```

RAG **automatically found** the related backend discussion even though you're in a different conversation!

## Tips & Tricks

### Effective Conversation Organization

1. **Separate by Topic**: Create different conversations for different areas
   - "Backend API Development"
   - "Frontend Components"
   - "Database Design"
   - "Deployment & DevOps"

2. **Use RAG Suggestions**: When you see high similarity scores (>80%), that content is very relevant

3. **Search Often**: Use the search feature to find discussions across all your conversations

### Understanding Similarity Scores

- **90-100%**: Extremely relevant, almost identical topics
- **70-89%**: Highly relevant, related topics
- **50-69%**: Somewhat relevant, shared concepts
- **<50%**: Loosely related

### Best Practices

1. **Be Descriptive**: Use clear conversation names
2. **Stay Organized**: Keep related topics in the same project
3. **Review Suggestions**: RAG suggestions can help you avoid repeating work
4. **Use Search**: Before asking a question, search if it's been discussed

## Keyboard Shortcuts

- **Enter**: Send message (in conversation)
- **Shift + Enter**: New line in message (in conversation)
- **Enter**: Execute search (in search panel)

## API Usage (Advanced)

### Create Project Programmatically

```bash
curl -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -d '{"name":"My Project"}'
```

### Create Conversation

```bash
curl -X POST http://localhost:3000/api/projects/PROJECT_ID/conversations \
  -H "Content-Type: application/json" \
  -d '{"name":"My Chat"}'
```

### Add Message

```bash
curl -X POST http://localhost:3000/api/conversations/CONVERSATION_ID/messages \
  -H "Content-Type: application/json" \
  -d '{"role":"user","content":"Hello world"}'
```

### Search

```bash
curl -X POST http://localhost:3000/api/projects/PROJECT_ID/search \
  -H "Content-Type: application/json" \
  -d '{"query":"authentication","topK":5}'
```

## Troubleshooting

### RAG Not Showing Suggestions

- Make sure you have messages in other conversations
- Try sending more descriptive messages
- Wait a moment for indexing to complete

### Search Returns No Results

- Check that messages exist in conversations
- Try broader search terms
- Make sure the project has been reindexed (happens automatically)

### Server Won't Start

- Check port 3000 is not in use: `lsof -i :3000`
- Delete `node_modules` and run `npm install` again
- Check Node.js version (requires 18.x or higher)

## What's Next?

- See **README.md** for detailed documentation
- See **IMPLEMENTATION.md** for technical details
- Run tests: `npm test`
- Development mode: `npm run dev`

## Example Use Cases

### Software Development Team
- Conversation per feature/component
- RAG connects related technical discussions
- Search to avoid duplicate solutions

### Research Project
- Conversation per research paper/topic
- RAG finds connections between papers
- Search across all research notes

### Learning & Education
- Conversation per subject/chapter
- RAG connects related concepts
- Search for specific topics across subjects

### Customer Support
- Conversation per customer/ticket
- RAG finds similar previous issues
- Search for solution patterns

---

**Need Help?** Check the README.md or open an issue on GitHub.
