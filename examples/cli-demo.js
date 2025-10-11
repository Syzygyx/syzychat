#!/usr/bin/env node

/**
 * Interactive CLI demo for SyzyChat
 * This demonstrates the command-line interface for the chat
 */

import { SyzyChat } from '../src/index.js';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: 'You: '
});

let chat;
let isRunning = false;

async function initialize() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║         SyzyChat - Google Docs Integration Demo       ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  chat = new SyzyChat({
    credentials: {
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/oauth2callback'
    }
  });

  await chat.initialize();

  console.log('Welcome to SyzyChat!\n');
  
  if (!process.env.GOOGLE_CLIENT_ID) {
    console.log('⚠️  Notice: Google OAuth credentials not configured.');
    console.log('To use Google Docs features, set these environment variables:');
    console.log('  - GOOGLE_CLIENT_ID');
    console.log('  - GOOGLE_CLIENT_SECRET');
    console.log('  - GOOGLE_REDIRECT_URI (optional)\n');
    console.log('Running in demo mode - commands will be parsed but not executed.\n');
  }

  console.log('Type "help" to see available commands.');
  console.log('Type "exit" or "quit" to exit.\n');

  isRunning = true;
  rl.prompt();
}

rl.on('line', async (input) => {
  if (!isRunning) return;

  const trimmed = input.trim();

  if (!trimmed) {
    rl.prompt();
    return;
  }

  if (trimmed.toLowerCase() === 'exit' || trimmed.toLowerCase() === 'quit') {
    console.log('\nGoodbye! 👋\n');
    rl.close();
    process.exit(0);
  }

  try {
    let response;
    
    if (chat.isAuth()) {
      response = await chat.sendMessage(trimmed);
    } else {
      // Demo mode - just parse commands
      const parser = chat.chatHandler?.parser || new (await import('../src/utils/commandParser.js')).CommandParser();
      const command = parser.parse(trimmed);
      
      if (command.action === 'help') {
        response = { success: true, message: parser.getHelpText() };
      } else if (command.action === 'unknown') {
        response = { 
          success: false, 
          message: "❓ Command not recognized. Type 'help' for available commands." 
        };
      } else {
        response = {
          success: true,
          message: `✅ Command parsed: ${command.action}\n📋 Parameters: ${JSON.stringify(command.params, null, 2)}\n\n⚠️  Note: Running in demo mode. To execute commands, configure Google OAuth credentials.`
        };
      }
    }

    console.log(`\nAssistant: ${response.message}\n`);
  } catch (error) {
    console.error(`\n❌ Error: ${error.message}\n`);
  }

  rl.prompt();
});

rl.on('close', () => {
  if (isRunning) {
    console.log('\nGoodbye! 👋\n');
    process.exit(0);
  }
});

// Handle errors
process.on('unhandledRejection', (error) => {
  console.error('Unhandled error:', error);
  process.exit(1);
});

// Start the CLI
initialize().catch((error) => {
  console.error('Failed to initialize:', error);
  process.exit(1);
});
