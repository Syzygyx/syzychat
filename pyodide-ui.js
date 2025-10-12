/**
 * Pyodide UI Component
 * 
 * Provides user interface for Python code execution using Pyodide
 * Features:
 * - Code editor with syntax highlighting
 * - Execution controls
 * - Output display
 * - Package management
 */

class PyodideUI {
  constructor(pyodideTool, options = {}) {
    this.pyodideTool = pyodideTool;
    this.options = {
      containerId: options.containerId || 'pyodide-container',
      theme: options.theme || 'dark',
      showPackageManager: options.showPackageManager !== false,
      showHistory: options.showHistory !== false,
      autoExecute: options.autoExecute || false,
      ...options
    };
    
    this.isExecuting = false;
    this.currentCode = '';
  }

  /**
   * Initialize and render the UI
   */
  render() {
    const container = document.getElementById(this.options.containerId);
    if (!container) {
      console.error(`Container with id "${this.options.containerId}" not found`);
      return;
    }

    container.innerHTML = this.getHTML();
    this.attachEventListeners();
    this.updateStatus();
  }

  /**
   * Generate HTML for the UI
   */
  getHTML() {
    const isDark = this.options.theme === 'dark';
    
    return `
      <div class="pyodide-ui" data-theme="${this.options.theme}">
        <style>
          .pyodide-ui {
            display: flex;
            flex-direction: column;
            gap: 10px;
            background: ${isDark ? '#1e1e1e' : '#ffffff'};
            color: ${isDark ? '#d4d4d4' : '#333333'};
            padding: 15px;
            border-radius: 8px;
            font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
          }

          .pyodide-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: 10px;
            border-bottom: 1px solid ${isDark ? '#3e3e3e' : '#e0e0e0'};
          }

          .pyodide-title {
            font-size: 18px;
            font-weight: bold;
            display: flex;
            align-items: center;
            gap: 8px;
          }

          .pyodide-status {
            display: flex;
            align-items: center;
            gap: 5px;
            font-size: 12px;
            padding: 4px 8px;
            border-radius: 4px;
            background: ${isDark ? '#2d2d2d' : '#f5f5f5'};
          }

          .pyodide-status.ready {
            color: #4caf50;
          }

          .pyodide-status.loading {
            color: #ff9800;
          }

          .pyodide-status.error {
            color: #f44336;
          }

          .pyodide-status-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: currentColor;
            animation: pulse 2s infinite;
          }

          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }

          .pyodide-editor {
            display: flex;
            flex-direction: column;
            gap: 8px;
          }

          .pyodide-code-editor {
            width: 100%;
            min-height: 200px;
            padding: 12px;
            background: ${isDark ? '#1e1e1e' : '#fafafa'};
            border: 1px solid ${isDark ? '#3e3e3e' : '#e0e0e0'};
            border-radius: 4px;
            color: ${isDark ? '#d4d4d4' : '#333333'};
            font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
            font-size: 14px;
            resize: vertical;
            outline: none;
          }

          .pyodide-code-editor:focus {
            border-color: #4a9eff;
          }

          .pyodide-controls {
            display: flex;
            gap: 8px;
            flex-wrap: wrap;
          }

          .pyodide-btn {
            padding: 8px 16px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 500;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            gap: 6px;
          }

          .pyodide-btn:hover:not(:disabled) {
            transform: translateY(-1px);
            box-shadow: 0 2px 8px rgba(0,0,0,0.2);
          }

          .pyodide-btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }

          .pyodide-btn-primary {
            background: #4a9eff;
            color: white;
          }

          .pyodide-btn-secondary {
            background: ${isDark ? '#3e3e3e' : '#e0e0e0'};
            color: ${isDark ? '#d4d4d4' : '#333333'};
          }

          .pyodide-btn-danger {
            background: #f44336;
            color: white;
          }

          .pyodide-output {
            display: flex;
            flex-direction: column;
            gap: 8px;
            margin-top: 10px;
          }

          .pyodide-output-header {
            font-weight: bold;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .pyodide-output-content {
            padding: 12px;
            background: ${isDark ? '#0e0e0e' : '#f5f5f5'};
            border: 1px solid ${isDark ? '#3e3e3e' : '#e0e0e0'};
            border-radius: 4px;
            min-height: 100px;
            max-height: 300px;
            overflow-y: auto;
            white-space: pre-wrap;
            font-size: 13px;
            line-height: 1.5;
          }

          .pyodide-output-content.error {
            color: #f44336;
          }

          .pyodide-output-content.success {
            color: #4caf50;
          }

          .pyodide-output-empty {
            color: ${isDark ? '#888' : '#999'};
            font-style: italic;
          }

          .pyodide-packages {
            display: ${this.options.showPackageManager ? 'flex' : 'none'};
            flex-direction: column;
            gap: 8px;
            margin-top: 10px;
            padding-top: 10px;
            border-top: 1px solid ${isDark ? '#3e3e3e' : '#e0e0e0'};
          }

          .pyodide-packages-header {
            font-weight: bold;
            font-size: 14px;
          }

          .pyodide-packages-controls {
            display: flex;
            gap: 8px;
          }

          .pyodide-packages-input {
            flex: 1;
            padding: 8px 12px;
            background: ${isDark ? '#1e1e1e' : '#fafafa'};
            border: 1px solid ${isDark ? '#3e3e3e' : '#e0e0e0'};
            border-radius: 4px;
            color: ${isDark ? '#d4d4d4' : '#333333'};
            font-size: 14px;
            outline: none;
          }

          .pyodide-packages-input:focus {
            border-color: #4a9eff;
          }

          .pyodide-packages-list {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            margin-top: 6px;
          }

          .pyodide-package-tag {
            padding: 4px 10px;
            background: ${isDark ? '#2d2d2d' : '#e8f4f8'};
            border-radius: 12px;
            font-size: 12px;
            color: ${isDark ? '#4a9eff' : '#0277bd'};
          }

          .pyodide-loading-spinner {
            display: inline-block;
            width: 16px;
            height: 16px;
            border: 2px solid ${isDark ? '#3e3e3e' : '#e0e0e0'};
            border-top-color: #4a9eff;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
          }

          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        </style>

        <div class="pyodide-header">
          <div class="pyodide-title">
            🐍 Python Executor
          </div>
          <div class="pyodide-status" id="pyodide-status">
            <span class="pyodide-status-dot"></span>
            <span id="pyodide-status-text">Initializing...</span>
          </div>
        </div>

        <div class="pyodide-editor">
          <textarea 
            class="pyodide-code-editor" 
            id="pyodide-code-editor" 
            placeholder="# Write your Python code here...
import math

# Example: Calculate factorial
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(f'Factorial of 5: {factorial(5)}')
print(f'Square root of 16: {math.sqrt(16)}')
"
          ></textarea>

          <div class="pyodide-controls">
            <button class="pyodide-btn pyodide-btn-primary" id="pyodide-run-btn">
              ▶ Run Code
            </button>
            <button class="pyodide-btn pyodide-btn-secondary" id="pyodide-clear-btn">
              🗑️ Clear Output
            </button>
            <button class="pyodide-btn pyodide-btn-secondary" id="pyodide-reset-btn">
              🔄 Reset Runtime
            </button>
            ${this.options.showHistory ? '<button class="pyodide-btn pyodide-btn-secondary" id="pyodide-history-btn">📜 History</button>' : ''}
          </div>
        </div>

        <div class="pyodide-output">
          <div class="pyodide-output-header">
            <span>Output</span>
            <button class="pyodide-btn pyodide-btn-secondary" id="pyodide-copy-output-btn" style="padding: 4px 8px; font-size: 12px;">
              📋 Copy
            </button>
          </div>
          <div class="pyodide-output-content pyodide-output-empty" id="pyodide-output">
            No output yet. Run some code to see results here.
          </div>
        </div>

        ${this.options.showPackageManager ? `
        <div class="pyodide-packages">
          <div class="pyodide-packages-header">📦 Package Manager</div>
          <div class="pyodide-packages-controls">
            <input 
              type="text" 
              class="pyodide-packages-input" 
              id="pyodide-package-input" 
              placeholder="Enter package name (e.g., numpy, matplotlib)"
            />
            <button class="pyodide-btn pyodide-btn-primary" id="pyodide-install-btn">
              Install
            </button>
          </div>
          <div class="pyodide-packages-list" id="pyodide-packages-list">
            <span class="pyodide-package-tag">No packages installed yet</span>
          </div>
        </div>
        ` : ''}
      </div>
    `;
  }

