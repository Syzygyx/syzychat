# SyzyChat 🌟

**Syzygyx Chat** - An AI chat interface with integrated Python code execution powered by Pyodide and OpenRouter.

## Features

- 🤖 **LLM Integration**: Connect to powerful language models via OpenRouter
- 🐍 **Python Execution**: Run Python code directly in the browser using Pyodide
- 🛠️ **Tool Calling**: Seamless tool integration allowing LLMs to execute code autonomously
- 💬 **Interactive UI**: Beautiful, responsive chat interface
- 🔄 **Real-time Updates**: See code execution results in real-time
- 🎨 **Easy to Use**: Simple API for integration into your projects

## What is Pyodide?

Pyodide is a Python distribution for the browser and Node.js based on WebAssembly. It allows you to run Python code, including many scientific packages, directly in the browser without any server-side infrastructure.

## What is OpenRouter?

OpenRouter is a unified API for accessing various Large Language Models (LLMs) from different providers. It supports tool calling, allowing LLMs to intelligently use external tools like code execution.

## Quick Start

### Prerequisites

- Node.js 16+ installed
- An OpenRouter API key (get one at [openrouter.ai](https://openrouter.ai))

### Installation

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

4. Open your browser to `http://localhost:3000`

5. Enter your OpenRouter API key when prompted

## Usage Examples

### Basic Chat

Simply type your questions or requests in the chat interface. The AI will respond to your queries.

```
You: Hello! What can you do?
```

### Python Code Execution

Ask the AI to perform calculations or run Python code:

```
You: What is 2 to the power of 100?
AI: [Executes Python code: 2**100]
AI: The result is 1267650600228229401496703205376
```

```
You: Generate the first 10 Fibonacci numbers
AI: [Executes Python code to calculate Fibonacci sequence]
AI: Here are the first 10 Fibonacci numbers: 0, 1, 1, 2, 3, 5, 8, 13, 21, 34
```

### Data Analysis

```
You: Calculate the mean and standard deviation of the numbers [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
AI: [Executes Python code using statistics]
AI: The mean is 5.5 and the standard deviation is approximately 2.87
```

### Creative Tasks

```
You: Create a simple ASCII art of a star
AI: [Executes Python code to generate ASCII art]
AI: Here's your star:
    *
   ***
  *****
 *******
*********
```

## Using SyzyChat as a Library

You can also use SyzyChat programmatically in your own projects:

```javascript
import { SyzyChat } from './src/index.js';

// Initialize with your OpenRouter API key
const chat = new SyzyChat('your-api-key', {
  model: 'openai/gpt-4-turbo-preview'
});

// Preload Pyodide (optional, for faster first execution)
await chat.initializePyodide();

// Send a message
await chat.sendMessage('Calculate the factorial of 20', (update) => {
  if (update.type === 'assistant_message') {
    console.log('Assistant:', update.content);
  } else if (update.type === 'tool_calls') {
    console.log('Executing tools:', update.toolCalls);
  } else if (update.type === 'tool_result') {
    console.log('Tool result:', update.content);
  }
});
```

## API Reference

### SyzyChat Class

#### Constructor
```javascript
new SyzyChat(apiKey, options)
```

**Parameters:**
- `apiKey` (string): Your OpenRouter API key
- `options` (object, optional):
  - `model` (string): The LLM model to use (default: 'openai/gpt-3.5-turbo')
  - `baseURL` (string): OpenRouter API base URL
  - `siteName` (string): Your site name for OpenRouter
  - `siteURL` (string): Your site URL for OpenRouter
  - `maxIterations` (number): Maximum tool call iterations (default: 10)

#### Methods

**`async sendMessage(userMessage, onUpdate)`**
- Sends a message and handles any tool calls automatically
- `userMessage` (string): The user's message
- `onUpdate` (function, optional): Callback for real-time updates
- Returns: Promise<Message>

**`async initializePyodide()`**
- Preloads Pyodide for faster execution
- Returns: Promise<Pyodide>

**`clearHistory()`**
- Clears the conversation history

**`getHistory()`**
- Returns the conversation history

### PyodideTool Class

#### Methods

**`async initialize()`**
- Initializes the Pyodide runtime

**`async executeCode(code)`**
- Executes Python code
- `code` (string): Python code to execute
- Returns: Promise<{result, output, error}>

**`static getToolDefinition()`**
- Returns the OpenRouter tool definition

### OpenRouterClient Class

#### Constructor
```javascript
new OpenRouterClient(apiKey, options)
```

**Parameters:**
- `apiKey` (string): Your OpenRouter API key
- `options` (object, optional): Configuration options

#### Methods

**`async chat(messages, tools, options)`**
- Sends a chat completion request
- Returns: Promise<Response>

**`async streamChat(messages, tools, onChunk, options)`**
- Streams a chat completion response

## Architecture

SyzyChat consists of three main components:

1. **OpenRouterClient**: Handles communication with the OpenRouter API, supporting both regular and streaming requests with tool calling.

2. **PyodideTool**: Manages the Pyodide runtime and executes Python code. It captures stdout/stderr and returns results in a structured format.

3. **SyzyChat**: The main orchestrator that combines the OpenRouter client and Pyodide tool, handling the conversation flow and tool call execution loop.

### How It Works

1. User sends a message through the chat interface
2. SyzyChat forwards the message to OpenRouter with tool definitions
3. If the LLM decides to use the Python execution tool, it returns a tool call
4. PyodideTool executes the Python code and returns the result
5. The result is sent back to the LLM for interpretation
6. The LLM generates a final response to the user

## Supported Python Packages

Pyodide comes with many pre-installed packages and supports loading additional packages:

### Pre-installed Scientific Packages
- numpy
- pandas
- matplotlib
- scikit-learn
- scipy
- And many more...

### Installing Additional Packages

You can extend PyodideTool to install additional packages:

```javascript
await chat.pyodideTool.installPackages(['requests', 'beautifulsoup4']);
```

## Development

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Project Structure

```
syzychat/
├── src/
│   ├── index.js              # Library entry point
│   ├── syzychat.js           # Main chat orchestrator
│   ├── openrouter-client.js  # OpenRouter API client
│   └── pyodide-tool.js       # Pyodide integration
├── index.html                 # Demo UI
├── package.json
├── vite.config.js
└── README.md
```

## Security Considerations

- **API Keys**: Never commit API keys to version control. Use environment variables or secure key management.
- **Code Execution**: Pyodide runs in a sandboxed WebAssembly environment, but be cautious about executing untrusted code.
- **CORS**: The demo requires CORS headers to be properly configured for production deployments.

## Limitations

- Pyodide has a cold start time on first load (typically 2-5 seconds)
- Not all Python packages are available in Pyodide
- Large computations may impact browser performance
- Network-dependent packages may not work in the browser environment

## Troubleshooting

**Pyodide fails to load:**
- Check your internet connection
- Ensure CDN access to `cdn.jsdelivr.net` is not blocked
- Try clearing browser cache

**API errors:**
- Verify your OpenRouter API key is valid
- Check if you have sufficient credits
- Ensure the selected model supports tool calling

**Code execution fails:**
- Check for Python syntax errors
- Verify the package you're trying to use is available in Pyodide
- Review browser console for detailed error messages

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this in your own projects!

## Acknowledgments

- [Pyodide](https://pyodide.org/) - Python in the browser
- [OpenRouter](https://openrouter.ai/) - Unified LLM API
- All the open source contributors who made this possible

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

Made with ❤️ by Syzygyx
