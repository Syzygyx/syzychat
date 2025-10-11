# SyzyChat

A powerful JavaScript library for viewing PDF and Markdown files within Golden Layout windows.

## Features

- 📄 **PDF Viewing**: Full-featured PDF viewer with page navigation and zoom controls
- 📝 **Markdown Rendering**: Beautiful markdown rendering with GitHub Flavored Markdown support
- 🪟 **Golden Layout Integration**: Multiple file viewers in resizable, draggable, and stackable windows
- 📁 **File Upload**: Easy file upload and selection mechanism
- 🎨 **Customizable**: Clean, modern UI that can be styled to match your application

## Installation

### Using npm

```bash
npm install syzychat
```

### Manual Installation

1. Clone the repository:
```bash
git clone https://github.com/Syzygyx/syzychat.git
cd syzychat
```

2. Install dependencies:
```bash
npm install
```

3. Build the library:
```bash
npm run build
```

## Usage

### Basic Setup

```html
<!DOCTYPE html>
<html>
<head>
  <title>SyzyChat Example</title>
  <!-- Include Golden Layout CSS -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/golden-layout@2.6.0/dist/css/goldenlayout-base.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/golden-layout@2.6.0/dist/css/themes/goldenlayout-dark-theme.css">
</head>
<body>
  <div id="layout-container" style="width: 100%; height: 100vh;"></div>
  
  <!-- Include SyzyChat -->
  <script src="dist/syzychat.js"></script>
  <script>
    // Initialize SyzyChat
    const container = document.getElementById('layout-container');
    const syzyChat = new SyzyChat.default(container);
  </script>
</body>
</html>
```

### Opening a PDF File

```javascript
// Open a PDF from a URL
syzyChat.openPDFViewer('path/to/document.pdf', 'My Document');

// Open a PDF from file input
const fileInput = document.getElementById('file-input');
fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file && file.type === 'application/pdf') {
    syzyChat.openFileFromInput(file);
  }
});
```

### Opening a Markdown File

```javascript
// Open markdown from text content
const markdownContent = `
# Hello World

This is **markdown** content.
`;
syzyChat.openMarkdownViewer(markdownContent, 'README');

// Open markdown from file input
const fileInput = document.getElementById('file-input');
fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file && file.name.endsWith('.md')) {
    syzyChat.openFileFromInput(file);
  }
});
```

### Using the File Upload Helper

The library includes a convenient method to handle file uploads automatically:

```javascript
// This method automatically detects file type and opens the appropriate viewer
syzyChat.openFileFromInput(file);
```

## API Reference

### Class: SyzyChat

#### Constructor

```javascript
new SyzyChat(container)
```

- `container` (HTMLElement): The DOM element that will contain the Golden Layout

#### Methods

##### openPDFViewer(fileUrl, title)

Opens a PDF file in a new Golden Layout window.

- `fileUrl` (string): URL or blob URL of the PDF file
- `title` (string, optional): Title for the window. Default: 'PDF Viewer'

##### openMarkdownViewer(content, title)

Opens a Markdown viewer in a new Golden Layout window.

- `content` (string): Markdown content to render
- `title` (string, optional): Title for the window. Default: 'Markdown Viewer'

##### openFileFromInput(file)

Automatically detects the file type and opens the appropriate viewer.

- `file` (File): File object from an input element

Supported file types:
- `.pdf` - Opens in PDF viewer
- `.md`, `.markdown` - Opens in Markdown viewer

## PDF Viewer Features

- **Page Navigation**: Previous/Next buttons to navigate through pages
- **Zoom Control**: Adjust zoom level from 50% to 200%
- **Page Counter**: Shows current page and total pages
- **Responsive**: Automatically adapts to window size

## Markdown Viewer Features

- **GitHub Flavored Markdown**: Full GFM support including tables, strikethrough, and task lists
- **Syntax Highlighting**: Code blocks with syntax highlighting
- **Responsive Design**: Clean, readable layout optimized for documentation
- **Auto-linking**: Automatic URL detection and linking

## Example

See the included `example.html` file for a complete working example. To run the example:

```bash
npm run build
npm run serve
```

Then open your browser to `http://localhost:8080/example.html`

## Development

### Building

```bash
# Development build with watch
npm run dev

# Production build
npm run build
```

### Project Structure

```
syzychat/
├── src/
│   ├── index.js           # Main library entry point
│   ├── pdf-viewer.js      # PDF viewer component
│   ├── markdown-viewer.js # Markdown viewer component
│   └── styles.css         # Component styles
├── dist/                  # Built library files
├── example.html           # Example usage
├── webpack.config.js      # Webpack configuration
└── package.json          # Project dependencies
```

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Dependencies

- [Golden Layout](https://golden-layout.com/) - Window management
- [PDF.js](https://mozilla.github.io/pdf.js/) - PDF rendering
- [Marked](https://marked.js.org/) - Markdown parsing

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Author

Syzygyx
