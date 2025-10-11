const { chromium } = require('playwright');

async function testNetworkDebug() {
    console.log('🔍 Testing SyzyChat network requests with Playwright...');
    
    const browser = await chromium.launch({ 
        headless: false,
        slowMo: 500 
    });
    
    const context = await browser.newContext();
    const page = await context.newPage();
    
    // Track all network activity
    const allRequests = [];
    const allResponses = [];
    
    page.on('request', request => {
        allRequests.push({
            url: request.url(),
            method: request.method(),
            headers: request.headers(),
            timestamp: new Date().toISOString()
        });
        console.log(`📤 REQUEST: ${request.method()} ${request.url()}`);
    });
    
    page.on('response', response => {
        allResponses.push({
            url: response.url(),
            status: response.status(),
            statusText: response.statusText(),
            timestamp: new Date().toISOString()
        });
        console.log(`📥 RESPONSE: ${response.status()} ${response.statusText()} ${response.url()}`);
    });
    
    try {
        console.log('📱 Loading chat page...');
        await page.goto('https://syzygyx.github.io/syzychat/chat.html');
        
        // Wait for page to load
        await page.waitForTimeout(3000);
        
        console.log('🔍 Checking backend URL configuration...');
        
        // Check what backend URL is configured
        const backendUrl = await page.evaluate(() => {
            return window.SYZYCHAT_CONFIG?.backendUrl || 'Not found';
        });
        console.log('🌐 Backend URL configured:', backendUrl);
        
        // Check if API key is configured
        const apiKey = await page.evaluate(() => {
            return window.SYZYCHAT_CONFIG?.openRouterApiKey || 'Not found';
        });
        console.log('🔑 API Key configured:', apiKey === 'Not found' ? 'Not found' : 'Found');
        
        // Try to send a test message
        console.log('💬 Sending test message...');
        const chatInput = await page.locator('#chat-input');
        const sendButton = await page.locator('#send-btn');
        
        await chatInput.fill('Test message for network debugging');
        await sendButton.click();
        
        // Wait for response
        console.log('⏳ Waiting for response...');
        await page.waitForTimeout(10000);
        
        // Check for any error messages in the UI
        const errorMessages = await page.locator('[class*="error"], [class*="Error"]').all();
        console.log('❌ Error messages found:', errorMessages.length);
        
        if (errorMessages.length > 0) {
            for (const error of errorMessages) {
                const errorText = await error.textContent();
                console.log('  - Error:', errorText);
            }
        }
        
        // Check for success messages
        const successMessages = await page.locator('[class*="success"], [class*="Success"]').all();
        console.log('✅ Success messages found:', successMessages.length);
        
        // Check all messages
        const allMessages = await page.locator('.message').all();
        console.log('📝 Total messages found:', allMessages.length);
        
        for (let i = 0; i < allMessages.length; i++) {
            const message = allMessages[i];
            const text = await message.textContent();
            const classes = await message.getAttribute('class');
            console.log(`  Message ${i + 1} (${classes}):`, text?.substring(0, 100) + '...');
        }
        
        // Filter for backend requests
        const backendRequests = allRequests.filter(req => 
            req.url.includes('lambda-url') || 
            req.url.includes('api/chat') ||
            req.url.includes('openrouter')
        );
        
        const backendResponses = allResponses.filter(resp => 
            resp.url.includes('lambda-url') || 
            resp.url.includes('api/chat') ||
            resp.url.includes('openrouter')
        );
        
        console.log('🌐 Backend requests made:', backendRequests.length);
        console.log('🌐 Backend responses received:', backendResponses.length);
        
        if (backendRequests.length > 0) {
            console.log('📤 Backend requests:');
            backendRequests.forEach(req => {
                console.log(`  - ${req.method} ${req.url}`);
            });
        }
        
        if (backendResponses.length > 0) {
            console.log('📥 Backend responses:');
            backendResponses.forEach(resp => {
                console.log(`  - ${resp.status} ${resp.statusText} ${resp.url}`);
            });
        }
        
        // Take a final screenshot
        await page.screenshot({ path: 'network-debug-screenshot.png' });
        console.log('📸 Screenshot saved as network-debug-screenshot.png');
        
        console.log('✅ Network debug test completed!');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    } finally {
        await browser.close();
    }
}

testNetworkDebug();