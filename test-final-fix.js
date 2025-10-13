const { chromium } = require('playwright');

async function testFinalFix() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🎯 Testing Final Fix...');
  console.log('======================');
  
  try {
    console.log('\n🌐 Loading SyzyChat...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    await page.waitForTimeout(3000);
    
    // Force the correct backend URL and create a conversation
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
    
    // Find chat input and send a message
    const chatInput = await page.locator('#chat-input');
    if (await chatInput.count() > 0) {
      console.log('✅ Chat input found');
      
      // Type a message
      await chatInput.fill('Hello from final fix test!');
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
      
      if (networkRequests.length > 0) {
        console.log('✅ SUCCESS: Network requests made to Lambda!');
        if (messages.length > 1) {
          console.log('✅ SUCCESS: AI response received!');
        } else {
          console.log('⚠️ WARNING: Network request made but no AI response visible');
        }
      } else {
        console.log('❌ FAILED: No network requests made to Lambda');
      }
      
    } else {
      console.log('❌ Chat input not found');
    }
    
    // Take screenshot
    await page.screenshot({ path: 'final-fix-test.png' });
    console.log('\n📸 Screenshot saved as final-fix-test.png');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await browser.close();
  }
  
  console.log('\n✅ Final fix test completed!');
}

testFinalFix();