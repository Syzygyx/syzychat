# Pyodide Integration Documentation

## Overview

SyzyChat now includes **Pyodide integration** for running Python code directly in the browser. This feature allows users to execute Python scripts, install packages, and interact with Python code through a user-friendly interface.

## Features

### Core Capabilities

- **In-Browser Python Execution**: Run Python code without a backend server
- **Package Management**: Install and use popular Python packages (NumPy, SciPy, Pandas, etc.)
- **Output Capture**: Capture stdout, stderr, and return values from Python execution
- **Error Handling**: Comprehensive error handling with detailed error messages
- **Execution Timeout**: Automatic timeout protection for long-running code
- **Execution History**: Track and review previous code executions
- **Syntax Detection**: Automatic detection of Python code in chat messages

### Security Features

- **Sandboxed Execution**: Python code runs in a browser sandbox
- **Timeout Protection**: Configurable execution timeouts to prevent infinite loops
- **Resource Limits**: Controlled memory and execution environment
- **Input Validation**: Validation of code and package names

## Installation

### Basic Setup

Include the Pyodide tool and UI scripts in your HTML:

```html
<!-- Load Pyodide Tool -->
<script src="pyodide-tool.js"></script>
<script src="pyodide-ui.js"></script>

<script>
  // Initialize Pyodide
  const pyodideTool = new PyodideTool({
    timeout: 30000,
    allowPackageInstall: true
  });

  const pyodideUI = new PyodideUI(pyodideTool, {
    containerId: 'pyodide-container',
    theme: 'dark',
    showPackageManager: true,
    showHistory: true
  });

  // Render UI
  pyodideUI.render();

  // Initialize Pyodide runtime
  await pyodideTool.initialize();
</script>
```

## API Reference

### PyodideTool Class

The main class for Python code execution.

#### Constructor Options

```javascript
new PyodideTool({
  indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/', // Pyodide CDN URL
  timeout: 30000,                    // Execution timeout in milliseconds
  allowPackageInstall: true          // Allow package installation
})
```

#### Methods

##### `initialize()`

Initialize the Pyodide runtime.

```javascript
await pyodideTool.initialize();
```

##### `executeCode(code, options)`

Execute Python code and return results.

```javascript
const result = await pyodideTool.executeCode(`
print("Hello, World!")
x = 2 + 2
print(f"2 + 2 = {x}")
`, {
  timeout: 30000  // Optional: Override default timeout
});

console.log(result);
// {
//   success: true,
//   result: null,
//   stdout: "Hello, World!\n2 + 2 = 4\n",
//   stderr: "",
//   executionTime: 125,
//   timestamp: "2025-10-12T21:00:00.000Z"
// }
```

##### `executeCodeWithAutoInstall(code, options)`

Execute Python code with automatic package installation for detected imports.

```javascript
const result = await pyodideTool.executeCodeWithAutoInstall(`
import numpy as np
arr = np.array([1, 2, 3, 4, 5])
print(f"Array: {arr}")
print(f"Mean: {np.mean(arr)}")
`);
```

##### `installPackages(packages)`

Install one or more Python packages.

```javascript
// Install single package
await pyodideTool.installPackages('numpy');

// Install multiple packages
await pyodideTool.installPackages(['numpy', 'matplotlib', 'pandas']);
```

##### `getInstalledPackages()`

Get list of installed packages.

```javascript
const packages = pyodideTool.getInstalledPackages();
console.log(packages); // ['numpy', 'matplotlib']
```

##### `getHistory(limit)`

Get execution history.

```javascript
const history = pyodideTool.getHistory(10); // Last 10 executions
```

##### `reset()`

Reset the Pyodide runtime (clears all state and variables).

```javascript
await pyodideTool.reset();
```

##### `formatResult(result)`

Format execution result for display.

```javascript
const formattedOutput = pyodideTool.formatResult(result);
console.log(formattedOutput);
```

### PyodideUI Class

User interface component for Python code execution.

#### Constructor Options

