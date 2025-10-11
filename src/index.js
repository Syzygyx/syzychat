/**
 * SyzyChat - Main entry point
 * A chat library with integrated Google Docs functionality
 */

export { SyzyChat } from './syzychat.js';
export { GoogleAuth } from './auth/googleAuth.js';
export { GoogleDocsAPI } from './api/googleDocsAPI.js';
export { ChatHandler } from './components/chatHandler.js';
export { GoldenLayoutManager } from './components/goldenLayoutManager.js';
export { CommandParser } from './utils/commandParser.js';

// Default export
export { SyzyChat as default } from './syzychat.js';
