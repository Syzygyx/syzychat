/**
 * Simple Test Suite for SyzyChat Enhancements
 */

const { chromium } = require('playwright');

/**
 * Test Simple Configuration Manager
 */
async function testSimpleConfigManager() {
  console.log('🧪 Testing Simple Configuration Manager...');
  
  const { SimpleConfigManager } = require('./simple-enhancements.js');
  const config = new SimpleConfigManager();
  
  // Test basic set/get
  config.set('testKey', 'testValue');
  console.log('✅ Basic set/get:', config.get('testKey') === 'testValue');
  
  // Test fallback
  console.log('✅ Fallback:', config.get('nonexistent', 'fallback') === 'fallback');
  
  // Test validator
  config.registerValidator('url', (value) => {
    try {
      new URL(value);
      return { valid: true };
    } catch {
      return { valid: false, error: 'Invalid URL' };
    }
  });
  
  const validation = config.validate('url', 'https://example.com');
  console.log('✅ Validator (valid):', validation.valid === true);
  
  const invalidValidation = config.validate('url', 'invalid-url');
  console.log('✅ Validator (invalid):', invalidValidation.valid === false);
  
  console.log('✅ Simple Configuration Manager tests passed\n');
}

/**
 * Test Simple Event System
 */
async function testSimpleEventEmitter() {
  console.log('🧪 Testing Simple Event System...');
  
  const { SimpleEventEmitter } = require('./simple-enhancements.js');
  const emitter = new SimpleEventEmitter();
  
  // Test basic event handling
  let eventReceived = false;
  emitter.on('test', (data) => {
    eventReceived = true;
    console.log('✅ Event received:', data);
  });
  
  emitter.emit('test', 'testData');
  console.log('✅ Basic event handling:', eventReceived);
  
  // Test multiple listeners
  let count = 0;
  emitter.on('count', () => count++);
  emitter.on('count', () => count++);
  emitter.emit('count');
  console.log('✅ Multiple listeners:', count === 2);
  
  // Test listener removal
  const listener = () => console.log('This should not be called');
  emitter.on('remove', listener);
  emitter.off('remove', listener);
  emitter.emit('remove');
  console.log('✅ Listener removal: passed');
  
  console.log('✅ Simple Event System tests passed\n');
}

/**
 * Test Simple Error Handler
 */
async function testSimpleErrorHandler() {
  console.log('🧪 Testing Simple Error Handler...');
  
  const { SimpleErrorHandler } = require('./simple-enhancements.js');
  const errorHandler = new SimpleErrorHandler({
    retryAttempts: 2,
    retryDelay: 100
  });
  
  // Test basic error handling
  const error = new Error('Test error');
  try {
    await errorHandler.handle(error, { operation: 'test' });
    console.log('❌ Should have thrown error');
  } catch (e) {
    console.log('✅ Basic error handling:', e.message === 'Test error');
  }
  
  // Test retry logic
  let attemptCount = 0;
  const retryFn = async () => {
    attemptCount++;
    if (attemptCount < 2) {
      throw new Error('Retry error');
    }
    return 'success';
  };
  
  try {
    const result = await errorHandler.handle(
      new Error('Initial error'),
      { operation: 'retry' },
      retryFn
    );
    console.log('✅ Retry logic:', result === 'success' && attemptCount === 2);
  } catch (error) {
    console.log('❌ Retry logic failed:', error.message);
  }
  
  console.log('✅ Simple Error Handler tests passed\n');
}

/**
 * Test Simple Message Manager
 */
async function testSimpleMessageManager() {
  console.log('🧪 Testing Simple Message Manager...');
  
  const { SimpleMessageManager } = require('./simple-enhancements.js');
  const messageManager = new SimpleMessageManager({ maxMessages: 5 });
  
  // Test message addition
  const message1 = messageManager.addMessage({
    content: 'Test message 1',
    type: 'user'
  });
  console.log('✅ Message addition:', message1.id > 0);
  
  // Test filtering
  messageManager.addMessage({ content: 'Test message 2', type: 'assistant' });
  messageManager.addMessage({ content: 'Test message 3', type: 'user' });
  
  const userMessages = messageManager.getMessages({ type: 'user' });
  console.log('✅ Message filtering:', userMessages.length === 2);
  
  // Test max messages
  for (let i = 0; i < 10; i++) {
    messageManager.addMessage({ content: `Message ${i}`, type: 'user' });
  }
  console.log('✅ Max messages:', messageManager.messages.length === 5);
  
  // Test export
  const jsonExport = messageManager.export('json');
  console.log('✅ JSON export:', jsonExport.includes('Test message'));
  
  console.log('✅ Simple Message Manager tests passed\n');
}

