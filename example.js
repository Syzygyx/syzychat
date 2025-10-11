/**
 * Example usage of SyzyChat library
 * 
 * This example demonstrates how to use SyzyChat programmatically
 * without the UI interface.
 */

import { SyzyChat } from './src/index.js';

// Get API key from environment or command line
const API_KEY = process.env.OPENROUTER_API_KEY || 'your-api-key-here';

async function main() {
  console.log('🌟 SyzyChat Example\n');

  // Initialize SyzyChat
  const chat = new SyzyChat(API_KEY, {
    model: 'openai/gpt-4-turbo-preview'
  });

  console.log('Initializing Pyodide...');
  await chat.initializePyodide();
  console.log('✓ Pyodide ready!\n');

  // Example 1: Simple calculation
  console.log('Example 1: Mathematical calculation');
  console.log('User: What is 2^100?\n');
  
  await chat.sendMessage('What is 2 to the power of 100?', (update) => {
    if (update.type === 'assistant_message') {
      console.log('Assistant:', update.content, '\n');
    } else if (update.type === 'tool_calls') {
      const args = JSON.parse(update.toolCalls[0].function.arguments);
      console.log('🐍 Executing Python:', args.code);
    } else if (update.type === 'tool_result') {
      console.log('✓ Result:', update.content, '\n');
    }
  });

  // Example 2: Data analysis
  console.log('\nExample 2: Data analysis');
  console.log('User: Calculate the mean of [10, 20, 30, 40, 50]\n');
  
  await chat.sendMessage('Calculate the mean of the numbers [10, 20, 30, 40, 50]', (update) => {
    if (update.type === 'assistant_message') {
      console.log('Assistant:', update.content, '\n');
    } else if (update.type === 'tool_calls') {
      const args = JSON.parse(update.toolCalls[0].function.arguments);
      console.log('🐍 Executing Python:', args.code);
    } else if (update.type === 'tool_result') {
      console.log('✓ Result:', update.content, '\n');
    }
  });

  // Example 3: List generation
  console.log('\nExample 3: Generate prime numbers');
  console.log('User: Generate prime numbers up to 50\n');
  
  await chat.sendMessage('Generate all prime numbers up to 50', (update) => {
    if (update.type === 'assistant_message') {
      console.log('Assistant:', update.content, '\n');
    } else if (update.type === 'tool_calls') {
      const args = JSON.parse(update.toolCalls[0].function.arguments);
      console.log('🐍 Executing Python:', args.code);
    } else if (update.type === 'tool_result') {
      console.log('✓ Result:', update.content, '\n');
    }
  });

  console.log('\n✨ Examples completed!');
  console.log('\nConversation history has', chat.getHistory().length, 'messages');
}

// Run if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error('Error:', error);
    process.exit(1);
  });
}

export { main };
