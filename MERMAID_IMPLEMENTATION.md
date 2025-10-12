# Mermaid Diagram Support Implementation

## Summary

This implementation adds comprehensive Mermaid diagram rendering support to SyzyChat, enabling users to create and display various types of diagrams directly in chat messages.

## Changes Made

### 1. Core Library Updates (`syzychat.js`)

#### Enhanced `renderMarkdown()` Method
- **Automatic Mermaid Detection**: The method now automatically detects ```mermaid code blocks within Markdown content
- **Seamless Integration**: Mermaid diagrams are extracted, processed, and rendered alongside regular Markdown content
- **New Helper Method**: Added `_processMermaidInMarkdown()` to handle extraction and preprocessing of Mermaid diagrams

#### Modernized `renderMermaid()` Method
- **Updated API**: Migrated from deprecated `mermaid.init()` to modern `mermaid.run()` API
- **Better Error Handling**: Comprehensive error handling with user-friendly error messages
- **Async Rendering**: Uses setTimeout to ensure proper DOM rendering before Mermaid processing
- **Unique IDs**: Generates unique IDs for each diagram to prevent conflicts

### 2. Widget Updates (`syzychat-widget.js`)

#### Updated `addMessage()` Function
- **Modern Mermaid API**: Replaced deprecated `mermaid.init()` with `mermaid.run()`
- **Multiple Diagram Support**: Properly handles multiple diagrams in a single message
- **Error Display**: Shows user-friendly error messages when diagram rendering fails
- **Regex Improvements**: Enhanced regex pattern for detecting and extracting Mermaid code blocks

### 3. Documentation Updates (`README.md`)

#### Expanded Mermaid Section
- **Comprehensive API Documentation**: Detailed documentation of `renderMermaid()` with examples
- **Feature List**: Documents all supported features (dark mode, error handling, responsive design)
- **Diagram Types**: Lists all supported Mermaid diagram types
- **Usage Examples**: Shows both direct rendering and Markdown integration

#### Enhanced Example 4
- **Multiple Diagrams**: Example showing multiple diagram types in one message
- **Markdown Integration**: Demonstrates automatic detection in Markdown
- **Best Practices**: Shows recommended usage patterns

### 4. Test Pages

#### `test-mermaid.html`
- **Comprehensive Test Suite**: Tests 5 different scenarios:
  1. Flowchart diagrams
  2. Sequence diagrams
  3. Class diagrams
  4. Gantt charts
  5. Multiple diagrams in Markdown
- **Automated Testing**: JavaScript test runner with status reporting
- **Visual Feedback**: Color-coded success/error indicators
- **Dark Theme**: Styled to match SyzyChat's dark mode theme

#### `test-widget-mermaid.html`
- **Widget-Specific Testing**: Tests Mermaid rendering in the popup widget
- **Interactive Buttons**: Quick test buttons for common diagram types
- **Code Examples**: Copy-paste examples for manual testing
- **Helper Functions**: JavaScript utilities to programmatically test the widget

## Features Implemented

### ✅ File Extension Restriction
**NEW:** Mermaid rendering is now restricted to `.mmd` files only. This prevents inappropriate or excessive Mermaid rendering in other file types.
- Only files with `.mmd` extension will have Mermaid diagrams rendered
- Other file types (`.md`, `.txt`, etc.) will display a warning message instead
- Both `renderMarkdown()` and `renderMermaid()` now accept an optional `sourceFile` parameter

### ✅ Automatic Mermaid Detection in Markdown
Mermaid code blocks (```mermaid) are automatically detected in `.mmd` files when using `renderMarkdown()`.

### ✅ Modern Mermaid API
Updated to use `mermaid.run()` instead of deprecated `mermaid.init()` for better performance and reliability.

### ✅ Multiple Diagram Support
Handles multiple Mermaid diagrams in a single message correctly (in `.mmd` files).

### ✅ Comprehensive Error Handling
- Catches and displays user-friendly error messages
- Logs detailed error information to console for debugging
- Shows original diagram code along with error messages
- Shows warning when attempting to render Mermaid in non-.mmd files

### ✅ Dark Mode Support
- Properly styled for dark theme with custom colors
- Mermaid diagrams use dark theme with SyzyChat's color scheme
- Responsive design that works on mobile and desktop

### ✅ All Diagram Types Supported
- Flowcharts (`graph`, `flowchart`)
- Sequence diagrams (`sequenceDiagram`)
- Class diagrams (`classDiagram`)
- State diagrams (`stateDiagram`, `stateDiagram-v2`)
- Entity Relationship diagrams (`erDiagram`)
- Gantt charts (`gantt`)
- Pie charts (`pie`)
- Git graphs (`gitGraph`)
- And more...

