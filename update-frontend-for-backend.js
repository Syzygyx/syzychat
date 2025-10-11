#!/usr/bin/env node

// Script to update frontend to use secure backend
// Usage: node update-frontend-for-backend.js YOUR_APP_RUNNER_URL

const fs = require('fs');
const path = require('path');

const appRunnerUrl = process.argv[2];

if (!appRunnerUrl) {
    console.error('Usage: node update-frontend-for-backend.js YOUR_APP_RUNNER_URL');
    console.error('Example: node update-frontend-for-backend.js https://abc123.us-east-1.awsapprunner.com');
    process.exit(1);
}

console.log('Updating frontend to use secure backend...');
console.log('Backend URL:', appRunnerUrl);

// Update config.js
const configPath = path.join(__dirname, 'config.js');
let configContent = fs.readFileSync(configPath, 'utf8');

configContent = configContent.replace(
    "openRouterApiKey: 'OPENROUTER_API_KEY_PLACEHOLDER',",
    `openRouterApiKey: null, // No longer needed - using secure backend
    backendUrl: '${appRunnerUrl}',`
);

fs.writeFileSync(configPath, configContent);
console.log('✅ Updated config.js');

// Update chat.html
const chatPath = path.join(__dirname, 'chat.html');
let chatContent = fs.readFileSync(chatPath, 'utf8');

// Update SyzyChat initialization
chatContent = chatContent.replace(
    /openRouterApiKey: localStorage\.getItem\('openrouter_api_key'\) \|\|[\s\S]*?null/,
    `backendUrl: window.SYZYCHAT_CONFIG?.backendUrl || '${appRunnerUrl}'`
);

// Update the sendToOpenRouter function to use backend
const backendApiCall = `
      const response = await fetch('${appRunnerUrl}/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message,
          model: options.model || 'openai/gpt-3.5-turbo',
          maxTokens: options.maxTokens || 1000
        })
      });`;

chatContent = chatContent.replace(
    /const response = await fetch\('https:\/\/openrouter\.ai\/api\/v1\/chat\/completions',[\s\S]*?}\);/,
    backendApiCall
);

fs.writeFileSync(chatPath, chatContent);
console.log('✅ Updated chat.html');

console.log('\n🎉 Frontend updated successfully!');
console.log('\nNext steps:');
console.log('1. Commit and push these changes');
console.log('2. Test the chat with the secure backend');
console.log('3. Remove any remaining API key references if needed');
console.log('\nYour chat now uses a secure backend! 🔒');