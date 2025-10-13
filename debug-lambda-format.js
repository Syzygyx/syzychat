const { chromium } = require('playwright');

async function debugLambdaFormat() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🔍 Debugging Lambda Request Format...');
  console.log('=====================================');
  
  try {
    console.log('\n🌐 Loading SyzyChat...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    await page.waitForTimeout(3000);
    
    // Test different request formats
    const lambdaTests = await page.evaluate(async () => {
      const baseUrl = 'https://2lurvblan5n56lvcltmojtzp4a0qvphu.lambda-url.us-east-1.on.aws';
      const results = [];
      
      // Test 1: Current format
      try {
        const response1 = await fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [{ role: 'user', content: 'Hello test' }]
          })
        });
        results.push({
          test: 'Current format',
          status: response1.status,
          body: await response1.text()
        });
      } catch (error) {
        results.push({ test: 'Current format', error: error.message });
      }
      
      // Test 2: Simple message format
      try {
        const response2 = await fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: 'Hello test'
          })
        });
        results.push({
          test: 'Simple message',
          status: response2.status,
          body: await response2.text()
        });
      } catch (error) {
        results.push({ test: 'Simple message', error: error.message });
      }
      
      // Test 3: OpenAI format
      try {
        const response3 = await fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'user', content: 'Hello test' }],
            max_tokens: 100
          })
        });
        results.push({
          test: 'OpenAI format',
          status: response3.status,
          body: await response3.text()
        });
      } catch (error) {
        results.push({ test: 'OpenAI format', error: error.message });
      }
      
      // Test 4: Query parameter format
      try {
        const response4 = await fetch(`${baseUrl}?message=Hello test`, {
          method: 'GET'
        });
        results.push({
          test: 'Query parameter',
          status: response4.status,
          body: await response4.text()
        });
      } catch (error) {
        results.push({ test: 'Query parameter', error: error.message });
      }
      
      // Test 5: Different content type
      try {
        const response5 = await fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          body: 'Hello test'
        });
        results.push({
          test: 'Text plain',
          status: response5.status,
          body: await response5.text()
        });
      } catch (error) {
        results.push({ test: 'Text plain', error: error.message });
      }
      
      return results;
    });
    
    console.log('\n📊 Lambda Format Test Results:');
    console.log('================================');
    lambdaTests.forEach((test, index) => {
      console.log(`\n${index + 1}. ${test.test}:`);
      if (test.error) {
        console.log(`   ❌ Error: ${test.error}`);
      } else {
        console.log(`   Status: ${test.status}`);
        console.log(`   Body: ${test.body}`);
      }
    });
    
    // Test the actual SyzyChat sendMessage function
    console.log('\n💬 Testing SyzyChat sendMessage function...');
    const sendMessageTest = await page.evaluate(() => {
      if (window.syzyChat) {
        // Check the current backend URL
        const backendUrl = window.syzyChat.options?.backendUrl;
        console.log('Backend URL:', backendUrl);
        
        // Try to call sendMessage directly
        const input = document.getElementById('chat-input');
        if (input) {
          input.value = 'Test message for debugging';
          
          // Check if sendMessage exists
          if (typeof window.syzyChat.sendMessage === 'function') {
            try {
              window.syzyChat.sendMessage();
              return { success: true, message: 'sendMessage called successfully' };
            } catch (error) {
              return { success: false, error: error.message, stack: error.stack };
            }
          } else {
            return { success: false, error: 'sendMessage function not found' };
          }
        } else {
          return { success: false, error: 'Chat input not found' };
        }
      } else {
        return { success: false, error: 'SyzyChat not available' };
      }
    });
    
    console.log('Send Message Test:');
    console.log(JSON.stringify(sendMessageTest, null, 2));
    
    // Wait and check for any response
    await page.waitForTimeout(5000);
    
    const messageCheck = await page.evaluate(() => {
      const messages = document.querySelectorAll('.message, .chat-message, .user-message, .assistant-message');
      return {
        messageCount: messages.length,
        messages: Array.from(messages).map(msg => ({
          text: msg.textContent?.trim(),
          className: msg.className
        }))
      };
    });
    
    console.log('\n📝 Message Check:');
    console.log(JSON.stringify(messageCheck, null, 2));
    
    // Check console for any errors
    const consoleMessages = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleMessages.push(`❌ ERROR: ${msg.text()}`);
      } else if (msg.type() === 'warning') {
        consoleMessages.push(`⚠️ WARNING: ${msg.text()}`);
      }
    });
    
    await page.waitForTimeout(2000);
    
    if (consoleMessages.length > 0) {
      console.log('\n🚨 Console Messages:');
      consoleMessages.forEach(msg => console.log(msg));
    }
    
    // Take screenshot
    await page.screenshot({ path: 'lambda-format-debug.png' });
    console.log('\n📸 Screenshot saved as lambda-format-debug.png');
    
  } catch (error) {
    console.error('❌ Debug failed:', error);
  } finally {
    await browser.close();
  }
  
  console.log('\n✅ Lambda format debugging completed!');
}

debugLambdaFormat();