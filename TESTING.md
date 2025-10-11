# Testing SyzyChat

This document provides instructions for testing the SyzyChat implementation.

## Prerequisites

1. Node.js 16+ installed
2. An OpenRouter API key from [openrouter.ai](https://openrouter.ai)

## Running the Demo

### Development Server

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser to http://localhost:3000

4. Enter your OpenRouter API key when prompted

5. Wait for Pyodide to load (this may take a few seconds on first load)

### Production Build

1. Build the project:
```bash
npm run build
```

2. Preview the production build:
```bash
npm run preview
```

## Test Cases

### Basic Functionality

1. **API Key Setup**
   - Enter a valid OpenRouter API key
   - Click "Start Chatting"
   - Verify Pyodide loads successfully
   - See the welcome message

2. **Simple Calculation**
   - Ask: "What is 2^100?"
   - Verify the AI executes Python code
   - Check the result is displayed correctly
   - Expected: 1267650600228229401496703205376

3. **Fibonacci Sequence**
   - Ask: "Generate the first 10 Fibonacci numbers"
   - Verify Python code execution
   - Check the result: [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]

4. **Data Analysis**
   - Ask: "Calculate the mean of [10, 20, 30, 40, 50]"
   - Verify calculation
   - Expected result: 30

5. **Error Handling**
   - Ask: "Run this Python code: 1/0"
   - Verify error is caught and displayed
   - Should show ZeroDivisionError

### UI Features

- Verify message bubbles appear correctly
- Check tool execution indicators are visible
- Confirm results are displayed in colored boxes
- Test textarea auto-resize
- Verify Enter key sends message
- Check Shift+Enter creates new line

### Programmatic Usage

Run the example script (requires API key in environment):

```bash
export OPENROUTER_API_KEY="your-key-here"
node example.js
```

This will demonstrate:
- Mathematical calculations
- Data analysis
- Sequence generation

## Expected Behavior

1. **Tool Calling Flow**
   - User sends message
   - LLM analyzes and decides if Python execution is needed
   - If yes, returns tool call with Python code
   - Pyodide executes the code
   - Results are sent back to LLM
   - LLM formulates final response

2. **Code Execution**
   - Code runs in isolated Pyodide environment
   - stdout/stderr are captured
   - Results and output are returned
   - Errors are caught and reported

3. **Performance**
   - First Pyodide load: 2-5 seconds
   - Subsequent executions: <1 second
   - API calls: depends on model and complexity

## Known Limitations

1. **Pyodide Cold Start**: First load takes a few seconds
2. **Package Availability**: Not all Python packages work in Pyodide
3. **Browser Environment**: Some packages requiring native system access won't work
4. **Memory**: Large computations may impact browser performance

## Troubleshooting

### Pyodide Fails to Load
- Check internet connection
- Verify CDN access (cdn.jsdelivr.net)
- Clear browser cache
- Try a different browser

### API Errors
- Verify API key is valid
- Check OpenRouter account has credits
- Ensure selected model supports tool calling
- Check browser console for detailed errors

### Code Execution Fails
- Check Python syntax
- Verify package is available in Pyodide
- Review error messages in tool result

## Security Notes

- API keys are never stored permanently
- Code executes in sandboxed WebAssembly environment
- No server-side storage or processing
- All execution happens in the browser

## Browser Compatibility

Tested on:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

WebAssembly and ES modules support required.

## Demo Page

A static demo showing the interface (without actual execution) is available at `/demo.html` for visual reference.
