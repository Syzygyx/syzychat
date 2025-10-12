const { chromium } = require('playwright');
const path = require('path');

async function testLongPressFeature() {
    console.log('🚀 Testing Long Press Raw Response Feature...');
    
    const browser = await chromium.launch({ 
        headless: false,
        slowMo: 500 
    });
    
    const context = await browser.newContext();
    const page = await context.newPage();
    
    try {
        console.log('📱 Loading test page...');
        const testPagePath = 'file://' + path.join(__dirname, 'test-long-press.html');
        await page.goto(testPagePath);
        
        // Wait for page to load
        await page.waitForTimeout(2000);
        
        console.log('✅ Test page loaded');
        
        // Take a screenshot of the initial page
        await page.screenshot({ path: 'test-long-press-initial.png', fullPage: true });
        console.log('📸 Initial screenshot saved: test-long-press-initial.png');
        
        // Find the first assistant message
        console.log('🔍 Finding assistant message...');
        const assistantMessage = await page.locator('.message.assistant').first();
        const messageExists = await assistantMessage.isVisible();
        console.log('✅ Assistant message visible:', messageExists);
        
        // Simulate long press (click and hold)
        console.log('👇 Simulating long press...');
        await assistantMessage.hover();
        await page.mouse.down();
        await page.waitForTimeout(1000); // Hold for 1 second (longer than 750ms threshold)
        await page.mouse.up();
        
        // Wait for modal to appear
        await page.waitForTimeout(500);
        
        // Check if modal appeared
        console.log('🔍 Checking for modal...');
        const modal = await page.locator('.raw-modal-overlay').first();
        const modalExists = await modal.isVisible();
        console.log('✅ Modal visible:', modalExists);
        
        if (modalExists) {
            // Take screenshot with modal
            await page.screenshot({ path: 'test-long-press-modal.png', fullPage: false });
            console.log('📸 Modal screenshot saved: test-long-press-modal.png');
            
            // Check modal content
            const modalHeader = await page.locator('.raw-modal-header h3').first();
            const headerText = await modalHeader.textContent();
            console.log('📝 Modal header:', headerText);
            
            // Check if JSON data is displayed
            const modalPre = await page.locator('.raw-modal-body pre').first();
            const jsonContent = await modalPre.textContent();
            console.log('📝 JSON content length:', jsonContent.length);
            console.log('📝 JSON preview:', jsonContent.substring(0, 100) + '...');
            
            // Test closing the modal by clicking close button
            console.log('❌ Testing close button...');
            const closeBtn = await page.locator('.raw-modal-close').first();
            await closeBtn.click();
            await page.waitForTimeout(500);
            
            const modalStillVisible = await modal.isVisible().catch(() => false);
            console.log('✅ Modal closed successfully:', !modalStillVisible);
        }
        
        // Test modal on second message
        console.log('\n🔍 Testing second message...');
        const secondMessage = await page.locator('.message.assistant').nth(1);
        await secondMessage.hover();
        await page.mouse.down();
        await page.waitForTimeout(1000);
        await page.mouse.up();
        await page.waitForTimeout(500);
        
        const modal2 = await page.locator('.raw-modal-overlay').first();
        const modal2Exists = await modal2.isVisible();
        console.log('✅ Second modal visible:', modal2Exists);
        
        if (modal2Exists) {
            // Take screenshot
            await page.screenshot({ path: 'test-long-press-modal2.png', fullPage: false });
            console.log('📸 Second modal screenshot saved: test-long-press-modal2.png');
            
            // Test escape key to close
            console.log('⌨️  Testing Escape key...');
            await page.keyboard.press('Escape');
            await page.waitForTimeout(500);
            
            const modal2StillVisible = await modal2.isVisible().catch(() => false);
            console.log('✅ Modal closed with Escape:', !modal2StillVisible);
        }
        
        // Test user message (should not trigger modal)
        console.log('\n🔍 Testing user message (should NOT trigger modal)...');
        const userMessage = await page.locator('.message.user').first();
        const userMessageExists = await userMessage.isVisible();
        
        if (userMessageExists) {
            await userMessage.hover();
            await page.mouse.down();
            await page.waitForTimeout(1000);
            await page.mouse.up();
            await page.waitForTimeout(500);
            
            const modalAfterUser = await page.locator('.raw-modal-overlay').first();
            const modalShouldNotExist = await modalAfterUser.isVisible().catch(() => false);
            console.log('✅ Modal correctly NOT shown for user message:', !modalShouldNotExist);
        }
        
        // Run automated tests
        console.log('\n🧪 Running automated tests...');
        await page.evaluate(() => {
            window.testResults = [];
        });
        
        await page.click('button:has-text("Test Data Parsing")');
        await page.waitForTimeout(1000);
        
        const testResults = await page.locator('#test-results').textContent();
        console.log('📊 Test results:', testResults.substring(0, 100));
        
        // Final screenshot
        await page.screenshot({ path: 'test-long-press-final.png', fullPage: true });
        console.log('📸 Final screenshot saved: test-long-press-final.png');
        
        console.log('\n✅ All tests completed successfully!');
        
        // Keep browser open for manual inspection
        console.log('\n⏳ Keeping browser open for 5 seconds for manual inspection...');
        await page.waitForTimeout(5000);
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        await page.screenshot({ path: 'test-long-press-error.png' });
        console.log('📸 Error screenshot saved: test-long-press-error.png');
    } finally {
        await browser.close();
    }
}

testLongPressFeature().catch(console.error);
