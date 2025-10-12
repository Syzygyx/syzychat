/**
 * Pyodide OpenRouter Integration
 * 
 * Provides integration between Pyodide and OpenRouter for AI-powered Python code generation and execution
 */

class PyodideOpenRouterIntegration {
  constructor(pyodideTool, openRouterApiKey, options = {}) {
    this.pyodideTool = pyodideTool;
    this.apiKey = openRouterApiKey;
    this.options = {
      model: options.model || 'openai/gpt-4',
      baseUrl: options.baseUrl || 'https://openrouter.ai/api/v1',
      systemPrompt: options.systemPrompt || this.getDefaultSystemPrompt(),
      autoExecute: options.autoExecute !== false,
      ...options
    };
    
    this.conversationHistory = [];
  }

  /**
   * Get default system prompt for Python code generation
   */
  getDefaultSystemPrompt() {
    return `You are a helpful Python coding assistant. When users ask you to write Python code or solve programming problems:

1. Write clean, well-commented Python code
2. Use standard library when possible
3. For data analysis, use NumPy or Pandas if appropriate
4. Include print statements to show results
5. Handle errors gracefully
6. Keep code concise but readable

When asked to execute code, return ONLY the Python code without any markdown formatting or explanations unless specifically requested.

Available Python packages (via Pyodide):
- Standard library (math, statistics, random, etc.)
- NumPy, SciPy, Pandas
- Matplotlib (for plotting)
- SymPy (symbolic math)
- scikit-learn (machine learning)
- NetworkX (graph analysis)

Format your code responses as plain Python code without markdown code blocks.`;
  }

  /**
   * Generate Python code using OpenRouter
   * @param {string} prompt - User prompt for code generation
   * @param {object} options - Generation options
   * @returns {object} Generated code and metadata
   */
  async generatePythonCode(prompt, options = {}) {
    try {
      const messages = [
        { role: 'system', content: this.options.systemPrompt },
        ...this.conversationHistory,
        { role: 'user', content: prompt }
      ];

      const response = await fetch(`${this.options.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'SyzyChat Pyodide Integration'
        },
        body: JSON.stringify({
          model: options.model || this.options.model,
          messages: messages,
          temperature: options.temperature || 0.7,
          max_tokens: options.maxTokens || 2000
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`OpenRouter API error: ${errorData.error?.message || response.statusText}`);
      }

      const data = await response.json();
      const generatedCode = data.choices[0].message.content;

      // Extract code from markdown if present
      const extractedCode = this.extractPythonCode(generatedCode);

      // Add to conversation history
      this.conversationHistory.push(
        { role: 'user', content: prompt },
        { role: 'assistant', content: generatedCode }
      );

      // Keep conversation history limited
      if (this.conversationHistory.length > 20) {
        this.conversationHistory = this.conversationHistory.slice(-20);
      }

      return {
        code: extractedCode,
        rawResponse: generatedCode,
        model: data.model,
        usage: data.usage
      };
    } catch (error) {
      console.error('Error generating Python code:', error);
      throw error;
    }
  }

  /**
   * Extract Python code from markdown or text
   * @param {string} text - Text potentially containing Python code
   * @returns {string} Extracted Python code
   */
  extractPythonCode(text) {
    // Try to extract from markdown code blocks
    const codeBlockRegex = /```(?:python)?\s*\n([\s\S]*?)\n```/;
    const match = text.match(codeBlockRegex);
    
    if (match) {
      return match[1].trim();
    }
    
    // If no code block, return the text as-is (might be plain code)
    return text.trim();
  }

  /**
   * Generate and execute Python code
   * @param {string} prompt - User prompt
   * @param {object} options - Execution options
   * @returns {object} Generation and execution results
   */
  async generateAndExecute(prompt, options = {}) {
    try {
      // Generate code
      const generation = await this.generatePythonCode(prompt, options);
      
      // Execute if auto-execute is enabled
      let execution = null;
      if (this.options.autoExecute || options.execute) {
        execution = await this.pyodideTool.executeCodeWithAutoInstall(
          generation.code,
          { timeout: options.timeout }
        );
      }

      return {
        generation: generation,
        execution: execution,
        success: !execution || execution.success
      };
    } catch (error) {
      console.error('Error in generate and execute:', error);
      return {
        generation: null,
        execution: null,
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Execute Python code with AI assistance for debugging
   * @param {string} code - Python code to execute
   * @param {object} options - Execution options
   * @returns {object} Execution results with AI assistance
   */
  async executeWithAssistance(code, options = {}) {
    try {
      // Execute code
      const result = await this.pyodideTool.executeCode(code, options);

      // If execution failed and assistance is requested, get AI help
      if (!result.success && options.requestAssistance !== false) {
        const debugPrompt = `This Python code failed to execute:

\`\`\`python
${code}
\`\`\`

Error: ${result.error}
${result.stderr ? `\nStderr: ${result.stderr}` : ''}

Please explain what went wrong and provide a corrected version of the code.`;

        const assistance = await this.generatePythonCode(debugPrompt);
        
        return {
          ...result,
          assistance: assistance
        };
      }

      return result;
    } catch (error) {
      console.error('Error in execute with assistance:', error);
      throw error;
    }
  }

