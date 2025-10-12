# SyzyChat Widget

A lightweight, embeddable chat widget that can be added to any website. Features AI-powered responses, Mermaid diagram support, and a beautiful popup interface.

## Features

- 🤖 **AI-Powered**: Uses OpenRouter API for intelligent responses
- 📊 **Visual Diagrams**: Supports Mermaid diagrams for flowcharts, sequence diagrams, and more
- 🎨 **Customizable**: Dark/light themes, multiple positions, custom styling
- 📱 **Responsive**: Works perfectly on desktop and mobile
- 🔧 **Easy Integration**: Just one script tag to get started
- 💬 **Rich Interface**: Smooth animations, typing indicators, message history
- 🛡️ **Secure**: API keys handled server-side, no client-side exposure

## Quick Start

### Basic Integration

Add this single line to your HTML:

```html
<script src="https://syzygyx.github.io/syzychat/syzychat-widget.js"></script>
```

That's it! The widget will appear in the bottom-right corner of your page.

### Advanced Configuration

Customize the widget using data attributes:

```html
<script 
    src="https://syzygyx.github.io/syzychat/syzychat-widget.js"
    data-theme="dark"
    data-position="bottom-left"
    data-title="Support Chat"
    data-placeholder="How can we help you?"
    data-welcome-message="Welcome! We're here to help."
    data-backend-url="https://your-backend-url.com">
</script>
```

## Configuration Options

| Attribute | Description | Default | Options |
|-----------|-------------|---------|---------|
| `data-theme` | Color theme | `dark` | `dark`, `light` |
| `data-position` | Widget position | `bottom-right` | `bottom-right`, `bottom-left`, `top-right`, `top-left` |
| `data-title` | Chat window title | `SyzyChat` | Any string |
| `data-placeholder` | Input placeholder text | `Type your message here...` | Any string |
| `data-welcome-message` | Initial message shown | `Hello! How can I help you today?` | Any string |
| `data-backend-url` | Backend API URL | SyzyChat default | Your backend URL |
| `data-show-welcome-message` | Show welcome message | `true` | `true`, `false` |

## JavaScript API

### Initialization

```javascript
// Initialize with custom options
SyzyChatWidget.init({
    theme: 'light',
    position: 'bottom-left',
    title: 'Customer Support',
    placeholder: 'How can we help?',
    welcomeMessage: 'Hi! How can we assist you today?',
    backendUrl: 'https://your-backend-url.com',
    showWelcomeMessage: true
});
```

### Widget Control

```javascript
// Open the chat widget
SyzyChatWidget.open();

// Close the chat widget
SyzyChatWidget.close();

// Send a message programmatically
SyzyChatWidget.sendMessage('Hello from JavaScript!');

// Add a custom message
SyzyChatWidget.addMessage('user', 'This is a user message');
SyzyChatWidget.addMessage('assistant', 'This is an assistant message');
```

### Data Access

```javascript
// Get conversation history
const history = SyzyChatWidget.getHistory();
console.log(history);
// Output: [{ type: 'user', content: 'Hello', timestamp: Date }, ...]

// Clear conversation history
SyzyChatWidget.clearHistory();
```

## Backend Integration

The widget expects a backend API that accepts POST requests at `/api/chat` with the following format:

### Request
```json
{
    "message": "User's message here"
}
```

### Response
```json
{
    "reply": "AI response here",
    "model": "openai/gpt-3.5-turbo",
    "usage": {
        "prompt_tokens": 10,
        "completion_tokens": 20,
        "total_tokens": 30
    }
}
```

### Error Response
```json
{
    "error": "Error message here"
}
```

## Mermaid Diagram Support

**Important:** When using the SyzyChat library directly with file content, Mermaid rendering is now restricted to `.mmd` files only. To render Mermaid diagrams from file content, you must pass the `sourceFile` parameter with a `.mmd` extension.

**Note:** The widget implementation continues to render Mermaid diagrams from chat messages without file restrictions, as widgets work with message content rather than file inputs.

### File Extension Requirement (Library Usage)
For security and performance reasons when processing file content, Mermaid diagrams will only render when the source is explicitly a `.mmd` file:

```javascript
// Will render Mermaid diagrams (file-based usage)
chat.renderMarkdown(content, 'diagram.mmd');

// Will show warning message (file-based usage)
chat.renderMarkdown(content, 'document.md');
chat.renderMarkdown(content); // No source file
```

