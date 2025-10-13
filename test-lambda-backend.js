const { chromium } = require('playwright');

async function testLambdaBackend() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🔍 Testing Lambda Backend...');
  console.log('============================');
  
  try {
    console.log('\n🌐 Loading SyzyChat...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    console.log('\n⏳ Waiting for initialization...');
    await page.waitForTimeout(3000);
    
    // Check console for errors
    const consoleMessages = [];
    page.on('console', msg => {
      consoleMessages.push({
        type: msg.type(),
        text: msg.text(),
        timestamp: new Date().toISOString()
      });
      
      if (msg.type() === 'error') {
        console.log(`❌ ERROR: ${msg.text()}`);
      } else if (msg.type() === 'warning') {
        console.log(`⚠️ WARNING: ${msg.text()}`);
      } else {
        console.log(`ℹ️ ${msg.type().toUpperCase()}: ${msg.text()}`);
      }
    });
    
    // Test Lambda backend directly
    console.log('\n🧪 Testing Lambda backend directly...');
    const lambdaTest = await page.evaluate(async () => {
      try {
        const response = await fetch('https://sz3rg2p4o6iwft6ruk3icxvoma0uymtw.lambda-url.us-east-1.on.aws', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messages: [
              {
                role: 'user',
                content: 'Hello, this is a test message'
              }
            ]
          })
        });
        
        return {
          status: response.status,
          ok: response.ok,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries()),
          body: await response.text()
        };
      } catch (error) {
        return {
          error: error.message,
          name: error.name
        };
      }
    });
    
    console.log('Lambda Backend Test Result:');
    console.log(JSON.stringify(lambdaTest, null, 2));
    
    // Test SyzyChat sendMessage function
    console.log('\n💬 Testing SyzyChat sendMessage...');
    const sendMessageTest = await page.evaluate(() => {
      if (window.syzyChat && typeof window.syzyChat.sendMessage === 'function') {
        try {
          // Set a test message
          const input = document.getElementById('chat-input');
          if (input) {
            input.value = 'Test message from Playwright';
            return { success: true, message: 'Input set successfully' };
          } else {
            return { success: false, error: 'Chat input not found' };
          }
        } catch (error) {
          return { success: false, error: error.message };
        }
      } else {
        return { success: false, error: 'sendMessage function not available' };
      }
    });
    
    console.log('Send Message Test:');
    console.log(JSON.stringify(sendMessageTest, null, 2));
    
    // Try to send a message
    if (sendMessageTest.success) {
      console.log('\n📤 Attempting to send message...');
      await page.evaluate(() => {
        if (window.syzyChat && typeof window.syzyChat.sendMessage === 'function') {
          window.syzyChat.sendMessage();
        }
      });
      
      await page.waitForTimeout(3000);
      
      // Check if message appeared
      const messageCheck = await page.evaluate(() => {
        const messages = document.querySelectorAll('.message, .chat-message');
        return {
          messageCount: messages.length,
          lastMessage: messages.length > 0 ? messages[messages.length - 1].textContent : null
        };
      });
      
      console.log('Message Check:');
      console.log(JSON.stringify(messageCheck, null, 2));
    }
    
    // Check AI status
    console.log('\n🔍 Checking AI status...');
    const aiStatus = await page.evaluate(() => {
      if (window.syzyChat) {
        return {
          aiStatus: window.syzyChat.aiStatus,
          hasBackendUrl: !!window.syzyChat.options.backendUrl,
          backendUrl: window.syzyChat.options.backendUrl
        };
      }
      return { error: 'SyzyChat not available' };
    });
    
    console.log('AI Status:');
    console.log(JSON.stringify(aiStatus, null, 2));
    
    // Take screenshot
    await page.screenshot({ path: 'lambda-backend-test.png' });
    console.log('\n📸 Screenshot saved as lambda-backend-test.png');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await browser.close();
  }
  
  console.log('\n✅ Lambda Backend test completed!');
}

testLambdaBackend();