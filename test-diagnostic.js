const { webkit } = require('playwright');

async function diagnosticTest() {
    console.log('🔍 Running diagnostic test...');
    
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
        await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
            waitUntil: 'networkidle',
            timeout: 30000 
        });
        
        console.log('🔍 Checking page elements...');
        
        // Check if page loaded
        const title = await page.title();
        console.log('Page title:', title);
        
        // Check for chat input
        const chatInput = await page.locator('#chat-input').count();
        console.log('Chat input count:', chatInput);
        
        // Check for any input elements
        const allInputs = await page.locator('input, textarea').count();
        console.log('Total input elements:', allInputs);
        
        // Check for send button
        const sendBtn = await page.locator('#send-btn').count();
        console.log('Send button count:', sendBtn);
        
        // Check for any buttons
        const allButtons = await page.locator('button').count();
        console.log('Total buttons:', allButtons);
        
        // Check for messages container
        const messages = await page.locator('.message').count();
        console.log('Message count:', messages);
        
        // Check for any elements with 'chat' in class or id
        const chatElements = await page.locator('[class*="chat"], [id*="chat"]').count();
        console.log('Elements with "chat" in class/id:', chatElements);
        
        // Take a screenshot
        await page.screenshot({ path: 'diagnostic-screenshot.png' });
        console.log('📸 Screenshot saved as diagnostic-screenshot.png');
        
        // Check console errors
        const consoleErrors = [];
        page.on('console', msg => {
            if (msg.type() === 'error') {
                consoleErrors.push(msg.text());
            }
        });
        
        await page.waitForTimeout(2000);
        
        if (consoleErrors.length > 0) {
            console.log('❌ Console errors found:');
            consoleErrors.forEach(error => console.log(`  - ${error}`));
        } else {
            console.log('✅ No console errors found');
        }
        
    } catch (error) {
        console.error('❌ Diagnostic test failed:', error.message);
    } finally {
        await browser.close();
    }
}

diagnosticTest();