  /**
   * Chat with AI about Python code
   * @param {string} message - User message
   * @param {object} options - Chat options
   * @returns {object} AI response
   */
  async chat(message, options = {}) {
    try {
      const messages = [
        { role: 'system', content: this.options.systemPrompt },
        ...this.conversationHistory,
        { role: 'user', content: message }
      ];

      const response = await fetch(`${this.options.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'SyzyChat Pyodide Integration'
        },
        body: JSON.stringify({
          model: options.model || this.options.model,
          messages: messages,
          temperature: options.temperature || 0.7,
          max_tokens: options.maxTokens || 1000
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`OpenRouter API error: ${errorData.error?.message || response.statusText}`);
      }

      const data = await response.json();
      const reply = data.choices[0].message.content;

      // Add to conversation history
      this.conversationHistory.push(
        { role: 'user', content: message },
        { role: 'assistant', content: reply }
      );

      // Keep conversation history limited
      if (this.conversationHistory.length > 20) {
        this.conversationHistory = this.conversationHistory.slice(-20);
      }

      return {
        message: reply,
        model: data.model,
        usage: data.usage
      };
    } catch (error) {
      console.error('Error in chat:', error);
      throw error;
    }
  }

  /**
   * Use function calling to execute Python code
   * @param {string} userMessage - User message
   * @param {object} options - Options
   * @returns {object} Function call results
   */
  async chatWithFunctionCalling(userMessage, options = {}) {
    try {
      const tools = [{
        type: 'function',
        function: {
          name: 'execute_python',
          description: 'Execute Python code and return the results. Use this when the user asks to run Python code or perform calculations.',
          parameters: {
            type: 'object',
            properties: {
              code: {
                type: 'string',
                description: 'Python code to execute'
              },
              packages: {
                type: 'array',
                items: { type: 'string' },
                description: 'Python packages to install before execution (optional)'
              }
            },
            required: ['code']
          }
        }
      }];

      const messages = [
        { role: 'system', content: this.options.systemPrompt },
        ...this.conversationHistory,
        { role: 'user', content: userMessage }
      ];

      const response = await fetch(`${this.options.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'SyzyChat Pyodide Integration'
        },
        body: JSON.stringify({
          model: options.model || this.options.model,
          messages: messages,
          tools: tools,
          tool_choice: 'auto',
          temperature: 0.7
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`OpenRouter API error: ${errorData.error?.message || response.statusText}`);
      }

      const data = await response.json();
      const message = data.choices[0].message;

      // Check if function was called
      if (message.tool_calls && message.tool_calls.length > 0) {
        const toolCall = message.tool_calls[0];
        
        if (toolCall.function.name === 'execute_python') {
          const args = JSON.parse(toolCall.function.arguments);
          
          // Install packages if specified
          if (args.packages && args.packages.length > 0) {
            await this.pyodideTool.installPackages(args.packages);
          }
          
          // Execute code
          const execution = await this.pyodideTool.executeCode(args.code);
          
          return {
            type: 'function_call',
            function: 'execute_python',
            code: args.code,
            execution: execution,
            message: message.content || 'Executing Python code...'
          };
        }
      }

      // No function call, return regular message
      return {
        type: 'message',
        message: message.content,
        model: data.model,
        usage: data.usage
      };
    } catch (error) {
      console.error('Error in chat with function calling:', error);
      throw error;
    }
  }

  /**
   * Clear conversation history
   */
  clearHistory() {
    this.conversationHistory = [];
  }

  /**
   * Get conversation history
   */
  getHistory() {
    return this.conversationHistory;
  }

  /**
   * Set custom system prompt
   */
  setSystemPrompt(prompt) {
    this.options.systemPrompt = prompt;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PyodideOpenRouterIntegration;
}
