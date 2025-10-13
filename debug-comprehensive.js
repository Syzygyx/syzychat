const { chromium } = require('playwright');

async function debugComprehensive() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🔍 Comprehensive Debug...');
  console.log('========================');
  
  try {
    console.log('\n🌐 Loading SyzyChat...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    await page.waitForTimeout(3000);
    
    // Check all the functions and properties
    const syzyChatInfo = await page.evaluate(() => {
      if (window.syzyChat) {
        return {
          hasSendMessage: typeof window.syzyChat.sendMessage === 'function',
          hasRenderMessages: typeof window.syzyChat.renderMessages === 'function',
          hasGetAIResponse: typeof window.syzyChat.getAIResponse === 'function',
          hasAddMessageToConversation: typeof window.syzyChat.addMessageToConversation === 'function',
          currentConversation: window.syzyChat.panelSystem?.currentConversation,
          conversations: window.syzyChat.panelSystem?.conversations?.size || 0,
          backendUrl: window.syzyChat.options?.backendUrl,
          methods: Object.getOwnPropertyNames(Object.getPrototypeOf(window.syzyChat))
        };
      }
      return { error: 'SyzyChat not available' };
    });
    
    console.log('SyzyChat Info:', syzyChatInfo);
    
    // Set up everything we need
    await page.evaluate(() => {
      if (window.syzyChat) {
        // Set the correct backend URL
        window.syzyChat.options.backendUrl = 'https://v57s4fpif5d6xm7cve3u7iywr40yggzp.lambda-url.us-east-1.on.aws/';
        console.log('Backend URL set to:', window.syzyChat.options.backendUrl);
        
        // Create a conversation if none exists
        if (!window.syzyChat.panelSystem.currentConversation) {
          const conversationId = 'test-conversation-' + Date.now();
          window.syzyChat.panelSystem.conversations.set(conversationId, {
            id: conversationId,
            name: 'Test Conversation',
            messages: [],
            createdAt: new Date().toISOString(),
            lastActivity: new Date().toISOString()
          });
          window.syzyChat.panelSystem.currentConversation = conversationId;
          console.log('Created conversation:', conversationId);
        }
        
        console.log('Current conversation:', window.syzyChat.panelSystem.currentConversation);
      }
    });
    
    // Monitor network requests
    const networkRequests = [];
    page.on('request', request => {
      if (request.url().includes('lambda-url.us-east-1.on.aws')) {
        networkRequests.push({
          type: 'request',
          url: request.url(),
          method: request.method(),
          postData: request.postData()
        });
        console.log('🌐 Lambda request:', request.url());
      }
    });
    
    page.on('response', response => {
      if (response.url().includes('lambda-url.us-east-1.on.aws')) {
        networkRequests.push({
          type: 'response',
          url: response.url(),
          status: response.status()
        });
        console.log('🌐 Lambda response:', response.status(), response.url());
      }
    });
    
    // Test step by step
    console.log('\n🧪 Testing step by step...');
    
    // Step 1: Test addMessageToConversation
    console.log('Step 1: Testing addMessageToConversation...');
    const addMessageResult = await page.evaluate(() => {
      if (window.syzyChat) {
        try {
          window.syzyChat.addMessageToConversation(
            window.syzyChat.panelSystem.currentConversation,
            'user',
            'Test message from step 1'
          );
          return { success: true };
        } catch (error) {
          return { success: false, error: error.message };
        }
      }
      return { success: false, error: 'SyzyChat not available' };
    });
    console.log('Add Message Result:', addMessageResult);
    
    // Step 2: Test renderMessages
    console.log('Step 2: Testing renderMessages...');
    const renderMessagesResult = await page.evaluate(() => {
      if (window.syzyChat) {
        try {
          window.syzyChat.renderMessages();
          return { success: true };
        } catch (error) {
          return { success: false, error: error.message };
        }
      }
      return { success: false, error: 'SyzyChat not available' };
    });
    console.log('Render Messages Result:', renderMessagesResult);
    
    // Step 3: Test getAIResponse
    console.log('Step 3: Testing getAIResponse...');
    const aiResponseResult = await page.evaluate(async () => {
      if (window.syzyChat) {
        try {
          const response = await window.syzyChat.getAIResponse('Test message from step 3');
          return { success: true, response: response };
        } catch (error) {
          return { success: false, error: error.message };
        }
      }
      return { success: false, error: 'SyzyChat not available' };
    });
    console.log('AI Response Result:', aiResponseResult);
    
    // Step 4: Test complete sendMessage flow
    console.log('Step 4: Testing complete sendMessage flow...');
    const sendMessageResult = await page.evaluate(async () => {
      if (window.syzyChat) {
        try {
          // Set the input value
          const input = document.getElementById('chat-input');
          if (input) {
            input.value = 'Test message from step 4';
            console.log('Input value set to:', input.value);
            
            // Call sendMessage with proper context
            console.log('Calling sendMessage with proper context...');
            await window.syzyChat.sendMessage.call(window.syzyChat);
            console.log('sendMessage completed');
            
            return { success: true };
          } else {
            return { success: false, error: 'Input not found' };
          }
        } catch (error) {
          console.error('sendMessage error:', error);
          return { success: false, error: error.message };
        }
      }
      return { success: false, error: 'SyzyChat not available' };
    });
    console.log('Send Message Result:', sendMessageResult);
    
    // Wait a bit for any async operations
    await page.waitForTimeout(3000);
    
    // Check for messages
    const messages = await page.evaluate(() => {
      const messageElements = document.querySelectorAll('.message, .chat-message, .user-message, .assistant-message');
      return Array.from(messageElements).map(msg => ({
        text: msg.textContent?.trim(),
        className: msg.className
      }));
    });
    
    console.log('📝 Messages found:', messages);
    
    // Check network requests
    console.log('\n🌐 Network Requests:');
    networkRequests.forEach((req, index) => {
      console.log(`${index + 1}. ${req.type.toUpperCase()}:`);
      console.log(`   URL: ${req.url}`);
      if (req.method) console.log(`   Method: ${req.method}`);
      if (req.status) console.log(`   Status: ${req.status}`);
      if (req.postData) console.log(`   Post Data: ${req.postData}`);
    });
    
    // Take screenshot
    await page.screenshot({ path: 'comprehensive-debug.png' });
    console.log('\n📸 Screenshot saved as comprehensive-debug.png');
    
  } catch (error) {
    console.error('❌ Debug failed:', error);
  } finally {
    await browser.close();
  }
  
  console.log('\n✅ Comprehensive debugging completed!');
}

debugComprehensive();