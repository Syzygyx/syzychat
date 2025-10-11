const { chromium } = require('playwright');

async function testChatApp() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('Testing SyzyChat Full Chat Application...');
  
  try {
    // Test 1: Load chat page
    await page.goto('http://localhost:8000/chat.html');
    console.log('✅ Chat page loaded successfully');
    
    // Wait for GoldenLayout to initialize
    await page.waitForTimeout(3000);
    
    // Test 2: Check if GoldenLayout is loaded
    const goldenLayoutAvailable = await page.evaluate(() => {
      return typeof window.GoldenLayout !== 'undefined';
    });
    console.log('✅ GoldenLayout loaded:', goldenLayoutAvailable);
    
    // Test 3: Check if SyzyChat is available
    const syzyChatAvailable = await page.evaluate(() => {
      return typeof window.SyzyChat !== 'undefined';
    });
    console.log('✅ SyzyChat library loaded:', syzyChatAvailable);
    
    // Test 4: Check for chat interface elements
    const chatInput = await page.locator('#chat-input').isVisible();
    const sendBtn = await page.locator('#send-btn').isVisible();
    const chatMessages = await page.locator('#chat-messages').isVisible();
    console.log('✅ Chat interface elements:', chatInput && sendBtn && chatMessages ? 'PASS' : 'FAIL');
    
    // Test 5: Test message sending
    await page.fill('#chat-input', 'Hello, SyzyChat!');
    await page.click('#send-btn');
    await page.waitForTimeout(2000);
    
    const userMessage = await page.locator('.message.user').first().textContent();
    console.log('✅ Message sending:', userMessage.includes('Hello, SyzyChat!') ? 'PASS' : 'FAIL');
    
    // Test 6: Test dark mode toggle
    await page.click('button:has-text("Toggle Theme")');
    await page.waitForTimeout(1000);
    const darkModeClass = await page.locator('body').getAttribute('class');
    console.log('✅ Dark mode toggle:', darkModeClass.includes('syzychat-dark-mode') ? 'PASS' : 'FAIL');
    
    // Test 7: Test clear chat
    await page.click('button:has-text("Clear")');
    await page.waitForTimeout(1000);
    const clearMessage = await page.locator('.message.system').last().textContent();
    console.log('✅ Clear chat:', clearMessage.includes('Chat cleared') ? 'PASS' : 'FAIL');
    
    // Test 8: Test API key input
    await page.fill('#api-key-input', 'test-api-key');
    await page.click('button:has-text("Save Key")');
    await page.waitForTimeout(1000);
    const apiKeyMessage = await page.locator('.message.system').last().textContent();
    console.log('✅ API key save:', apiKeyMessage.includes('API key saved') ? 'PASS' : 'FAIL');
    
    console.log('\n🎉 Chat application tests completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await browser.close();
  }
}

testChatApp();