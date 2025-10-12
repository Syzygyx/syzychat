const { webkit } = require('playwright');

async function simpleLoadTest() {
    console.log('🔍 Running simple load test...');
    
    const browser = await webkit.launch({ 
        headless: true,
        timeout: 30000
    });
    
    const context = await browser.newContext({
        viewport: { width: 1280, height: 720 }
    });
    
    const page = await context.newPage();
    
    try {
        console.log('📱 Loading chat page...');
        
        // Listen for console messages
        page.on('console', msg => {
            console.log(`[${msg.type()}] ${msg.text()}`);
        });
        
        // Listen for page errors
        page.on('pageerror', error => {
            console.log(`[PAGE ERROR] ${error.message}`);
        });
        
        await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
            waitUntil: 'networkidle',
            timeout: 30000 
        });
        
        console.log('⏳ Waiting for JavaScript to execute...');
        await page.waitForTimeout(10000);
        
        console.log('🔍 Checking for chat input...');
        const chatInput = await page.locator('#chat-input').count();
        console.log('Chat input found:', chatInput);
        
        if (chatInput === 0) {
            console.log('❌ Chat input not found. Checking page content...');
            
            // Get the page content
            const content = await page.content();
            console.log('Page content length:', content.length);
            
            // Check if the chat input HTML exists in the content
            const hasChatInput = content.includes('id="chat-input"');
            console.log('Chat input HTML in content:', hasChatInput);
            
            // Check if there are any JavaScript errors
            const hasScriptErrors = content.includes('error') || content.includes('Error');
            console.log('Script errors in content:', hasScriptErrors);
            
            // Take a screenshot
            await page.screenshot({ path: 'simple-load-screenshot.png' });
            console.log('📸 Screenshot saved as simple-load-screenshot.png');
        } else {
            console.log('✅ Chat input found! Page is working correctly.');
        }
        
    } catch (error) {
        console.error('❌ Simple load test failed:', error.message);
    } finally {
        await browser.close();
    }
}

simpleLoadTest();