const { chromium } = require('playwright');

async function testChatComprehensive() {
    console.log('🚀 Testing SyzyChat comprehensively with Playwright...');
    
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
        
        // Check network requests
        const networkRequests = [];
        page.on('request', request => {
            if (request.url().includes('lambda-url') || request.url().includes('api/chat')) {
                networkRequests.push({
                    url: request.url(),
                    method: request.method(),
                    headers: request.headers()
                });
            }
        });
        
        // Check network responses
        const networkResponses = [];
        page.on('response', response => {
            if (response.url().includes('lambda-url') || response.url().includes('api/chat')) {
                networkResponses.push({
                    url: response.url(),
                    status: response.status(),
                    statusText: response.statusText()
                });
            }
        });
        
        // Try to send a test message
        console.log('💬 Attempting to send test message...');
        await chatInput.fill('Hello, this is a Playwright test message. Can you respond?');
        await sendButton.click();
        
        // Wait for response (up to 30 seconds)
        console.log('⏳ Waiting for AI response...');
        await page.waitForTimeout(30000);
        
        // Check if message appeared
        const messages = await page.locator('.message').all();
        console.log('📝 Total messages found:', messages.length);
        
        // Check for AI response
        const aiMessages = await page.locator('.message.assistant, .message.bot').all();
        console.log('🤖 AI messages found:', aiMessages.length);
        
        // Check for any API errors in the UI
        const apiErrors = await page.locator('[class*="api"], [class*="API"], [class*="error"]').all();
        console.log('🔌 API-related elements:', apiErrors.length);
        
        // Check for loading indicators
        const loadingElements = await page.locator('[class*="loading"], [class*="spinner"]').all();
        console.log('⏳ Loading indicators:', loadingElements.length);
        
        // Take a screenshot
        await page.screenshot({ path: 'chat-comprehensive-test-screenshot.png' });
        console.log('📸 Screenshot saved as chat-comprehensive-test-screenshot.png');
        
        // Check console errors
        if (consoleErrors.length > 0) {
            console.log('🚨 Console errors:');
            consoleErrors.forEach(error => console.log('  -', error));
        }
        
        // Check network activity
        console.log('🌐 Network requests to backend:', networkRequests.length);
        networkRequests.forEach(req => {
            console.log(`  - ${req.method} ${req.url}`);
        });
        
        console.log('🌐 Network responses from backend:', networkResponses.length);
        networkResponses.forEach(resp => {
            console.log(`  - ${resp.status} ${resp.statusText} ${resp.url}`);
        });
        
        // Check if we got a successful response
        const successfulResponses = networkResponses.filter(resp => resp.status === 200);
        console.log('✅ Successful API responses:', successfulResponses.length);
        
        // Check if AI responded
        if (aiMessages.length > 0) {
            console.log('🎉 SUCCESS: AI responded to the message!');
            const lastAiMessage = aiMessages[aiMessages.length - 1];
            const messageText = await lastAiMessage.textContent();
            console.log('🤖 Last AI response:', messageText?.substring(0, 100) + '...');
        } else {
            console.log('❌ No AI response detected');
        }
        
        console.log('✅ Comprehensive test completed!');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    } finally {
        await browser.close();
    }
}

testChatComprehensive();