  /**
   * Attach event listeners to UI elements
   */
  attachEventListeners() {
    // Run button
    const runBtn = document.getElementById('pyodide-run-btn');
    if (runBtn) {
      runBtn.addEventListener('click', () => this.executeCode());
    }

    // Clear button
    const clearBtn = document.getElementById('pyodide-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.clearOutput());
    }

    // Reset button
    const resetBtn = document.getElementById('pyodide-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => this.resetRuntime());
    }

    // History button
    const historyBtn = document.getElementById('pyodide-history-btn');
    if (historyBtn) {
      historyBtn.addEventListener('click', () => this.showHistory());
    }

    // Copy output button
    const copyBtn = document.getElementById('pyodide-copy-output-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => this.copyOutput());
    }

    // Install package button
    const installBtn = document.getElementById('pyodide-install-btn');
    if (installBtn) {
      installBtn.addEventListener('click', () => this.installPackage());
    }

    // Package input - install on Enter key
    const packageInput = document.getElementById('pyodide-package-input');
    if (packageInput) {
      packageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.installPackage();
        }
      });
    }

    // Code editor - save current code
    const codeEditor = document.getElementById('pyodide-code-editor');
    if (codeEditor) {
      codeEditor.addEventListener('input', (e) => {
        this.currentCode = e.target.value;
      });
    }
  }

  /**
   * Update status indicator
   */
  updateStatus() {
    const statusEl = document.getElementById('pyodide-status');
    const statusText = document.getElementById('pyodide-status-text');
    
    if (!statusEl || !statusText) return;

    if (this.pyodideTool.isInitialized) {
      statusEl.className = 'pyodide-status ready';
      statusText.textContent = 'Ready';
    } else if (this.pyodideTool.isInitializing) {
      statusEl.className = 'pyodide-status loading';
      statusText.textContent = 'Loading...';
    } else {
      statusEl.className = 'pyodide-status error';
      statusText.textContent = 'Not initialized';
    }

    // Update installed packages
    this.updatePackagesList();
  }

  /**
   * Execute Python code
   */
  async executeCode() {
    if (this.isExecuting) return;

    const codeEditor = document.getElementById('pyodide-code-editor');
    const outputEl = document.getElementById('pyodide-output');
    const runBtn = document.getElementById('pyodide-run-btn');

    if (!codeEditor || !outputEl) return;

    const code = codeEditor.value.trim();
    if (!code) {
      this.showOutput('No code to execute.', 'info');
      return;
    }

    this.isExecuting = true;
    
    // Update UI
    if (runBtn) {
      runBtn.disabled = true;
      runBtn.innerHTML = '<span class="pyodide-loading-spinner"></span> Running...';
    }

    this.showOutput('Executing...', 'info');

    try {
      // Execute code with auto-install
      const result = await this.pyodideTool.executeCodeWithAutoInstall(code);
      
      // Display result
      const formattedOutput = this.pyodideTool.formatResult(result);
      this.showOutput(formattedOutput, result.success ? 'success' : 'error');

      // Update packages list if new packages were installed
      this.updatePackagesList();

    } catch (error) {
      this.showOutput(`Error: ${error.message}`, 'error');
    } finally {
      this.isExecuting = false;
      if (runBtn) {
        runBtn.disabled = false;
        runBtn.innerHTML = '▶ Run Code';
      }
      this.updateStatus();
    }
  }

  /**
   * Clear output display
   */
  clearOutput() {
    const outputEl = document.getElementById('pyodide-output');
    if (outputEl) {
      outputEl.className = 'pyodide-output-content pyodide-output-empty';
      outputEl.textContent = 'No output yet. Run some code to see results here.';
    }
  }

  /**
   * Reset Pyodide runtime
   */
  async resetRuntime() {
    const resetBtn = document.getElementById('pyodide-reset-btn');
    
    if (resetBtn) {
      resetBtn.disabled = true;
      resetBtn.innerHTML = '<span class="pyodide-loading-spinner"></span> Resetting...';
    }

    try {
      await this.pyodideTool.reset();
      this.showOutput('Runtime reset successfully.', 'success');
      this.updateStatus();
    } catch (error) {
      this.showOutput(`Failed to reset runtime: ${error.message}`, 'error');
    } finally {
      if (resetBtn) {
        resetBtn.disabled = false;
        resetBtn.innerHTML = '🔄 Reset Runtime';
      }
    }
  }

  /**
   * Show execution history
   */
  showHistory() {
    const history = this.pyodideTool.getHistory(10);
    
    if (history.length === 0) {
      this.showOutput('No execution history yet.', 'info');
      return;
    }

    let output = 'Execution History (last 10):\n\n';
    history.forEach((entry, index) => {
      output += `--- Entry ${index + 1} ---\n`;
      output += `Timestamp: ${entry.timestamp}\n`;
      output += `Code:\n${entry.code.substring(0, 100)}${entry.code.length > 100 ? '...' : ''}\n`;
      output += `Success: ${entry.result.success}\n`;
      output += `Execution time: ${entry.result.executionTime}ms\n\n`;
    });

    this.showOutput(output, 'info');
  }

  /**
   * Copy output to clipboard
   */
  async copyOutput() {
    const outputEl = document.getElementById('pyodide-output');
    if (!outputEl) return;

    const text = outputEl.textContent;
    
    try {
      await navigator.clipboard.writeText(text);
      const copyBtn = document.getElementById('pyodide-copy-output-btn');
      if (copyBtn) {
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = '✓ Copied!';
        setTimeout(() => {
          copyBtn.innerHTML = originalText;
        }, 2000);
      }
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  }

  /**
   * Install Python package
   */
  async installPackage() {
    const packageInput = document.getElementById('pyodide-package-input');
    const installBtn = document.getElementById('pyodide-install-btn');
    
    if (!packageInput) return;

    const packageName = packageInput.value.trim();
    if (!packageName) return;

    if (installBtn) {
      installBtn.disabled = true;
      installBtn.innerHTML = '<span class="pyodide-loading-spinner"></span> Installing...';
    }

    try {
      const result = await this.pyodideTool.installPackages(packageName);
      
      if (result.success) {
        this.showOutput(`Package "${packageName}" installed successfully!`, 'success');
        packageInput.value = '';
      } else {
        this.showOutput(`Failed to install "${packageName}": ${result.results[0].error}`, 'error');
      }

      this.updatePackagesList();

    } catch (error) {
      this.showOutput(`Error installing package: ${error.message}`, 'error');
    } finally {
      if (installBtn) {
        installBtn.disabled = false;
        installBtn.innerHTML = 'Install';
      }
    }
  }

  /**
   * Update packages list display
   */
  updatePackagesList() {
    const packagesListEl = document.getElementById('pyodide-packages-list');
    if (!packagesListEl) return;

    const installedPackages = this.pyodideTool.getInstalledPackages();
    
    if (installedPackages.length === 0) {
      packagesListEl.innerHTML = '<span class="pyodide-package-tag">No packages installed yet</span>';
    } else {
      packagesListEl.innerHTML = installedPackages
        .map(pkg => `<span class="pyodide-package-tag">${pkg}</span>`)
        .join('');
    }
  }

  /**
   * Show output in the output area
   */
  showOutput(text, type = 'info') {
    const outputEl = document.getElementById('pyodide-output');
    if (!outputEl) return;

    outputEl.className = `pyodide-output-content ${type}`;
    outputEl.textContent = text;
  }

  /**
   * Set code in the editor
   */
  setCode(code) {
    const codeEditor = document.getElementById('pyodide-code-editor');
    if (codeEditor) {
      codeEditor.value = code;
      this.currentCode = code;
    }
  }

  /**
   * Get current code from editor
   */
  getCode() {
    const codeEditor = document.getElementById('pyodide-code-editor');
    return codeEditor ? codeEditor.value : '';
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PyodideUI;
}