## Testing Results

### Test Suite Results (test-mermaid.html)
✅ Test 1: Flowchart - PASSED (1 diagram rendered)
✅ Test 2: Sequence Diagram - PASSED (1 diagram rendered)
✅ Test 3: Class Diagram - PASSED (1 diagram rendered)
✅ Test 4: Gantt Chart - PASSED (1 diagram rendered)
✅ Test 5: Multiple Diagrams - PASSED (2 diagrams rendered)

### Manual Testing (chat.html)
✅ Mermaid diagrams render correctly in chat messages
✅ Dark mode styling works properly
✅ Diagrams are responsive and maintain aspect ratio
✅ Error messages display correctly for invalid syntax

## Usage Examples

### In Chat Messages (with .mmd files)
```javascript
const chat = new SyzyChat({ 
    enableMarkdown: true, 
    enableMermaid: true 
});

// Send a message with embedded Mermaid diagram from a .mmd file
const message = `
Here's the system architecture:

\`\`\`mermaid
graph LR
    User --> App
    App --> Database
    Database --> App
    App --> User
\`\`\`

This shows the data flow.
`;

// IMPORTANT: Must specify sourceFile with .mmd extension
const rendered = chat.renderMarkdown(message, 'architecture.mmd');
// Diagram will be automatically detected and rendered!
```

### Direct Diagram Rendering (with .mmd files)
```javascript
// Must specify sourceFile with .mmd extension
const diagram = chat.renderMermaid(`
sequenceDiagram
    User->>App: Request
    App->>Server: API Call
    Server-->>App: Response
    App-->>User: Display
`, 'diagram.mmd');
```

### Non-.mmd Files (will show warning)
```javascript
// This will display a warning instead of rendering
const rendered = chat.renderMarkdown(message, 'document.md');
// Shows: "⚠️ Mermaid rendering is only supported for .mmd files..."

// This will also show a warning
const rendered = chat.renderMarkdown(message); // No sourceFile
// Shows: "⚠️ Mermaid rendering is only supported for .mmd files..."
```

### In Widget Messages
The widget automatically processes Mermaid diagrams when they appear in assistant responses or user messages:

```javascript
// Assistant sends a message with diagram
addMessage('assistant', `
Here's a flowchart:

\`\`\`mermaid
graph TD
    Start --> Process
    Process --> End
\`\`\`
`);
// Diagram will be rendered automatically
```

## Browser Compatibility

Works in all modern browsers that support ES6+:
- Chrome 60+
- Firefox 60+
- Safari 12+
- Edge 79+

## Dependencies

- **Mermaid.js** (v10.6.1+): Already included in `libs/mermaid.min.js`
- **Marked.js**: Used for Markdown parsing (optional)

## Configuration

Mermaid initialization in HTML files:
```javascript
mermaid.initialize({ 
    startOnLoad: false,  // Important: set to false for manual rendering
    theme: 'dark',
    themeVariables: {
        primaryColor: '#4a9eff',
        primaryTextColor: '#e0e0e0',
        primaryBorderColor: '#404040',
        lineColor: '#555',
        secondaryColor: '#2d2d2d',
        tertiaryColor: '#1a1a1a'
    }
});
```

Enable in SyzyChat:
```javascript
const chat = new SyzyChat({
    enableMarkdown: true,  // Required for automatic detection
    enableMermaid: true    // Enables Mermaid rendering
});
```

## Known Limitations

1. **File Extension Requirement**: Mermaid diagrams will only render for `.mmd` files. Other file types will display a warning message.
2. **CDN Dependencies**: widget.html loads Mermaid from CDN, which may be blocked in some environments
3. **Render Timing**: Small delay (100ms) required for DOM to be ready before rendering
4. **Large Diagrams**: Very complex diagrams may take longer to render

## Future Enhancements

Potential improvements for future versions:
- [ ] Mermaid diagram editor UI
- [ ] Export diagrams as PNG/SVG
- [ ] Diagram themes selector
- [ ] Real-time diagram preview
- [ ] Cached rendering for repeated diagrams
- [ ] Zoom and pan for large diagrams

## Migration Guide

If you're upgrading from an older version:

### Old Code (Deprecated)
```javascript
// Don't use this
if (typeof mermaid !== 'undefined') {
    mermaid.init(undefined, document.querySelectorAll('.mermaid'));
}
```

### New Code (Recommended)
```javascript
// Use this instead
if (typeof mermaid !== 'undefined') {
    const elements = document.querySelectorAll('.mermaid');
    mermaid.run({ nodes: elements });
}
```

## Support

For issues or questions:
- GitHub Issues: https://github.com/Syzygyx/syzychat/issues
- Documentation: See README.md

## License

Same as SyzyChat - ISC License
