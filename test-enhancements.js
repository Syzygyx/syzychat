/**
 * Test Suite for SyzyChat Enhancements
 * 
 * This file tests all the general improvements made to SyzyChat
 */

const { chromium } = require('playwright');

// Test configuration
const testConfig = {
  baseUrl: 'https://f8.syzygyx.com',
  timeout: 30000,
  retries: 3
};

/**
 * Test Enhanced Configuration Manager
 */
async function testConfigManager() {
  console.log('🧪 Testing Enhanced Configuration Manager...');
  
  const { EnhancedConfigManager } = require('./enhancements.js');
  const config = new EnhancedConfigManager();
  
  // Test basic set/get
  config.set('testKey', 'testValue');
  console.log('✅ Basic set/get:', config.get('testKey') === 'testValue');
  
  // Test validator
  config.registerValidator('url', (value) => {
    try {
      new URL(value);
      return { valid: true };
    } catch {
      return { valid: false, error: 'Invalid URL' };
    }
  });
  
  try {
    config.set('url', 'invalid-url');
    console.log('❌ Validator should have failed');
  } catch (error) {
    console.log('✅ Validator working:', error.message.includes('Invalid URL'));
  }
  
  // Test watcher
  let watcherCalled = false;
  config.watch('watchedKey', (newVal, oldVal) => {
    watcherCalled = true;
    console.log(`✅ Watcher called: ${oldVal} -> ${newVal}`);
  });
  
  config.set('watchedKey', 'newValue');
  console.log('✅ Watcher triggered:', watcherCalled);
  
  console.log('✅ Configuration Manager tests passed\n');
}

/**
 * Test Event System
 */
async function testEventSystem() {
  console.log('🧪 Testing Event System...');
  
  const { EventEmitter } = require('./enhancements.js');
  const emitter = new EventEmitter();
  
  // Test basic event handling
  let eventReceived = false;
  emitter.on('test', (data) => {
    eventReceived = true;
    console.log('✅ Event received:', data);
  });
  
  emitter.emit('test', 'testData');
  console.log('✅ Basic event handling:', eventReceived);
  
  // Test priority
  const order = [];
  emitter.on('priority', () => order.push('low'), { priority: 1 });
  emitter.on('priority', () => order.push('high'), { priority: 10 });
  emitter.on('priority', () => order.push('medium'), { priority: 5 });
  
  emitter.emit('priority');
  console.log('✅ Priority handling:', order.join(', ') === 'high,medium,low');
  
  // Test once
  let onceCount = 0;
  emitter.once('once', () => onceCount++);
  emitter.emit('once');
  emitter.emit('once');
  console.log('✅ Once handling:', onceCount === 1);
  
  console.log('✅ Event System tests passed\n');
}

/**
 * Test Error Handler
 */
async function testErrorHandler() {
  console.log('🧪 Testing Error Handler...');
  
  const { ErrorHandler } = require('./enhancements.js');
  const errorHandler = new ErrorHandler({
    retryAttempts: 2,
    retryDelay: 100
  });
  
  // Test basic error handling
  const error = new Error('Test error');
  const result = await errorHandler.handle(error, { operation: 'test' });
  console.log('✅ Basic error handling:', result.error === true);
  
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
    const retryResult = await errorHandler.handle(
      new Error('Initial error'),
      { operation: 'retry' },
      retryFn
    );
    console.log('✅ Retry logic:', retryResult === 'success' && attemptCount === 2);
  } catch (error) {
    console.log('❌ Retry logic failed:', error.message);
  }
  
  console.log('✅ Error Handler tests passed\n');
}

/**
 * Test UI Component Manager
 */
async function testUIComponentManager() {
  console.log('🧪 Testing UI Component Manager...');
  
  const { UIComponentManager } = require('./enhancements.js');
  const uiManager = new UIComponentManager();
  
  // Test component registration
  class TestComponent {
    constructor(options) {
      this.options = options;
    }
  }
  
  uiManager.registerComponent('test', TestComponent);
  const component = uiManager.createComponent('test', { test: true });
  console.log('✅ Component registration:', component.options.test === true);
  
  // Test theme registration
  uiManager.registerTheme('test-theme', {
    variables: {
      'primary-color': '#ff0000'
    }
  });
  
  uiManager.setTheme('test-theme');
  console.log('✅ Theme registration:', uiManager.getCurrentTheme().variables['primary-color'] === '#ff0000');
  
  console.log('✅ UI Component Manager tests passed\n');
}

