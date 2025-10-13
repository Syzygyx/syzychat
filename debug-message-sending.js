const { chromium } = require('playwright');

async function debugMessageSending() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🔍 Debugging Message Sending...');
  console.log('===============================');
  
  try {
    console.log('\n🌐 Loading SyzyChat...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    await page.waitForTimeout(3000);
    
    // Check SyzyChat status
    const syzyChatStatus = await page.evaluate(() => {
      return {
        syzyChatExists: !!window.syzyChat,
        configExists: !!window.SYZYCHAT_CONFIG,
        backendUrl: window.SYZYCHAT_CONFIG?.backendUrl,
        hasSendMessage: typeof window.syzyChat?.sendMessage === 'function',
        currentConversation: window.syzyChat?.panelSystem?.currentConversation
      };
    });
    
    console.log('SyzyChat Status:', syzyChatStatus);
    
    // Monitor network requests
    const networkRequests = [];
    page.on('request', request => {
      if (request.url().includes('lambda-url.us-east-1.on.aws')) {
        networkRequests.push({
          type: 'request',
          url: request.url(),
          method: request.method(),
          headers: request.headers(),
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
          status: response.status(),
          headers: response.headers()
        });
        console.log('🌐 Lambda response:', response.status(), response.url());
      }
    });
    
    // Find chat input
    const chatInput = await page.locator('#chat-input');
    if (await chatInput.count() > 0) {
      console.log('✅ Chat input found');
      
      // Type a simple message
      await chatInput.fill('Hello test message');
      console.log('✅ Message typed');
      
      // Try different ways to send the message
      console.log('\n🧪 Testing different send methods...');
      
      // Method 1: Click send button
      const sendButton = await page.$('.btn-send, #send-button, button[type="submit"]');
      if (sendButton) {
        console.log('📤 Method 1: Clicking send button');
        await sendButton.click();
        await page.waitForTimeout(2000);
      }
      
      // Method 2: Press Enter
      console.log('📤 Method 2: Pressing Enter');
      await chatInput.press('Enter');
      await page.waitForTimeout(2000);
      
      // Method 3: Call sendMessage directly
      console.log('📤 Method 3: Calling sendMessage directly');
      await page.evaluate(() => {
        if (window.syzyChat && typeof window.syzyChat.sendMessage === 'function') {
          window.syzyChat.sendMessage();
        }
      });
      await page.waitForTimeout(2000);
      
      // Check for messages
      const messages = await page.evaluate(() => {
        const messageElements = document.querySelectorAll('.message, .chat-message, .user-message, .assistant-message');
        return Array.from(messageElements).map(msg => ({
          text: msg.textContent?.trim(),
          className: msg.className
        }));
      });
      
      console.log('\n📝 Messages found:', messages);
      
      // Check chat area content
      const chatArea = await page.evaluate(() => {
        const chatContainer = document.querySelector('.chat-messages, .messages, .conversation, .chat-content');
        return chatContainer ? chatContainer.textContent?.trim() : '';
      });
      
      console.log('📝 Chat area content:', chatArea.substring(0, 200));
      
    } else {
      console.log('❌ Chat input not found');
    }
    
    // Check network requests
    console.log('\n🌐 Network Requests:');
    networkRequests.forEach((req, index) => {
      console.log(`${index + 1}. ${req.type.toUpperCase()}:`);
      console.log(`   URL: ${req.url}`);
      if (req.method) console.log(`   Method: ${req.method}`);
      if (req.status) console.log(`   Status: ${req.status}`);
      if (req.postData) console.log(`   Post Data: ${req.postData}`);
    });
    
    // Check console for errors
    const consoleMessages = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleMessages.push(`❌ ERROR: ${msg.text()}`);
      } else if (msg.type() === 'warning') {
        consoleMessages.push(`⚠️ WARNING: ${msg.text()}`);
      } else if (msg.text().includes('sendMessage') || msg.text().includes('AI') || msg.text().includes('Lambda')) {
        consoleMessages.push(`ℹ️ INFO: ${msg.text()}`);
      }
    });
    
    await page.waitForTimeout(2000);
    
    if (consoleMessages.length > 0) {
      console.log('\n🚨 Console Messages:');
      consoleMessages.forEach(msg => console.log(msg));
    }
    
    // Take screenshot
    await page.screenshot({ path: 'message-sending-debug.png' });
    console.log('\n📸 Screenshot saved as message-sending-debug.png');
    
  } catch (error) {
    console.error('❌ Debug failed:', error);
  } finally {
    await browser.close();
  }
  
  console.log('\n✅ Message sending debugging completed!');
}

debugMessageSending();