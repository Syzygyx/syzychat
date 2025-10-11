const { chromium } = require('playwright');

async function testChat() {
    console.log('🚀 Testing SyzyChat with Playwright...');
    
    const browser = await chromium.launch({ 
        headless: false,
        slowMo: 1000 
    });
    
    const context = await browser.newContext();
    const page = await context.newPage();
    
    try {
        console.log('📱 Loading chat page...');
        await page.goto('https://syzygyx.github.io/syzychat/chat.html');
        
        // Wait for page to load
        await page.waitForTimeout(3000);
        
        console.log('🔍 Checking page elements...');
        
        // Check if chat input exists
        const chatInput = await page.locator('#chat-input');
        const inputExists = await chatInput.isVisible();
        console.log('✅ Chat input visible:', inputExists);
        
        // Check if send button exists
        const sendButton = await page.locator('#send-btn');
        const buttonExists = await sendButton.isVisible();
        console.log('✅ Send button visible:', buttonExists);
        
        // Check if chat messages container exists
        const chatMessages = await page.locator('#chat-messages');
        const messagesExists = await chatMessages.isVisible();
        console.log('✅ Chat messages container visible:', messagesExists);
        
        // Check for any error messages
        const errorElements = await page.locator('[class*="error"], [class*="Error"]').all();
        console.log('❌ Error elements found:', errorElements.length);
        
        // Check console errors
        const consoleErrors = [];
        page.on('console', msg => {
            if (msg.type() === 'error') {
                consoleErrors.push(msg.text());
            }
        });
        
        // Try to send a test message
        console.log('💬 Attempting to send test message...');
        await chatInput.fill('Hello, this is a test message');
        await sendButton.click();
        
        // Wait for response
        await page.waitForTimeout(5000);
        
        // Check if message appeared
        const messages = await page.locator('.message').all();
        console.log('📝 Messages found:', messages.length);
        
        // Check for any API errors
        const apiErrors = await page.locator('[class*="api"], [class*="API"]').all();
        console.log('🔌 API-related elements:', apiErrors.length);
        
        // Take a screenshot
        await page.screenshot({ path: 'chat-test-screenshot.png' });
        console.log('📸 Screenshot saved as chat-test-screenshot.png');
        
        // Check console errors
        if (consoleErrors.length > 0) {
            console.log('🚨 Console errors:');
            consoleErrors.forEach(error => console.log('  -', error));
        }
        
        console.log('✅ Test completed!');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    } finally {
        await browser.close();
    }
}

testChat();