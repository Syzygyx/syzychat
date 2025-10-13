#!/usr/bin/env node

// Script to set up local development with API key
// Usage: node setup-local.js YOUR_API_KEY

const fs = require('fs');
const path = require('path');

const apiKey = process.argv[2];

if (!apiKey) {
    console.error('Usage: node setup-local.js YOUR_API_KEY');
    console.error('Example: node setup-local.js sk-or-v1-...');
    process.exit(1);
}

const configPath = path.join(__dirname, 'config.js');

try {
    let configContent = fs.readFileSync(configPath, 'utf8');
    
    // Replace the placeholder with the actual API key
    configContent = configContent.replace('OPENROUTER_API_KEY_PLACEHOLDER', apiKey);
    
    fs.writeFileSync(configPath, configContent);
    
    console.log('✅ API key set successfully in config.js');
    console.log('You can now run the application locally with your API key');
} catch (error) {
    console.error('❌ Error setting API key:', error.message);
    process.exit(1);
}