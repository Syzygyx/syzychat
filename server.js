#!/usr/bin/env node

/**
 * Simple static file server for testing the web demo
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Serve src directory for module imports
app.use('/src', express.static(path.join(__dirname, 'src')));

// Serve node_modules for any external dependencies
app.use('/node_modules', express.static(path.join(__dirname, 'node_modules')));

// Main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// OAuth callback endpoint (placeholder)
app.get('/oauth2callback', (req, res) => {
  const code = req.query.code;
  if (code) {
    res.send(`
      <html>
        <head><title>OAuth Callback</title></head>
        <body style="font-family: sans-serif; padding: 40px; text-align: center;">
          <h1>✅ Authorization Successful</h1>
          <p>Authorization code received: <code>${code}</code></p>
          <p>In a production app, this code would be used to get access tokens.</p>
          <p><a href="/">Return to SyzyChat</a></p>
        </body>
      </html>
    `);
  } else {
    res.send(`
      <html>
        <head><title>OAuth Callback</title></head>
        <body style="font-family: sans-serif; padding: 40px; text-align: center;">
          <h1>❌ No Authorization Code</h1>
          <p><a href="/">Return to SyzyChat</a></p>
        </body>
      </html>
    `);
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════╗
║         SyzyChat Web Demo Server                      ║
╚════════════════════════════════════════════════════════╝

Server running at: http://localhost:${PORT}

Available endpoints:
  • Main demo: http://localhost:${PORT}/
  • OAuth callback: http://localhost:${PORT}/oauth2callback

Press Ctrl+C to stop the server.
  `);
});
