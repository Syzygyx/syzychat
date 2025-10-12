const { webkit } = require('playwright');

async function testSyntaxFix() {
    console.log('🚀 Testing syntax fix...');
    
    const browser = await webkit.launch({ 
        headless: true
    });
    
    const context = await browser.newContext();
    const page = await context.newPage();
    
    try {
        console.log('📱 Loading chat page...');
        await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
            waitUntil: 'networkidle',
            timeout: 30000 
        });
        
        // Check for console errors
        const consoleErrors = [];
        page.on('console', msg => {
            if (msg.type() === 'error') {
                consoleErrors.push(msg.text());
            }
        });
        
        await page.waitForTimeout(3000);
        
        if (consoleErrors.length > 0) {
            console.log('❌ Console errors found:');
            consoleErrors.forEach(error => console.log(`  - ${error}`));
        } else {
            console.log('✅ No console errors found!');
        }
        
        // Test system prompt editor
        console.log('⚙️ Testing system prompt editor...');
        const settingsBtn = page.locator('button:has-text("Settings")');
        if (await settingsBtn.count() > 0) {
            await settingsBtn.click();
            await page.waitForTimeout(1000);
            
            const systemPromptBtn = page.locator('button:has-text("Edit System Prompt")');
            if (await systemPromptBtn.count() > 0) {
                await systemPromptBtn.click();
                await page.waitForTimeout(1000);
                
                const textarea = page.locator('#system-prompt-textarea');
                if (await textarea.count() > 0) {
                    console.log('✅ System prompt editor opened successfully!');
                } else {
                    console.log('❌ System prompt textarea not found');
                }
            } else {
                console.log('❌ System prompt button not found');
            }
        } else {
            console.log('❌ Settings button not found');
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    } finally {
        await browser.close();
    }
}

testSyntaxFix();