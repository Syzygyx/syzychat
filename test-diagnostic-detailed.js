const { webkit } = require('playwright');

async function detailedDiagnostic() {
    console.log('🔍 Running detailed diagnostic test...');
    
    const browser = await webkit.launch({ 
        headless: false, // Run in visible mode to see what's happening
        timeout: 30000
    });
    
    const context = await browser.newContext({
        viewport: { width: 1280, height: 720 }
    });
    
    const page = await context.newPage();
    
    try {
        console.log('📱 Loading chat page...');
        await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
            waitUntil: 'domcontentloaded',
            timeout: 30000 
        });
        
        console.log('⏳ Waiting for page to fully load...');
        await page.waitForTimeout(5000);
        
        console.log('🔍 Checking page elements...');
        
        // Check if page loaded
        const title = await page.title();
        console.log('Page title:', title);
        
        // Check page content
        const bodyText = await page.locator('body').textContent();
        console.log('Body text length:', bodyText ? bodyText.length : 0);
        console.log('Body text preview:', bodyText ? bodyText.substring(0, 200) : 'No body text');
        
        // Check for chat input with different selectors
        const selectors = ['#chat-input', '.chat-input', 'input[type="text"]', 'textarea', 'input', '[id*="input"]'];
        for (const selector of selectors) {
            const count = await page.locator(selector).count();
            console.log(`Selector "${selector}": ${count} elements`);
        }
        
        // Check for any buttons
        const buttonSelectors = ['#send-btn', '.send-btn', 'button', '[type="button"]', '[type="submit"]'];
        for (const selector of buttonSelectors) {
            const count = await page.locator(selector).count();
            console.log(`Button selector "${selector}": ${count} elements`);
        }
        
        // Check for any elements with 'chat' in class or id
        const chatElements = await page.locator('[class*="chat"], [id*="chat"]').count();
        console.log('Elements with "chat" in class/id:', chatElements);
        
        // Check for any divs
        const divs = await page.locator('div').count();
        console.log('Total div elements:', divs);
        
        // Check for any elements at all
        const allElements = await page.locator('*').count();
        console.log('Total elements on page:', allElements);
        
        // Check if there's any JavaScript error
        const consoleErrors = [];
        const consoleWarnings = [];
        const consoleLogs = [];
        
        page.on('console', msg => {
            if (msg.type() === 'error') {
                consoleErrors.push(msg.text());
            } else if (msg.type() === 'warning') {
                consoleWarnings.push(msg.text());
            } else {
                consoleLogs.push(msg.text());
            }
        });
        
        await page.waitForTimeout(3000);
        
        if (consoleErrors.length > 0) {
            console.log('❌ Console errors found:');
            consoleErrors.forEach(error => console.log(`  - ${error}`));
        }
        
        if (consoleWarnings.length > 0) {
            console.log('⚠️ Console warnings found:');
            consoleWarnings.forEach(warning => console.log(`  - ${warning}`));
        }
        
        if (consoleLogs.length > 0) {
            console.log('📝 Console logs found:');
            consoleLogs.forEach(log => console.log(`  - ${log}`));
        }
        
        // Take a screenshot
        await page.screenshot({ path: 'detailed-diagnostic-screenshot.png' });
        console.log('📸 Screenshot saved as detailed-diagnostic-screenshot.png');
        
        // Wait a bit more and check again
        console.log('⏳ Waiting additional 5 seconds...');
        await page.waitForTimeout(5000);
        
        const chatInputAfterWait = await page.locator('#chat-input').count();
        console.log('Chat input count after additional wait:', chatInputAfterWait);
        
    } catch (error) {
        console.error('❌ Detailed diagnostic test failed:', error.message);
    } finally {
        await browser.close();
    }
}

detailedDiagnostic();