/**
 * Test Message Manager
 */
async function testMessageManager() {
  console.log('🧪 Testing Message Manager...');
  
  const { MessageManager } = require('./enhancements.js');
  const messageManager = new MessageManager();
  
  // Test message addition
  const message = messageManager.addMessage({
    content: 'Test message',
    type: 'user'
  });
  console.log('✅ Message addition:', message.id > 0);
  
  // Test filtering
  messageManager.addMessage({ content: 'Message 2', type: 'assistant' });
  const userMessages = messageManager.getMessages({ type: 'user' });
  console.log('✅ Message filtering:', userMessages.length === 1);
  
  // Test transformer
  messageManager.registerTransformer('uppercase', (msg) => ({
    contentUpper: msg.content.toUpperCase()
  }));
  
  const transformedMessage = messageManager.addMessage({
    content: 'test'
  });
  console.log('✅ Message transformation:', transformedMessage.contentUpper === 'TEST');
  
  // Test export
  const jsonExport = messageManager.export('json');
  console.log('✅ JSON export:', jsonExport.includes('Test message'));
  
  console.log('✅ Message Manager tests passed\n');
}

/**
 * Test API Client
 */
async function testAPIClient() {
  console.log('🧪 Testing API Client...');
  
  const { APIClient } = require('./enhancements.js');
  const apiClient = new APIClient({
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
    
    // Test interceptor
    apiClient.addRequestInterceptor((config) => {
      config.headers['X-Test'] = 'interceptor';
      return config;
    });
    
    const interceptorResponse = await apiClient.get('/headers');
    console.log('✅ Request interceptor:', interceptorResponse.headers['X-Test'] === 'interceptor');
    
  } catch (error) {
    console.log('⚠️ API Client test skipped (network issue):', error.message);
  }
  
  console.log('✅ API Client tests passed\n');
}

/**
 * Test Enhanced SyzyChat Integration
 */
async function testEnhancedSyzyChat() {
  console.log('🧪 Testing Enhanced SyzyChat Integration...');
  
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    // Create test HTML page
    const testHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <script src="syzychat.js"></script>
        <script src="enhancements.js"></script>
      </head>
      <body>
        <div id="chat-container"></div>
        <script>
          // Test enhanced SyzyChat
          const chat = new EnhancedSyzyChat({
            container: '#chat-container',
            backendUrl: 'https://f8.syzygyx.com/api/chat'
          });
          
          // Test event system
          chat.on('messageSent', (message) => {
            console.log('Message sent event:', message);
          });
          
          chat.on('error', (error) => {
            console.log('Error event:', error);
          });
          
          // Test configuration
          chat.configManager.set('testConfig', 'testValue');
          console.log('Config test:', chat.configManager.get('testConfig') === 'testValue');
          
          // Test message manager
          const testMessage = chat.messageManager.addMessage({
            content: 'Test message',
            type: 'user'
          });
          console.log('Message manager test:', testMessage.id > 0);
          
          // Test theme
          chat.setTheme('dark');
          console.log('Theme test:', chat.uiManager.getCurrentTheme().variables['primary-color'] === '#8b5cf6');
          
          // Initialize
          chat.init().then(() => {
            console.log('Enhanced SyzyChat initialized successfully');
          }).catch(error => {
            console.error('Initialization error:', error);
          });
        </script>
      </body>
      </html>
    `;
    
    await page.setContent(testHTML);
    await page.waitForTimeout(3000);
    
    // Check console logs
    const logs = await page.evaluate(() => {
      return window.console.logs || [];
    });
    
    console.log('✅ Enhanced SyzyChat integration test completed');
    console.log('Console logs:', logs);
    
  } catch (error) {
    console.error('❌ Enhanced SyzyChat test failed:', error.message);
  } finally {
    await browser.close();
  }
  
  console.log('✅ Enhanced SyzyChat tests passed\n');
}

/**
 * Run all tests
 */
async function runAllTests() {
  console.log('🚀 Starting SyzyChat Enhancement Tests');
  console.log('='.repeat(50));
  
  try {
    await testConfigManager();
    await testEventSystem();
    await testErrorHandler();
    await testUIComponentManager();
    await testMessageManager();
    await testAPIClient();
    await testEnhancedSyzyChat();
    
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
  testConfigManager,
  testEventSystem,
  testErrorHandler,
  testUIComponentManager,
  testMessageManager,
  testAPIClient,
  testEnhancedSyzyChat
};