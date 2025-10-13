# HTML Page Viewer Feature

## Overview

The HTML Page Viewer feature allows users to load and display HTML pages within the SyzyChat application's right panel. This provides a seamless way to view HTML content without leaving the application.

## Features

1. **Easy Access**: Click the 🌐 button in the right panel header to open HTML pages
2. **Security**: Only configured HTML pages can be loaded (whitelist-based)
3. **Sandboxed Rendering**: Pages are displayed in a sandboxed iframe for security
4. **Error Handling**: Proper error messages for invalid or inaccessible pages
5. **Responsive Design**: Works across desktop and mobile devices

## Usage

### Opening an HTML Page

1. Click the **🌐** button in the right panel header (next to the "+" button)
2. A dialog will appear showing available HTML pages
3. Either:
   - Enter the number corresponding to a listed page
   - Enter the URL or filename of an allowed page
4. Click OK to load the page

### Closing the HTML Viewer

Click the **✕** button in the HTML viewer header to close the viewer and return to the documents list.

## Configuration

### Allowed Pages

The HTML page viewer is configured with a whitelist of allowed pages. By default, the following pages are allowed:

- `test-page.html` - Test/demo page
- `example.html` - Example/demo page
- `index.html` - Main index page
- `widget.html` - Widget demo page
- `demo-pyodide-integration.html` - Pyodide integration demo

### Allowed Domains

For security, only pages from the following domains can be loaded:

- `syzygyx.github.io`
- `localhost`
- `127.0.0.1`

### Customizing Configuration

To customize the allowed pages and domains, modify the `htmlPageViewer` configuration in the SyzyChat initialization:

```javascript
const chat = new SyzyChat({
  htmlPageViewer: {
    enabled: true,
    allowedPages: [
      'your-page.html',
      'another-page.html'
    ],
    allowedDomains: [
      'yourdomain.com',
      'localhost'
    ]
  }
});
```

## Security Features

### Sandboxing

HTML pages are loaded in an iframe with the following sandbox attributes:
- `allow-scripts` - Allows JavaScript execution
- `allow-same-origin` - Allows same-origin requests
- `allow-forms` - Allows form submissions

### URL Validation

The viewer validates all URLs against:
1. The allowed pages whitelist
2. The allowed domains whitelist
3. URL structure and protocol

Invalid URLs are rejected with an error message.

### Error Handling

The feature includes comprehensive error handling for:
- Invalid or unauthorized URLs
- Network errors (failed to fetch)
- Missing or inaccessible pages
- Malformed URLs

## API

### Methods

#### `showHtmlPageSelector()`
Opens the HTML page selection dialog.

```javascript
window.syzyChat.showHtmlPageSelector();
```

#### `loadHtmlPage(pageUrl)`
Loads an HTML page by URL or filename.

```javascript
window.syzyChat.loadHtmlPage('test-page.html');
```

#### `closeHtmlViewer()`
Closes the HTML viewer and returns to the documents list.

```javascript
window.syzyChat.closeHtmlViewer();
```

#### `isValidHtmlPageUrl(url)`
Validates if a URL is allowed to be loaded.

```javascript
const isValid = window.syzyChat.isValidHtmlPageUrl('test-page.html');
```

## Browser Compatibility

The HTML Page Viewer feature is compatible with:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Testing

### Manual Testing

1. Open `chat.html` in a browser
2. Click the 🌐 button in the right panel
3. Select a page from the list or enter a URL
4. Verify the page loads correctly
5. Test error handling by entering an invalid URL
6. Test the close button functionality

### Automated Testing

Run the automated test suite:

```bash
node test-html-viewer.js
```

This will test:
- Button existence and visibility
- Configuration validation
- Panel toggle functionality
- HTML page loading
- Invalid page rejection
- Close viewer functionality

## Examples

### Loading a Specific Page Programmatically

```javascript
// Load test page
window.syzyChat.loadHtmlPage('test-page.html');

// Load example page
window.syzyChat.loadHtmlPage('example.html');
```

### Checking if a Page is Allowed

```javascript
if (window.syzyChat.isValidHtmlPageUrl('mypage.html')) {
  window.syzyChat.loadHtmlPage('mypage.html');
} else {
  console.log('Page is not allowed');
}
```

## Troubleshooting

### Page Won't Load

1. Check that the page is in the `allowedPages` list
2. Verify the page exists and is accessible
3. Check browser console for errors
4. Ensure the domain is in the `allowedDomains` list

### Sandbox Restrictions

If your page needs additional permissions, the sandbox attributes may need to be adjusted. However, be cautious as this may introduce security risks.

### CORS Issues

For external pages, ensure CORS headers are properly configured on the server hosting the HTML pages.

## Best Practices

1. **Whitelist Only Trusted Pages**: Only add pages you trust to the allowed list
2. **Test Thoroughly**: Test pages in the viewer before deploying
3. **Keep Pages Simple**: Complex pages may have issues in the sandboxed environment
4. **Handle Errors Gracefully**: Always check if pages load correctly
5. **Monitor Performance**: Large pages may impact application performance

## Future Enhancements

Potential future improvements:
- Full-screen mode for HTML viewer
- Page history/navigation
- Bookmarking favorite pages
- Custom page categories
- Search within loaded pages
- Export/print functionality
