/**
 * SyzyChat
 * Main chat interface with Pyodide tool integration
 */

import { OpenRouterClient } from './openrouter-client.js';
import { PyodideTool } from './pyodide-tool.js';

export class SyzyChat {
  constructor(apiKey, options = {}) {
    this.client = new OpenRouterClient(apiKey, options);
    this.pyodideTool = new PyodideTool();
    this.messages = [];
    this.tools = [PyodideTool.getToolDefinition()];
    this.maxIterations = options.maxIterations || 10;
  }

  /**
   * Add a user message
   */
  addUserMessage(content) {
    this.messages.push({
      role: 'user',
      content: content
    });
  }

  /**
   * Add an assistant message
   */
  addAssistantMessage(content) {
    this.messages.push({
      role: 'assistant',
      content: content
    });
  }

  /**
   * Add a tool result message
   */
  addToolMessage(toolCallId, content) {
    this.messages.push({
      role: 'tool',
      tool_call_id: toolCallId,
      content: content
    });
  }

  /**
   * Handle tool calls
   */
  async handleToolCalls(toolCalls) {
    const results = [];

    for (const toolCall of toolCalls) {
      if (toolCall.function.name === 'execute_python') {
        try {
          const args = JSON.parse(toolCall.function.arguments);
          const result = await this.pyodideTool.executeCode(args.code);
          
          let content;
          if (result.error) {
            content = `Error executing Python code:\n${result.error}`;
          } else {
            content = `Execution successful.\nOutput: ${result.output}\nResult: ${result.result}`;
          }

          results.push({
            toolCallId: toolCall.id,
            content: content
          });
        } catch (error) {
          results.push({
            toolCallId: toolCall.id,
            content: `Error: ${error.message}`
          });
        }
      }
    }

    return results;
  }

  /**
   * Send a message and get response
   * @param {string} userMessage - The user's message
   * @param {Function} onUpdate - Callback for updates (optional)
   */
  async sendMessage(userMessage, onUpdate = null) {
    this.addUserMessage(userMessage);

    let iterations = 0;
    while (iterations < this.maxIterations) {
      iterations++;

      // Call OpenRouter API
      const response = await this.client.chat(this.messages, this.tools);
      const choice = response.choices[0];
      const message = choice.message;

      // Add assistant message
      if (message.content) {
        this.addAssistantMessage(message.content);
        if (onUpdate) {
          onUpdate({
            type: 'assistant_message',
            content: message.content
          });
        }
      }

      // Check for tool calls
      if (message.tool_calls && message.tool_calls.length > 0) {
        // Add the assistant message with tool calls
        this.messages.push(message);

        if (onUpdate) {
          onUpdate({
            type: 'tool_calls',
            toolCalls: message.tool_calls
          });
        }

        // Execute tool calls
        const toolResults = await this.handleToolCalls(message.tool_calls);

        // Add tool results to messages
        for (const result of toolResults) {
          this.addToolMessage(result.toolCallId, result.content);
          if (onUpdate) {
            onUpdate({
              type: 'tool_result',
              toolCallId: result.toolCallId,
              content: result.content
            });
          }
        }

        // Continue the loop to get the final response
        continue;
      }

      // No more tool calls, we're done
      if (choice.finish_reason === 'stop') {
        break;
      }
    }

    return this.messages[this.messages.length - 1];
  }

  /**
   * Clear conversation history
   */
  clearHistory() {
    this.messages = [];
  }

  /**
   * Get conversation history
   */
  getHistory() {
    return [...this.messages];
  }

  /**
   * Initialize Pyodide (preload for faster execution)
   */
  async initializePyodide() {
    return await this.pyodideTool.initialize();
  }
}
