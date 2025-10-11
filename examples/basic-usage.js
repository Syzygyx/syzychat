/**
 * Basic usage example for SyzyChat
 */

import { SyzyChat } from '../src/index.js';

async function basicExample() {
  console.log('=== SyzyChat Basic Example ===\n');

  // Initialize SyzyChat
  const chat = new SyzyChat({
    credentials: {
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/oauth2callback'
    }
  });

  await chat.initialize();

  // Get authentication URL
  console.log('Step 1: Authenticate');
  const { authUrl } = await chat.authenticate();
  console.log('Visit this URL to authenticate:', authUrl);
  console.log('\nAfter authenticating, you will receive a code.');
  console.log('In a real app, use that code: await chat.authenticate(code)\n');

  // For demo purposes, we'll simulate having credentials
  // In production, you would get these from the OAuth flow
  console.log('Step 2: Set credentials (simulated)');
  console.log('In production, obtain tokens from OAuth2 flow\n');

  // Uncomment the following lines when you have actual credentials:
  /*
  chat.setCredentials({
    access_token: 'your_access_token',
    refresh_token: 'your_refresh_token',
    token_type: 'Bearer',
    expiry_date: Date.now() + 3600000
  });

  // Now you can send messages
  console.log('Step 3: Send messages');
  
  // Get help
  let response = await chat.sendMessage('help');
  console.log('Response:', response.message);
  console.log('');

  // Create a document
  response = await chat.sendMessage('Create a Google Doc titled "My First Doc"');
  console.log('Response:', response.message);
  console.log('');

  // List documents
  response = await chat.sendMessage('List all Google Docs');
  console.log('Response:', response.message);
  console.log('');

  // View a document
  response = await chat.sendMessage('Show Google Doc "My First Doc"');
  console.log('Response:', response.message);
  console.log('');

  // Update a document
  response = await chat.sendMessage('Update Google Doc "My First Doc" with "This is my first document content!"');
  console.log('Response:', response.message);
  console.log('');

  // Search for documents
  response = await chat.sendMessage('Search Google Docs "First"');
  console.log('Response:', response.message);
  */

  console.log('=== Example Complete ===');
  console.log('\nNote: To run this example with real Google Docs:');
  console.log('1. Set up Google OAuth2 credentials');
  console.log('2. Set environment variables: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET');
  console.log('3. Complete the OAuth flow to get tokens');
  console.log('4. Uncomment the code section above');
}

// Run the example
basicExample().catch(console.error);
