# Mermaid .mmd File Restriction Tests

## Overview

These tests verify that Mermaid diagram rendering is properly restricted to `.mmd` files only. This restriction prevents inappropriate or excessive Mermaid rendering in other file types.

## Test Files

### test-mermaid-mmd-restriction.html
**Browser-based comprehensive test suite**

A complete HTML test page that tests all aspects of the Mermaid file restriction feature:

- ✅ Test 1: .mmd file with renderMarkdown - should render
- ⚠️ Test 2: .md file with renderMarkdown - should show warning
- ⚠️ Test 3: .txt file with renderMarkdown - should show warning  
- ⚠️ Test 4: No source file with renderMarkdown - should show warning
- ✅ Test 5: .mmd file with renderMermaid - should render
- ⚠️ Test 6: .md file with renderMermaid - should show warning
- ✅ Test 7: Uppercase .MMD extension - should render

**How to run:**
1. Open in a web browser: `file:///path/to/test-mermaid-mmd-restriction.html`
2. Or serve via HTTP: `python -m http.server 8000` then visit `http://localhost:8000/test-mermaid-mmd-restriction.html`
3. Check console for detailed test results
4. Visual indicators show pass/fail status for each test

### test-mermaid-restriction.js
**Node.js test runner with Playwright**

An automated test runner that uses Playwright to run the browser tests programmatically:

- Starts a local HTTP server
- Launches headless Chrome
- Runs all tests automatically
- Captures screenshots
- Reports results to console

**How to run:**
```bash
npm install  # Install dependencies including Playwright
node test-mermaid-restriction.js
```

**Note:** Requires Playwright browsers to be installed. Run `npx playwright install chromium` if needed.

### test-mermaid-restriction-simple.js
**Simple Node.js unit test**

A lightweight Node.js test that validates the core logic without requiring a browser:

- Tests the validation logic directly
- No browser dependencies
- Fast execution
- Good for CI/CD pipelines

**How to run:**
```bash
node test-mermaid-restriction-simple.js
```

**Note:** May have limited functionality due to DOM API mocking requirements.

## Expected Behavior

### ✅ Should Render (.mmd files)
When `sourceFile` parameter ends with `.mmd` (case-insensitive):
- `renderMarkdown(content, 'diagram.mmd')` - renders Mermaid diagrams
- `renderMermaid(content, 'chart.MMD')` - renders Mermaid diagrams
- `processMessage(content, 'mermaid', 'flow.mmd')` - renders Mermaid diagrams

### ⚠️ Should Show Warning (non-.mmd files)
When `sourceFile` parameter does not end with `.mmd`:
- `renderMarkdown(content, 'document.md')` - shows warning
- `renderMarkdown(content)` - shows warning (no source file)
- `renderMermaid(content, 'notes.txt')` - shows warning

**Warning message:**
> ⚠️ Mermaid rendering is only supported for .mmd files. Please save your content with a .mmd extension to render this diagram.

## Widget Behavior

**Important:** The SyzyChat widget implementation does NOT enforce this restriction. Widgets process chat messages (not files), so Mermaid diagrams in widget messages render normally without requiring a `.mmd` source file.

## Integration with Existing Tests

### Updated Files
The following existing test files have been updated to pass `.mmd` sourceFile parameter:
- `test-mermaid.html` - Updated to pass 'test-diagram.mmd'
- `example.html` - Updated Mermaid demo to pass 'diagram.mmd'
- `index.html` - Updated Mermaid demo to pass 'diagram.mmd'

### Unchanged Tests
Tests that don't use Mermaid features remain unchanged:
- `test.html` - Basic markdown test (no Mermaid)
- Other non-Mermaid tests

## Troubleshooting

### Tests Fail Due to Missing Mermaid Library
**Solution:** Ensure `libs/mermaid.min.js` is present and loaded

### Tests Fail Due to Missing Marked Library
**Solution:** Ensure `libs/marked.min.js` is present and loaded (optional but recommended)

### Browser Tests Don't Run
**Solution:** 
1. Check browser console for errors
2. Ensure files are served via HTTP (not file://) for better compatibility
3. Use a simple HTTP server: `python -m http.server 8000`

### Playwright Tests Fail
**Solution:**
1. Install Playwright: `npm install`
2. Install browsers: `npx playwright install chromium`
3. Check Node.js version (requires Node 14+)

## CI/CD Integration

For continuous integration, use the simple Node.js test:

```yaml
# Example GitHub Actions workflow
- name: Test Mermaid Restriction
  run: node test-mermaid-restriction-simple.js
```

Or use Playwright for full browser testing:

```yaml
# Example with Playwright
- name: Install dependencies
  run: npm install
- name: Install Playwright browsers
  run: npx playwright install chromium
- name: Run Mermaid restriction tests
  run: node test-mermaid-restriction.js
```

## Related Documentation

- See `MERMAID_IMPLEMENTATION.md` for full Mermaid feature documentation
- See `WIDGET_README.md` for widget-specific Mermaid behavior
- See `README.md` for general SyzyChat documentation
