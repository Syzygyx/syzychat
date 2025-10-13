const { chromium } = require('playwright');

async function debugSendMessageDirect() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🔍 Debugging sendMessage Direct...');
  console.log('==================================');
  
  try {
    console.log('\n🌐 Loading SyzyChat...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    await page.waitForTimeout(3000);
    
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
    
    // Test getAIResponse directly
    console.log('\n🧪 Testing getAIResponse directly...');
    const aiResponseResult = await page.evaluate(async () => {
      if (window.syzyChat) {
        try {
          console.log('Calling getAIResponse directly...');
          const response = await window.syzyChat.getAIResponse('Hello from direct test!');
          console.log('getAIResponse result:', response);
          return { success: true, response: response };
        } catch (error) {
          console.error('getAIResponse error:', error);
          return { success: false, error: error.message };
        }
      }
      return { success: false, error: 'SyzyChat not available' };
    });
    
    console.log('AI Response Result:', aiResponseResult);
    
    // Test sendMessage directly
    console.log('\n🧪 Testing sendMessage directly...');
    const sendMessageResult = await page.evaluate(async () => {
      if (window.syzyChat) {
        try {
          // Set the input value
          const input = document.getElementById('chat-input');
          if (input) {
            input.value = 'Hello from direct sendMessage test!';
            console.log('Input value set to:', input.value);
            
            // Call sendMessage
            console.log('Calling sendMessage...');
            await window.syzyChat.sendMessage();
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
    await page.screenshot({ path: 'sendmessage-direct-debug.png' });
    console.log('\n📸 Screenshot saved as sendmessage-direct-debug.png');
    
  } catch (error) {
    console.error('❌ Debug failed:', error);
  } finally {
    await browser.close();
  }
  
  console.log('\n✅ sendMessage direct debugging completed!');
}

debugSendMessageDirect();