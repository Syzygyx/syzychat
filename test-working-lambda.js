const { chromium } = require('playwright');

async function testWorkingLambda() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🧪 Testing Working Lambda Function...');
  console.log('=====================================');
  
  try {
    console.log('\n🌐 Loading SyzyChat...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    await page.waitForTimeout(3000);
    
    // Override the backend URL to use the working one
    console.log('🔧 Overriding backend URL...');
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
    
    // Find chat input and send a message
    const chatInput = await page.locator('#chat-input');
    if (await chatInput.count() > 0) {
      console.log('✅ Chat input found');
      
      // Type a message
      await chatInput.fill('Hello from working Lambda test!');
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
        console.log('✅ Network requests made to Lambda!');
      } else {
        console.log('❌ No network requests made to Lambda');
      }
      
    } else {
      console.log('❌ Chat input not found');
    }
    
    // Take screenshot
    await page.screenshot({ path: 'working-lambda-test.png' });
    console.log('\n📸 Screenshot saved as working-lambda-test.png');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await browser.close();
  }
  
  console.log('\n✅ Working Lambda test completed!');
}

testWorkingLambda();