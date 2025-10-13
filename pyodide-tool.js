/**
 * Pyodide Tool - Python Code Execution via Pyodide
 * 
 * Provides Python code execution capabilities within the browser using Pyodide.
 * Features:
 * - Python code execution in browser sandbox
 * - Package installation support
 * - Output capture (stdout/stderr)
 * - Error handling
 * - Execution timeouts
 */

class PyodideTool {
  constructor(options = {}) {
    this.options = {
      indexURL: options.indexURL || 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/',
      timeout: options.timeout || 30000, // 30 seconds default
      allowPackageInstall: options.allowPackageInstall !== false,
      ...options
    };
    
    this.pyodide = null;
    this.isInitializing = false;
    this.isInitialized = false;
    this.installedPackages = new Set();
    this.executionHistory = [];
  }

  /**
   * Initialize Pyodide runtime
   */
  async initialize() {
    if (this.isInitialized) {
      return this.pyodide;
    }

    if (this.isInitializing) {
      // Wait for initialization to complete
      return new Promise((resolve, reject) => {
        const checkInterval = setInterval(() => {
          if (this.isInitialized) {
            clearInterval(checkInterval);
            resolve(this.pyodide);
          } else if (!this.isInitializing) {
            clearInterval(checkInterval);
            reject(new Error('Pyodide initialization failed'));
          }
        }, 100);
      });
    }

    this.isInitializing = true;

    try {
      console.log('Loading Pyodide...');
      
      // Load Pyodide script if not already loaded
      if (typeof loadPyodide === 'undefined') {
        await this.loadPyodideScript();
      }

      // Initialize Pyodide
      this.pyodide = await loadPyodide({
        indexURL: this.options.indexURL
      });

      // Setup stdout/stderr capture
      await this.setupOutputCapture();

      this.isInitialized = true;
      this.isInitializing = false;
      
      console.log('Pyodide loaded successfully');
      return this.pyodide;
    } catch (error) {
      this.isInitializing = false;
      console.error('Failed to initialize Pyodide:', error);
      throw error;
    }
  }