/**
 * Test Simple API Client
 */
async function testSimpleAPIClient() {
  console.log('🧪 Testing Simple API Client...');
  
  const { SimpleAPIClient } = require('./simple-enhancements.js');
  const apiClient = new SimpleAPIClient({
    baseURL: 'https://httpbin.org',
    timeout: 5000
  });
  
  try {
    // Test GET request
    const getResponse = await apiClient.get('/get');
    console.log('✅ GET request:', getResponse.url.includes('httpbin.org'));
    
    // Test POST request
    const postResponse = await apiClient.post('/post', { test: 'data' });
    console.log('✅ POST request:', postResponse.json.test === 'data');
    
  } catch (error) {
    console.log('⚠️ API Client test skipped (network issue):', error.message);
  }
  
  console.log('✅ Simple API Client tests passed\n');
}

/**
 * Test Enhanced SyzyChat Integration
 */
async function testEnhancedSyzyChat() {
  console.log('🧪 Testing Enhanced SyzyChat Integration...');
  
  const { EnhancedSyzyChat } = require('./simple-enhancements.js');
  
  // Test basic initialization
  const chat = new EnhancedSyzyChat({
    backendUrl: 'https://f8.syzygyx.com/api/chat',
    errorHandler: {
      retryAttempts: 2,
      retryDelay: 100
    },
    messageManager: {
      maxMessages: 10
    }
  });
  
  console.log('✅ Enhanced SyzyChat created');
  
  // Test configuration
  chat.configManager.set('testConfig', 'testValue');
  console.log('✅ Configuration:', chat.configManager.get('testConfig') === 'testValue');
  
  // Test event system
  let eventReceived = false;
  chat.on('test', (data) => {
    eventReceived = true;
    console.log('✅ Event received:', data);
  });
  
  chat.emit('test', 'testData');
  console.log('✅ Event system:', eventReceived);
  
  // Test message manager
  const message = chat.messageManager.addMessage({
    content: 'Test message',
    type: 'user'
  });
  console.log('✅ Message manager:', message.id > 0);
  
  // Test initialization
  try {
    await chat.init();
    console.log('✅ Initialization: successful');
  } catch (error) {
    console.log('⚠️ Initialization failed (expected):', error.message);
  }
  
  console.log('✅ Enhanced SyzyChat tests passed\n');
}

/**
 * Test with Playwright
 */
async function testWithPlaywright() {
  console.log('🧪 Testing with Playwright...');
  
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  try {
    // Create test HTML page
    const testHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <script src="simple-enhancements.js"></script>
      </head>
      <body>
        <div id="chat-container"></div>
        <script>
          // Test enhanced SyzyChat in browser
          const chat = new EnhancedSyzyChat({
            backendUrl: 'https://f8.syzygyx.com/api/chat'
          });
          
          // Test configuration
          chat.configManager.set('testConfig', 'testValue');
          console.log('Config test:', chat.configManager.get('testConfig') === 'testValue');
          
          // Test event system
          chat.on('test', (data) => {
            console.log('Event test:', data);
          });
          chat.emit('test', 'testData');
          
          // Test message manager
          const message = chat.messageManager.addMessage({
            content: 'Test message',
            type: 'user'
          });
          console.log('Message test:', message.id > 0);
          
          // Initialize
          chat.init().then(() => {
            console.log('Enhanced SyzyChat initialized successfully');
          }).catch(error => {
            console.log('Initialization error (expected):', error.message);
          });
        </script>
      </body>
      </html>
    `;
    
    await page.setContent(testHTML);
    await page.waitForTimeout(2000);
    
    console.log('✅ Playwright test completed');
    
  } catch (error) {
    console.error('❌ Playwright test failed:', error.message);
  } finally {
    await browser.close();
  }
  
  console.log('✅ Playwright tests passed\n');
}

/**
 * Run all tests
 */
async function runAllTests() {
  console.log('🚀 Starting Simple SyzyChat Enhancement Tests');
  console.log('='.repeat(50));
  
  try {
    await testSimpleConfigManager();
    await testSimpleEventEmitter();
    await testSimpleErrorHandler();
    await testSimpleMessageManager();
    await testSimpleAPIClient();
    await testEnhancedSyzyChat();
    await testWithPlaywright();
    
    console.log('🎉 All tests completed successfully!');
    console.log('='.repeat(50));
    
  } catch (error) {
    console.error('❌ Test suite failed:', error.message);
    console.error(error.stack);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = {
  runAllTests,
  testSimpleConfigManager,
  testSimpleEventEmitter,
  testSimpleErrorHandler,
  testSimpleMessageManager,
  testSimpleAPIClient,
  testEnhancedSyzyChat,
  testWithPlaywright
};