### Widget Usage (No File Restriction)
The widget automatically processes Mermaid diagrams in chat messages without file extension requirements:

```javascript
// Widget messages render Mermaid automatically
addMessage('assistant', `
\`\`\`mermaid
graph TD
    A --> B
\`\`\`
`);
```

### Example with .mmd File
```javascript
const content = `
Here's a flowchart showing the process:

\`\`\`mermaid
flowchart LR
    A[Start] --> B[Process]
    B --> C[End]
\`\`\`
`;

// Specify .mmd file to enable rendering
chat.renderMarkdown(content, 'flowchart.mmd');
```

This will be automatically rendered as a visual flowchart in the chat.

## Styling Customization

The widget uses CSS custom properties that can be overridden:

```css
#syzychat-widget {
    --primary-color: #4a9eff;
    --background-color: #2d2d2d;
    --text-color: #e0e0e0;
    --border-color: #444;
    --border-radius: 12px;
    --shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
}
```

## Mobile Responsiveness

The widget automatically adapts to mobile screens with special optimizations for iOS Safari:

### Features
- On screens smaller than 480px, the chat panel takes full width
- Touch-friendly interface with appropriate sizing
- Optimized for mobile keyboards

### iOS Safari Compatibility
The widget includes specific fixes for iOS Safari where the bottom navigation bar can occlude input fields:

- **Safe Area Insets**: Uses CSS `env(safe-area-inset-*)` to respect device safe areas and notches
- **Visual Viewport API**: Dynamically adjusts panel height when the keyboard appears/disappears
- **Smart Focus Handling**: Automatically scrolls the input field into view when focused on iOS
- **Viewport-Fit Meta Tag**: Ensure your page includes `viewport-fit=cover` in the viewport meta tag:
  ```html
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  ```

### Testing on Mobile
A test page is available at `test-mobile-widget.html` to verify mobile functionality, especially on iOS Safari.

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Security Considerations

- API keys are handled server-side, never exposed to the client
- All communication with the backend is over HTTPS
- No sensitive data is stored in the widget
- CORS is properly configured for secure cross-origin requests

## Examples

### E-commerce Support Chat
```html
<script 
    src="https://syzygyx.github.io/syzychat/syzychat-widget.js"
    data-theme="light"
    data-title="Customer Support"
    data-placeholder="Need help with your order?"
    data-welcome-message="👋 Hi! I'm here to help with any questions about your order or our products."
    data-backend-url="https://your-support-api.com">
</script>
```

### Technical Documentation Chat
```html
<script 
    src="https://syzygyx.github.io/syzychat/syzychat-widget.js"
    data-theme="dark"
    data-position="bottom-left"
    data-title="API Help"
    data-placeholder="Ask about our API..."
    data-welcome-message="🔧 Need help with our API? I can explain endpoints, show examples, and create diagrams!"
    data-backend-url="https://your-api-docs-backend.com">
</script>
```

## Troubleshooting

### Widget Not Appearing
1. Check that the script is loaded without errors
2. Verify the script URL is accessible
3. Check browser console for JavaScript errors

### API Errors
1. Verify the backend URL is correct
2. Check that the backend is responding to `/api/chat` endpoint
3. Ensure CORS is properly configured

### Mermaid Diagrams Not Rendering
1. Include Mermaid.js in your page: `<script src="https://cdn.jsdelivr.net/npm/mermaid@10.6.1/dist/mermaid.min.js"></script>`
2. Initialize Mermaid: `mermaid.initialize({ startOnLoad: true });`
3. **Ensure content source is a .mmd file**: Pass the `sourceFile` parameter with a `.mmd` extension when rendering

### Mobile Input Field Issues (iOS Safari)
If the input field is hidden by the browser navigation bar:
1. Ensure your page includes the viewport meta tag with `viewport-fit=cover`:
   ```html
   <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
   ```
2. Clear browser cache and reload the page
3. Test with the provided `test-mobile-widget.html` page
4. Check browser console for any JavaScript errors
5. Verify you're using the latest version of the widget script

## License

MIT License - feel free to use in your projects!

## Support

For issues or questions:
- GitHub Issues: [SyzyChat Repository](https://github.com/Syzygyx/syzychat)
- Live Demo: [Widget Example](https://syzygyx.github.io/syzychat/widget-example.html)