const { chromium } = require('playwright');

async function debugConversationState() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🔍 Debugging Conversation State...');
  console.log('==================================');
  
  try {
    console.log('\n🌐 Loading SyzyChat...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    await page.waitForTimeout(3000);
    
    // Check conversation state
    const conversationState = await page.evaluate(() => {
      if (window.syzyChat) {
        return {
          currentConversation: window.syzyChat.panelSystem?.currentConversation,
          conversations: window.syzyChat.panelSystem?.conversations?.size || 0,
          projects: window.syzyChat.panelSystem?.projects?.size || 0,
          backendUrl: window.syzyChat.options?.backendUrl
        };
      }
      return { error: 'SyzyChat not available' };
    });
    
    console.log('Conversation State:', conversationState);
    
    // If no current conversation, try to create one
    if (!conversationState.currentConversation) {
      console.log('🔧 No current conversation, creating one...');
      
      await page.evaluate(() => {
        if (window.syzyChat) {
          // Create a new conversation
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
      });
      
      // Check state again
      const newState = await page.evaluate(() => {
        if (window.syzyChat) {
          return {
            currentConversation: window.syzyChat.panelSystem?.currentConversation,
            conversations: window.syzyChat.panelSystem?.conversations?.size || 0
          };
        }
        return { error: 'SyzyChat not available' };
      });
      
      console.log('New Conversation State:', newState);
    }
    
    // Override the backend URL
    await page.evaluate(() => {
      if (window.syzyChat) {
        window.syzyChat.options.backendUrl = 'https://v57s4fpif5d6xm7cve3u7iywr40yggzp.lambda-url.us-east-1.on.aws/';
        console.log('Backend URL overridden to:', window.syzyChat.options.backendUrl);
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
    
    // Find chat input and send a message
    const chatInput = await page.locator('#chat-input');
    if (await chatInput.count() > 0) {
      console.log('✅ Chat input found');
      
      // Type a message
      await chatInput.fill('Hello from conversation state test!');
      console.log('✅ Message typed');
      
      // Send the message
      const sendButton = await page.$('.btn-send, #send-button, button[type="submit"]');
      if (sendButton) {
        console.log('📤 Clicking send button');
        await sendButton.click();
      } else {
        console.log('📤 Pressing Enter key');
        await chatInput.press('Enter');
      }
      
      // Wait for response
      console.log('⏳ Waiting for response...');
      await page.waitForTimeout(5000);
      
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
      
    } else {
      console.log('❌ Chat input not found');
    }
    
    // Take screenshot
    await page.screenshot({ path: 'conversation-state-debug.png' });
    console.log('\n📸 Screenshot saved as conversation-state-debug.png');
    
  } catch (error) {
    console.error('❌ Debug failed:', error);
  } finally {
    await browser.close();
  }
  
  console.log('\n✅ Conversation state debugging completed!');
}

debugConversationState();