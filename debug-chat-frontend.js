const { chromium } = require('playwright');

async function debugChatFrontend() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🔍 Debugging Chat Frontend...');
  console.log('=============================');
  
  try {
    console.log('\n🌐 Loading SyzyChat...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    await page.waitForTimeout(3000);
    
    // Check if SyzyChat is loaded
    const syzyChatLoaded = await page.evaluate(() => {
      return {
        syzyChatExists: !!window.syzyChat,
        configExists: !!window.SYZYCHAT_CONFIG,
        backendUrl: window.SYZYCHAT_CONFIG?.backendUrl,
        hasSendMessage: typeof window.syzyChat?.sendMessage === 'function'
      };
    });
    
    console.log('SyzyChat Status:', syzyChatLoaded);
    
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
      }
    });
    
    page.on('requestfailed', request => {
      if (request.url().includes('lambda-url.us-east-1.on.aws')) {
        networkRequests.push({
          type: 'failed',
          url: request.url(),
          error: request.failure()?.errorText
        });
      }
    });
    
    // Try to send a message
    console.log('\n💬 Testing message sending...');
    
    // Find the chat input
    const chatInput = await page.locator('#chat-input');
    if (await chatInput.count() > 0) {
      console.log('✅ Chat input found');
      
      // Type a message
      await chatInput.fill('Hello test message');
      console.log('✅ Message typed');
      
      // Try to send the message
      const sendButton = await page.locator('#send-button');
      if (await sendButton.count() > 0) {
        console.log('✅ Send button found');
        await sendButton.click();
        console.log('✅ Send button clicked');
      } else {
        console.log('❌ Send button not found');
      }
      
      // Wait for response
      await page.waitForTimeout(5000);
      
      // Check for messages in the chat
      const messages = await page.evaluate(() => {
        const messageElements = document.querySelectorAll('.message, .chat-message, .user-message, .assistant-message');
        return Array.from(messageElements).map(msg => ({
          text: msg.textContent?.trim(),
          className: msg.className
        }));
      });
      
      console.log('Messages found:', messages);
      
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
      if (req.error) console.log(`   Error: ${req.error}`);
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
    await page.screenshot({ path: 'chat-frontend-debug.png' });
    console.log('\n📸 Screenshot saved as chat-frontend-debug.png');
    
  } catch (error) {
    console.error('❌ Debug failed:', error);
  } finally {
    await browser.close();
  }
  
  console.log('\n✅ Chat frontend debugging completed!');
}

debugChatFrontend();