  /**
   * Load Pyodide script dynamically
   */
  async loadPyodideScript() {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `${this.options.indexURL}pyodide.js`;
      script.onload = resolve;
      script.onerror = () => reject(new Error('Failed to load Pyodide script'));
      document.head.appendChild(script);
    });
  }

  /**
   * Setup output capture for Python stdout/stderr
   */
  async setupOutputCapture() {
    await this.pyodide.runPythonAsync(`
import sys
from io import StringIO

class OutputCapture:
    def __init__(self):
        self.stdout = StringIO()
        self.stderr = StringIO()
        self.original_stdout = sys.stdout
        self.original_stderr = sys.stderr
    
    def start(self):
        sys.stdout = self.stdout
        sys.stderr = self.stderr
    
    def stop(self):
        sys.stdout = self.original_stdout
        sys.stderr = self.original_stderr
    
    def get_output(self):
        return {
            'stdout': self.stdout.getvalue(),
            'stderr': self.stderr.getvalue()
        }
    
    def clear(self):
        self.stdout = StringIO()
        self.stderr = StringIO()
        sys.stdout = self.stdout
        sys.stderr = self.stderr

_output_capture = OutputCapture()
`);
  }

  /**
   * Execute Python code
   * @param {string} code - Python code to execute
   * @param {object} options - Execution options
   * @returns {object} Execution result with output, error, and timing
   */
  async executeCode(code, options = {}) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    const startTime = Date.now();
    const timeout = options.timeout || this.options.timeout;
    
    let timeoutId;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new Error(`Execution timeout after ${timeout}ms`));
      }, timeout);
    });

    try {
      // Start output capture
      await this.pyodide.runPythonAsync('_output_capture.clear(); _output_capture.start()');

      // Execute the code with timeout
      const executionPromise = this.pyodide.runPythonAsync(code);
      const result = await Promise.race([executionPromise, timeoutPromise]);

      // Stop output capture
      await this.pyodide.runPythonAsync('_output_capture.stop()');
      const output = await this.pyodide.runPythonAsync('_output_capture.get_output()');

      const executionTime = Date.now() - startTime;

      const executionResult = {
        success: true,
        result: result,
        stdout: output.get('stdout') || '',
        stderr: output.get('stderr') || '',
        executionTime: executionTime,
        timestamp: new Date().toISOString()
      };

      // Store in history
      this.executionHistory.push({
        code: code,
        result: executionResult,
        timestamp: executionResult.timestamp
      });

      clearTimeout(timeoutId);
      return executionResult;

    } catch (error) {
      clearTimeout(timeoutId);
      
      // Try to get output even on error
      let output = { stdout: '', stderr: '' };
      try {
        await this.pyodide.runPythonAsync('_output_capture.stop()');
        const capturedOutput = await this.pyodide.runPythonAsync('_output_capture.get_output()');
        output.stdout = capturedOutput.get('stdout') || '';
        output.stderr = capturedOutput.get('stderr') || '';
      } catch (e) {
        // Ignore errors getting output
      }

      const executionTime = Date.now() - startTime;

      const executionResult = {
        success: false,
        error: error.message || String(error),
        stdout: output.stdout,
        stderr: output.stderr,
        executionTime: executionTime,
        timestamp: new Date().toISOString()
      };

      // Store in history
      this.executionHistory.push({
        code: code,
        result: executionResult,
        timestamp: executionResult.timestamp
      });

      return executionResult;
    }
  }

  /**
   * Install Python packages
   * @param {string|string[]} packages - Package name(s) to install
   * @returns {object} Installation result
   */
  async installPackages(packages) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (!this.options.allowPackageInstall) {
      throw new Error('Package installation is disabled');
    }

    const packageList = Array.isArray(packages) ? packages : [packages];
    const results = [];

    for (const pkg of packageList) {
      try {
        console.log(`Installing package: ${pkg}`);
        await this.pyodide.loadPackage(pkg);
        this.installedPackages.add(pkg);
        results.push({ package: pkg, success: true });
        console.log(`Package ${pkg} installed successfully`);
      } catch (error) {
        console.error(`Failed to install package ${pkg}:`, error);
        results.push({ package: pkg, success: false, error: error.message });
      }
    }

    return {
      success: results.every(r => r.success),
      results: results,
      installedPackages: Array.from(this.installedPackages)
    };
  }

  /**
   * Check if a package is available/installed
   * @param {string} packageName - Package name to check
   * @returns {boolean} True if package is installed
   */
  isPackageInstalled(packageName) {
    return this.installedPackages.has(packageName);
  }

  /**
   * Get list of installed packages
   * @returns {string[]} Array of installed package names
   */
  getInstalledPackages() {
    return Array.from(this.installedPackages);
  }

  /**
   * Clear execution history
   */
  clearHistory() {
    this.executionHistory = [];
  }

  /**
   * Get execution history
   * @param {number} limit - Maximum number of entries to return
   * @returns {array} Execution history entries
   */
  getHistory(limit = null) {
    if (limit) {
      return this.executionHistory.slice(-limit);
    }
    return this.executionHistory;
  }

  /**
   * Reset Pyodide runtime (reinitialize)
   */
  async reset() {
    this.pyodide = null;
    this.isInitialized = false;
    this.isInitializing = false;
    this.installedPackages.clear();
    this.executionHistory = [];
    return await this.initialize();
  }

  /**
   * Get current Pyodide version
   * @returns {string} Pyodide version
   */
  getVersion() {
    if (this.pyodide && this.pyodide.version) {
      return this.pyodide.version;
    }
    return 'Not initialized';
  }

  /**
   * Execute Python code with automatic package installation
   * Detects import statements and attempts to install required packages
   * @param {string} code - Python code to execute
   * @param {object} options - Execution options
   * @returns {object} Execution result
   */
  async executeCodeWithAutoInstall(code, options = {}) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    // Detect imports in the code
    const imports = this.detectImports(code);
    
    // Try to install any uninstalled packages
    if (imports.length > 0 && this.options.allowPackageInstall) {
      const toInstall = imports.filter(pkg => !this.isPackageInstalled(pkg));
      if (toInstall.length > 0) {
        try {
          await this.installPackages(toInstall);
        } catch (error) {
          console.warn('Some packages could not be installed:', error);
        }
      }
    }

    // Execute the code
    return await this.executeCode(code, options);
  }

  /**
   * Detect import statements in Python code
   * @param {string} code - Python code
   * @returns {string[]} Array of imported module names
   */
  detectImports(code) {
    const imports = new Set();
    
    // Match "import module" and "from module import ..."
    const importRegex = /(?:^|\n)\s*(?:import|from)\s+([a-zA-Z_][a-zA-Z0-9_]*)/gm;
    let match;
    
    while ((match = importRegex.exec(code)) !== null) {
      imports.add(match[1]);
    }
    
    return Array.from(imports);
  }

  /**
   * Format execution result for display
   * @param {object} result - Execution result from executeCode
   * @returns {string} Formatted result string
   */
  formatResult(result) {
    let output = '';

    if (result.success) {
      if (result.stdout) {
        output += `Output:\n${result.stdout}\n`;
      }
      if (result.result !== undefined && result.result !== null && result.result !== '') {
        output += `Result: ${result.result}\n`;
      }
      if (!result.stdout && !result.result) {
        output += 'Execution completed successfully.\n';
      }
    } else {
      output += `Error: ${result.error}\n`;
      if (result.stderr) {
        output += `\nStderr:\n${result.stderr}\n`;
      }
      if (result.stdout) {
        output += `\nStdout:\n${result.stdout}\n`;
      }
    }

    output += `\nExecution time: ${result.executionTime}ms`;

    return output;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PyodideTool;
}
