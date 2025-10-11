/**
 * Pyodide Tool Integration
 * Provides Python code execution capabilities via Pyodide
 */

export class PyodideTool {
  constructor() {
    this.pyodide = null;
    this.isInitialized = false;
    this.initPromise = null;
  }

  /**
   * Initialize Pyodide runtime
   */
  async initialize() {
    if (this.isInitialized) {
      return this.pyodide;
    }

    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = (async () => {
      try {
        console.log('Loading Pyodide...');
        const { loadPyodide } = await import('pyodide');
        this.pyodide = await loadPyodide({
          indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.1/full/'
        });
        this.isInitialized = true;
        console.log('Pyodide loaded successfully');
        return this.pyodide;
      } catch (error) {
        console.error('Failed to initialize Pyodide:', error);
        throw error;
      }
    })();

    return this.initPromise;
  }

  /**
   * Execute Python code
   * @param {string} code - Python code to execute
   * @returns {Promise<{result: string, output: string, error: string|null}>}
   */
  async executeCode(code) {
    try {
      await this.initialize();

      // Capture stdout
      const captureOutput = `
import sys
from io import StringIO
sys.stdout = StringIO()
sys.stderr = StringIO()
`;
      await this.pyodide.runPythonAsync(captureOutput);

      // Execute user code
      let result = await this.pyodide.runPythonAsync(code);

      // Get captured output
      const stdout = await this.pyodide.runPythonAsync('sys.stdout.getvalue()');
      const stderr = await this.pyodide.runPythonAsync('sys.stderr.getvalue()');

      // Convert result to string if it's not null/undefined
      const resultStr = result !== null && result !== undefined ? String(result) : '';

      return {
        result: resultStr,
        output: stdout || '',
        error: stderr || null
      };
    } catch (error) {
      return {
        result: '',
        output: '',
        error: error.message || String(error)
      };
    }
  }

  /**
   * Install Python packages
   * @param {string[]} packages - Array of package names to install
   */
  async installPackages(packages) {
    await this.initialize();
    await this.pyodide.loadPackage('micropip');
    const micropip = this.pyodide.pyimport('micropip');
    
    for (const pkg of packages) {
      console.log(`Installing ${pkg}...`);
      await micropip.install(pkg);
    }
  }

  /**
   * Get tool definition for OpenRouter
   */
  static getToolDefinition() {
    return {
      type: 'function',
      function: {
        name: 'execute_python',
        description: 'Execute Python code using Pyodide. This tool allows you to run Python code in the browser, perform calculations, data analysis, create visualizations, and more. The code runs in an isolated Pyodide environment.',
        parameters: {
          type: 'object',
          properties: {
            code: {
              type: 'string',
              description: 'The Python code to execute. Can include imports, calculations, and print statements. The result of the last expression will be returned.'
            }
          },
          required: ['code']
        }
      }
    };
  }
}