```javascript
new PyodideUI(pyodideTool, {
  containerId: 'pyodide-container',  // Container element ID
  theme: 'dark',                      // 'dark' or 'light'
  showPackageManager: true,           // Show package management UI
  showHistory: true,                  // Show history button
  autoExecute: false                  // Auto-execute on load
})
```

#### Methods

##### `render()`

Render the UI components.

```javascript
pyodideUI.render();
```

##### `setCode(code)`

Set code in the editor.

```javascript
pyodideUI.setCode('print("Hello, World!")');
```

##### `getCode()`

Get current code from editor.

```javascript
const code = pyodideUI.getCode();
```

##### `executeCode()`

Execute the code in the editor.

```javascript
await pyodideUI.executeCode();
```

## Usage Examples

### Example 1: Basic Python Execution

```javascript
const pyodideTool = new PyodideTool();
await pyodideTool.initialize();

const result = await pyodideTool.executeCode(`
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(f"Factorial of 5: {factorial(5)}")
`);

console.log(result.stdout); // "Factorial of 5: 120"
```

### Example 2: Using NumPy

```javascript
// Install NumPy first
await pyodideTool.installPackages('numpy');

// Execute NumPy code
const result = await pyodideTool.executeCode(`
import numpy as np

arr = np.array([1, 2, 3, 4, 5])
print(f"Array: {arr}")
print(f"Mean: {np.mean(arr)}")
print(f"Std: {np.std(arr):.2f}")
`);
```

### Example 3: Error Handling

```javascript
const result = await pyodideTool.executeCode(`
def divide(a, b):
    return a / b

print(divide(10, 2))
print(divide(10, 0))  # This will cause an error
`);

if (!result.success) {
    console.error('Error:', result.error);
    console.error('Stderr:', result.stderr);
}
```

### Example 4: Full UI Integration

```html
<!DOCTYPE html>
<html>
<head>
    <title>Pyodide Demo</title>
</head>
<body>
    <div id="pyodide-container"></div>

    <script src="pyodide-tool.js"></script>
    <script src="pyodide-ui.js"></script>
    <script>
        async function init() {
            const tool = new PyodideTool();
            const ui = new PyodideUI(tool, {
                containerId: 'pyodide-container',
                theme: 'dark'
            });
            
            ui.render();
            await tool.initialize();
            ui.updateStatus();
        }
        
        init();
    </script>
</body>
</html>
```

## Integration with OpenRouter

### Using AI to Generate Python Code

You can combine Pyodide with OpenRouter AI to generate and execute Python code:

```javascript
// Example: AI generates Python code
async function generateAndExecutePython(userPrompt) {
    // Call OpenRouter API to generate Python code
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: 'openai/gpt-4',
            messages: [{
                role: 'user',
                content: `Generate Python code to: ${userPrompt}\n\nReturn only the Python code, no explanations.`
            }]
        })
    });

    const data = await response.json();
    const pythonCode = data.choices[0].message.content;

    // Execute the generated code
    const result = await pyodideTool.executeCodeWithAutoInstall(pythonCode);
    
    return {
        code: pythonCode,
        result: result
    };
}

// Example usage
const output = await generateAndExecutePython('Calculate the first 10 Fibonacci numbers');
```

### Function Calling Integration

Integrate Pyodide as a tool for OpenRouter function calling:

```javascript
const tools = [{
    type: 'function',
    function: {
        name: 'execute_python',
        description: 'Execute Python code and return the results',
        parameters: {
            type: 'object',
            properties: {
                code: {
                    type: 'string',
                    description: 'Python code to execute'
                },
                install_packages: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Python packages to install before execution'
                }
            },
            required: ['code']
        }
    }
}];

// When AI calls the function
async function handleToolCall(toolCall) {
    if (toolCall.function.name === 'execute_python') {
        const args = JSON.parse(toolCall.function.arguments);
        
        // Install packages if specified
        if (args.install_packages && args.install_packages.length > 0) {
            await pyodideTool.installPackages(args.install_packages);
        }
        
        // Execute code
        const result = await pyodideTool.executeCode(args.code);
        
        return {
            success: result.success,
            output: pyodideTool.formatResult(result)
        };
    }
}
```

