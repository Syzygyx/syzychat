# SyzyChat API Documentation

## Table of Contents

1. [SyzyChat Class](#syzychat-class)
2. [GoogleAuth Class](#googleauth-class)
3. [GoogleDocsAPI Class](#googledocsapi-class)
4. [ChatHandler Class](#chathandler-class)
5. [CommandParser Class](#commandparser-class)
6. [GoldenLayoutManager Class](#goldenlayoutmanager-class)

---

## SyzyChat Class

Main class that orchestrates all components of the chat system.

### Constructor

```javascript
new SyzyChat(config)
```

**Parameters:**
- `config` (Object): Configuration object
  - `credentials` (Object): Google OAuth2 credentials
  - `containerElement` (HTMLElement): Container for Golden Layout
  - `enableGoldenLayout` (Boolean): Enable Golden Layout (default: true)
  - `autoAuth` (Boolean): Automatically start authentication (default: false)

### Methods

#### `initialize()`

Initialize the chat system.

```javascript
await chat.initialize();
```

**Returns:** `Promise<void>`

---

#### `authenticate(code)`

Authenticate with Google OAuth2.

```javascript
// Get auth URL
const { authUrl } = await chat.authenticate();

// Exchange code for tokens
await chat.authenticate(authorizationCode);
```

**Parameters:**
- `code` (String, optional): Authorization code from OAuth2 callback

**Returns:** `Promise<Object>` - Auth URL or tokens

---

#### `setCredentials(tokens)`

Set OAuth2 credentials directly.

```javascript
chat.setCredentials({
  access_token: 'ya29...',
  refresh_token: '1//...',
  token_type: 'Bearer',
  expiry_date: 1234567890
});
```

**Parameters:**
- `tokens` (Object): OAuth2 tokens

---

#### `sendMessage(message)`

Send a message to the chat and execute commands.

```javascript
const response = await chat.sendMessage('Create a Google Doc titled "Notes"');
console.log(response.message);
```

**Parameters:**
- `message` (String): User message/command

**Returns:** `Promise<Object>` - Response object
  - `success` (Boolean): Whether command succeeded
  - `message` (String): Response message
  - `data` (Object, optional): Additional data
  - `error` (String, optional): Error message if failed

---

#### `onMessage(handler)`

Register a callback for message events.

```javascript
chat.onMessage((userMessage, response) => {
  console.log('User:', userMessage);
  console.log('Response:', response);
});
```

**Parameters:**
- `handler` (Function): Callback function(userMessage, response)

---

#### `getHistory()`

Get conversation history.

```javascript
const history = chat.getHistory();
```

**Returns:** `Array<Object>` - Array of message objects

---

#### `clearHistory()`

Clear conversation history.

```javascript
chat.clearHistory();
```

---

#### `isAuth()`

Check authentication status.

```javascript
if (chat.isAuth()) {
  // User is authenticated
}
```

**Returns:** `Boolean`

---

#### `signOut()`

Sign out and revoke tokens.

```javascript
await chat.signOut();
```

**Returns:** `Promise<void>`

---

#### `getAPI()`

Get GoogleDocsAPI instance for advanced usage.

```javascript
const api = chat.getAPI();
```

**Returns:** `GoogleDocsAPI`

---

#### `getLayoutManager()`

Get GoldenLayoutManager instance.

```javascript
const layout = chat.getLayoutManager();
```

**Returns:** `GoldenLayoutManager`

---

#### `getHelp()`

Get help text with available commands.

```javascript
const helpText = chat.getHelp();
console.log(helpText);
```

**Returns:** `String`

---

## GoogleAuth Class

Handles OAuth2 authentication with Google.

### Constructor

```javascript
new GoogleAuth(credentials)
```

**Parameters:**
- `credentials` (Object): OAuth2 credentials
  - `client_id` (String): Google client ID
  - `client_secret` (String): Google client secret
  - `redirect_uri` (String): OAuth2 redirect URI

### Methods

#### `getAuthUrl()`

Generate authorization URL for user consent.

```javascript
const authUrl = auth.getAuthUrl();
```

**Returns:** `String` - Authorization URL

---

#### `getTokens(code)`

Exchange authorization code for tokens.

```javascript
const tokens = await auth.getTokens(code);
```

**Parameters:**
- `code` (String): Authorization code

**Returns:** `Promise<Object>` - Token object

---

#### `setCredentials(tokens)`

Set credentials directly.

```javascript
auth.setCredentials(tokens);
```

**Parameters:**
- `tokens` (Object): Token object

---

#### `getClient()`

Get authenticated OAuth2 client.

```javascript
const client = auth.getClient();
```

**Returns:** `OAuth2Client`

---

#### `refreshToken()`

Refresh the access token.

```javascript
const newTokens = await auth.refreshToken();
```

**Returns:** `Promise<Object>` - New tokens

---

#### `revokeToken()`

Revoke current tokens.

```javascript
await auth.revokeToken();
```

**Returns:** `Promise<void>`

---

## GoogleDocsAPI Class

Provides methods to interact with Google Docs.

### Constructor

```javascript
new GoogleDocsAPI(auth)
```

**Parameters:**
- `auth` (GoogleAuth): Authenticated GoogleAuth instance

### Methods

#### `createDocument(title)`

Create a new Google Doc.

```javascript
const doc = await api.createDocument('My Document');
console.log(doc.documentId, doc.url);
```

**Parameters:**
- `title` (String): Document title

**Returns:** `Promise<Object>` - Document info
  - `documentId` (String): Document ID
  - `title` (String): Document title
  - `revisionId` (String): Revision ID
  - `url` (String): Document URL

---

#### `getDocument(documentId)`

Get document content.

```javascript
const doc = await api.getDocument('doc-id-123');
```

**Parameters:**
- `documentId` (String): Document ID

**Returns:** `Promise<Object>` - Document data

---

#### `updateDocument(documentId, content, index)`

Update document with new content.

```javascript
await api.updateDocument('doc-id-123', 'New content', 1);
```

**Parameters:**
- `documentId` (String): Document ID
- `content` (String): Content to add
- `index` (Number, optional): Insert position (default: 1)

**Returns:** `Promise<Object>` - Update response

---

#### `deleteDocument(documentId)`

Delete a document (move to trash).

```javascript
await api.deleteDocument('doc-id-123');
```

**Parameters:**
- `documentId` (String): Document ID

**Returns:** `Promise<void>`

---

#### `listDocuments(maxResults)`

List user's Google Docs.

```javascript
const docs = await api.listDocuments(20);
```

**Parameters:**
- `maxResults` (Number, optional): Max results (default: 10)

**Returns:** `Promise<Array<Object>>` - Array of documents

---

#### `searchDocuments(title)`

Search for documents by title.

```javascript
const docs = await api.searchDocuments('Meeting');
```

**Parameters:**
- `title` (String): Search query

**Returns:** `Promise<Array<Object>>` - Matching documents

---

#### `extractTextContent(document)`

Extract plain text from document.

```javascript
const text = api.extractTextContent(doc);
```

**Parameters:**
- `document` (Object): Document object from getDocument

**Returns:** `String` - Plain text content

---

#### `replaceAllText(documentId, newContent)`

Replace all text in a document.

```javascript
await api.replaceAllText('doc-id-123', 'All new content');
```

**Parameters:**
- `documentId` (String): Document ID
- `newContent` (String): New content

**Returns:** `Promise<Object>` - Update response

---

## ChatHandler Class

Manages chat interactions and command execution.

### Constructor

```javascript
new ChatHandler(googleDocsAPI)
```

**Parameters:**
- `googleDocsAPI` (GoogleDocsAPI): API instance

### Methods

#### `processMessage(message)`

Process user message and execute command.

```javascript
const response = await handler.processMessage('List all docs');
```

**Parameters:**
- `message` (String): User message

**Returns:** `Promise<Object>` - Response object

---

#### `getHistory()`

Get conversation history.

```javascript
const history = handler.getHistory();
```

**Returns:** `Array<Object>`

---

#### `clearHistory()`

Clear conversation history.

```javascript
handler.clearHistory();
```

---

## CommandParser Class

Parses natural language commands.

### Constructor

```javascript
new CommandParser()
```

### Methods

#### `parse(input)`

Parse user input.

```javascript
const command = parser.parse('Create a Google Doc titled "Test"');
// { action: 'create', params: { title: 'Test' } }
```

**Parameters:**
- `input` (String): User input

**Returns:** `Object` - Parsed command
  - `action` (String): Command action
  - `params` (Object): Command parameters

---

#### `isValid(parsedCommand)`

Check if command is valid.

```javascript
if (parser.isValid(command)) {
  // Execute command
}
```

**Parameters:**
- `parsedCommand` (Object): Result from parse()

**Returns:** `Boolean`

---

#### `getHelpText()`

Get help text for commands.

```javascript
const help = parser.getHelpText();
console.log(help);
```

**Returns:** `String` - Help text

---

## GoldenLayoutManager Class

Manages multi-panel layout with Golden Layout.

### Constructor

```javascript
new GoldenLayoutManager(containerElement)
```

**Parameters:**
- `containerElement` (HTMLElement): Container element

### Methods

#### `initializeLayout()`

Initialize layout with default configuration.

```javascript
const config = manager.initializeLayout();
```

**Returns:** `Object` - Layout configuration

---

#### `registerComponent(name, component)`

Register a component.

```javascript
manager.registerComponent('docViewer', DocViewerComponent);
```

**Parameters:**
- `name` (String): Component name
- `component` (Function): Component constructor

---

#### `openDocumentPanel(docInfo)`

Open document in new panel.

```javascript
const panel = manager.openDocumentPanel({
  documentId: 'doc-123',
  title: 'My Doc',
  url: 'https://...'
});
```

**Parameters:**
- `docInfo` (Object): Document information

**Returns:** `Object` - Panel reference

---

#### `generateDocViewerHTML(docInfo)`

Generate HTML for document viewer.

```javascript
const html = manager.generateDocViewerHTML(docInfo);
```

**Parameters:**
- `docInfo` (Object): Document information

**Returns:** `String` - HTML string

---

#### `generateDocumentListHTML(documents)`

Generate HTML for document list.

```javascript
const html = manager.generateDocumentListHTML(docs);
```

**Parameters:**
- `documents` (Array): Array of documents

**Returns:** `String` - HTML string

---

## Response Object Structure

All command responses follow this structure:

```javascript
{
  success: true,      // Boolean: whether command succeeded
  message: "...",     // String: response message for user
  data: {...},        // Object (optional): additional data
  error: "...",       // String (optional): error message if failed
  panel: {...}        // Object (optional): panel reference if document opened
}
```

## Error Handling

All methods throw errors that should be caught:

```javascript
try {
  const response = await chat.sendMessage('invalid command');
} catch (error) {
  console.error('Error:', error.message);
}
```
