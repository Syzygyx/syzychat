# Getting Started with SyzyChat

Welcome to SyzyChat! This guide will help you get started with the library.

## Quick Start

### 1. Installation

You have two options for using SyzyChat:

#### Option A: Using NPM (Recommended)

```bash
# Install dependencies
npm install marked mermaid

# Or use the provided package.json
npm install
```

#### Option B: Using CDN

Include the dependencies directly from a CDN in your HTML:

```html
<script src="https://cdn.jsdelivr.net/npm/marked@16.4.0/lib/marked.umd.js"></script>
<script src="https://cdn.jsdelivr.net/npm/mermaid@11.12.0/dist/mermaid.min.js"></script>
```

### 2. Include SyzyChat Files

```html
<!-- CSS -->
<link rel="stylesheet" href="syzychat.css">

<!-- JavaScript -->
<script src="syzychat.js"></script>
```

### 3. Basic Usage

```javascript
// Create a chat instance
const chat = new SyzyChat({
    container: document.getElementById('chat-container'),
    enableMarkdown: true,
    enableMermaid: true,
    theme: 'light'
});

// Create a conversation
chat.createConversation('general', {
    title: 'General Chat',
    participants: ['User1', 'User2']
});

// Add messages
chat.addMessage('general', {
    sender: 'User1',
    content: 'Hello, world!',
    type: 'text'
});

// Render the conversation
chat.renderConversation('general', document.getElementById('chat-container'));
```

## Running the Example

The repository includes a complete example that demonstrates all features:

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start a local web server:
   ```bash
   python -m http.server 8000
   # or
   python3 -m http.server 8000
   # or use any other web server
   ```

3. Open your browser to: http://localhost:8000/example.html

## Features

### Message Types

#### Plain Text
```javascript
chat.addMessage('conv1', {
    sender: 'Alice',
    content: 'This is a plain text message',
    type: 'text'
});
```

#### HTML
```javascript
chat.addMessage('conv1', {
    sender: 'Bob',
    content: '<strong>Bold</strong> text',
    type: 'html'
});
```

#### Markdown
```javascript
chat.addMessage('conv1', {
    sender: 'Charlie',
    content: '# Heading\n\n**Bold** and *italic*',
    type: 'markdown'
});
```

#### Mermaid Diagrams
```javascript
chat.addMessage('conv1', {
    sender: 'Dave',
    content: 'graph TD\n    A[Start] --> B[End]',
    type: 'mermaid'
});
```

### Multi-Panel Layout

Create a grid layout to display multiple conversations:

```html
<div class="multi-panel-container">
    <div class="panel">
        <div class="panel-header">Chat 1</div>
        <div class="panel-content" id="panel-1"></div>
    </div>
    <div class="panel">
        <div class="panel-header">Chat 2</div>
        <div class="panel-content" id="panel-2"></div>
    </div>
</div>

<style>
.multi-panel-container {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
    gap: 10px;
}
</style>
```

## Customization

### Themes

SyzyChat supports light and dark themes:

```javascript
const chat = new SyzyChat({
    theme: 'dark'
});

// Or toggle at runtime
document.getElementById('chat-container').classList.toggle('dark-theme');
```

### Custom Styling

You can override the default styles by adding your own CSS:

```css
.syzychat-message-content {
    background-color: #your-color;
    border-radius: 12px;
}
```

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Need Help?

- Check the [README.md](README.md) for API documentation
- Review the [example.html](example.html) for a complete working example
- Open an issue on GitHub for bugs or feature requests

## License

MIT License - see the main README for details.