## Supported Python Packages

Pyodide supports many popular Python packages. Some commonly used ones include:

- **NumPy**: Numerical computing
- **Pandas**: Data analysis
- **Matplotlib**: Plotting and visualization
- **SciPy**: Scientific computing
- **scikit-learn**: Machine learning
- **SymPy**: Symbolic mathematics
- **NetworkX**: Network analysis
- **Beautiful Soup**: HTML/XML parsing

For a complete list, see: https://pyodide.org/en/stable/usage/packages-in-pyodide.html

## Performance Considerations

### Initial Load Time

- Pyodide takes a few seconds to load initially (2-5 seconds depending on connection)
- Consider showing a loading indicator during initialization
- The runtime is cached after first load

### Execution Performance

- Python code in Pyodide runs slower than native Python (typically 3-5x)
- Computationally intensive operations may take longer
- Use timeouts to prevent browser freezing
- Consider breaking large computations into smaller chunks

### Memory Usage

- Pyodide runs in the browser's memory space
- Large datasets may cause memory issues
- Monitor memory usage for long-running sessions
- Use `reset()` to clear memory when needed

## Security Considerations

### Sandboxing

- Pyodide runs in the browser's JavaScript sandbox
- No access to file system (except virtual file system)
- No network access from Python (unless through JavaScript)
- Limited system resources

### Input Validation

Always validate user-provided code:

```javascript
function isCodeSafe(code) {
    // Check for dangerous patterns
    const dangerousPatterns = [
        /import\s+os/,
        /import\s+sys/,
        /exec\s*\(/,
        /eval\s*\(/
    ];
    
    return !dangerousPatterns.some(pattern => pattern.test(code));
}

// Use before execution
if (isCodeSafe(userCode)) {
    await pyodideTool.executeCode(userCode);
} else {
    console.error('Code contains potentially unsafe patterns');
}
```

### Timeout Protection

Always use timeouts to prevent infinite loops:

```javascript
const result = await pyodideTool.executeCode(code, {
    timeout: 30000  // 30 seconds max
});
```

## Troubleshooting

### Common Issues

#### 1. Pyodide fails to load

**Problem**: `loadPyodide is not defined`

**Solution**: Ensure the Pyodide script is loaded before initializing:

```javascript
// Wait for Pyodide to load
await pyodideTool.initialize();
```

#### 2. Package installation fails

**Problem**: Package not found or fails to install

**Solution**: Check if the package is available in Pyodide:

```javascript
// Some packages may not be available
// Check: https://pyodide.org/en/stable/usage/packages-in-pyodide.html
```

#### 3. Code execution times out

**Problem**: Code takes too long to execute

**Solution**: Increase timeout or optimize code:

```javascript
const result = await pyodideTool.executeCode(code, {
    timeout: 60000  // Increase to 60 seconds
});
```

#### 4. Memory issues

**Problem**: Browser becomes slow or crashes

**Solution**: Reset the runtime periodically:

```javascript
// Reset after heavy computations
await pyodideTool.reset();
```

## Testing

Run the test suite:

1. Open `test-pyodide.html` in a web browser
2. Try the example code snippets
3. Test package installation
4. Verify error handling
5. Check execution timeout

## Browser Compatibility

Pyodide is compatible with modern browsers:

- ✅ Chrome 89+
- ✅ Firefox 85+
- ✅ Safari 14.1+
- ✅ Edge 89+

**Note**: Older browsers may not support WebAssembly features required by Pyodide.

## Resources

- [Pyodide Documentation](https://pyodide.org/)
- [Pyodide GitHub](https://github.com/pyodide/pyodide)
- [Package List](https://pyodide.org/en/stable/usage/packages-in-pyodide.html)
- [SyzyChat Documentation](README.md)

## Contributing

To contribute to the Pyodide integration:

1. Fork the repository
2. Create a feature branch
3. Add tests for new features
4. Submit a pull request

## License

This integration is part of the SyzyChat project and follows the same license.
