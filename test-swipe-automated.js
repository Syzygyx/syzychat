const { chromium } = require('playwright');

async function testSwipeGestures() {
    console.log('🚀 Starting Swipe Gesture Test');
    console.log('=' .repeat(60));
    
    let browser;
    
    try {
        // Launch browser
        console.log('\n📱 Launching browser...');
        browser = await chromium.launch({ 
            headless: false,
            timeout: 30000
        });
        
        console.log('✅ Browser launched successfully');
        
        // Create mobile context (iPhone 12 viewport)
        const context = await browser.newContext({
            viewport: { width: 375, height: 667 },
            userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1',
            hasTouch: true
        });
        
        const page = await context.newPage();
        console.log('✅ Mobile context created (iPhone 12 viewport: 375x667)');
        
        // Enable console logging
        page.on('console', msg => {
            console.log(`  [Browser Console] ${msg.text()}`);
        });
        
        page.on('pageerror', error => {
            console.log(`  [Browser Error] ${error.message}`);
        });
        
        // Navigate to test page
        console.log('\n📄 Loading test page...');
        await page.goto('http://localhost:8080/test-swipe-gestures.html', {
            waitUntil: 'domcontentloaded',
            timeout: 10000
        });
        
        console.log('✅ Page loaded successfully');
        await page.waitForTimeout(2000);
        
        // Take initial screenshot
        await page.screenshot({ 
            path: 'swipe-test-initial.png',
            fullPage: true 
        });
        console.log('📸 Screenshot saved: swipe-test-initial.png');
        
        // Test 1: Swipe right to open left panel
        console.log('\n🧪 Test 1: Swipe Right to Open Left Panel');
        const centerPanel = await page.locator('#center-panel');
        const box = await centerPanel.boundingBox();
        
        if (box) {
            console.log('   Performing swipe right gesture...');
            // Start from left edge, swipe right
            await page.touchscreen.tap(box.x + 50, box.y + box.height / 2);
            await page.waitForTimeout(100);
            
            // Simulate swipe
            const startX = box.x + 50;
            const endX = box.x + box.width - 50;
            const y = box.y + box.height / 2;
            
            await page.touchscreen.tap(startX, y);
            await page.evaluate(async ({ startX, endX, y }) => {
                // Simulate touch swipe
                const centerPanel = document.getElementById('center-panel');
                
                // Touch start
                const touchStartEvent = new TouchEvent('touchstart', {
                    touches: [new Touch({
                        identifier: 0,
                        target: centerPanel,
                        clientX: startX,
                        clientY: y,
                        radiusX: 10,
                        radiusY: 10
                    })],
                    bubbles: true,
                    cancelable: true
                });
                centerPanel.dispatchEvent(touchStartEvent);
                
                await new Promise(resolve => setTimeout(resolve, 50));
                
                // Touch end
                const touchEndEvent = new TouchEvent('touchend', {
                    changedTouches: [new Touch({
                        identifier: 0,
                        target: centerPanel,
                        clientX: endX,
                        clientY: y,
                        radiusX: 10,
                        radiusY: 10
                    })],
                    bubbles: true,
                    cancelable: true
                });
                centerPanel.dispatchEvent(touchEndEvent);
            }, { startX, endX, y });
            
            await page.waitForTimeout(1000);
            
            // Check if left panel is now visible
            const leftPanelVisible = await page.evaluate(() => {
                return !window.syzyChat.panelSystem.leftPanelCollapsed;
            });
            
            console.log(`   Left panel visible: ${leftPanelVisible ? '✅ Yes' : '❌ No'}`);
            
            await page.screenshot({ 
                path: 'swipe-test-left-panel-open.png',
                fullPage: true 
            });
            console.log('📸 Screenshot saved: swipe-test-left-panel-open.png');
        }
        
        await page.waitForTimeout(1000);
        
        // Test 2: Swipe left to open right panel (should close left and open right)
        console.log('\n🧪 Test 2: Swipe Left to Open Right Panel');
        if (box) {
            console.log('   Performing swipe left gesture...');
            
            const startX = box.x + box.width - 50;
            const endX = box.x + 50;
            const y = box.y + box.height / 2;
            
            await page.evaluate(async ({ startX, endX, y }) => {
                const centerPanel = document.getElementById('center-panel');
                
                // Touch start
                const touchStartEvent = new TouchEvent('touchstart', {
                    touches: [new Touch({
                        identifier: 0,
                        target: centerPanel,
                        clientX: startX,
                        clientY: y,
                        radiusX: 10,
                        radiusY: 10
                    })],
                    bubbles: true,
                    cancelable: true
                });
                centerPanel.dispatchEvent(touchStartEvent);
                
                await new Promise(resolve => setTimeout(resolve, 50));
                
                // Touch end
                const touchEndEvent = new TouchEvent('touchend', {
                    changedTouches: [new Touch({
                        identifier: 0,
                        target: centerPanel,
                        clientX: endX,
                        clientY: y,
                        radiusX: 10,
                        radiusY: 10
                    })],
                    bubbles: true,
                    cancelable: true
                });
                centerPanel.dispatchEvent(touchEndEvent);
            }, { startX, endX, y });
            
            await page.waitForTimeout(1000);
            
            // Check if right panel is now visible
            const rightPanelVisible = await page.evaluate(() => {
                return !window.syzyChat.panelSystem.rightPanelCollapsed;
            });
            
            console.log(`   Right panel visible: ${rightPanelVisible ? '✅ Yes' : '❌ No'}`);
            
            await page.screenshot({ 
                path: 'swipe-test-right-panel-open.png',
                fullPage: true 
            });
            console.log('📸 Screenshot saved: swipe-test-right-panel-open.png');
        }
        
        await page.waitForTimeout(1000);
        
        // Test 3: Tap on chat area to close panels
        console.log('\n🧪 Test 3: Tap Chat Area to Close Panels');
        const chatMessages = await page.locator('#chat-messages');
        await chatMessages.click();
        await page.waitForTimeout(1000);
        
        const bothCollapsed = await page.evaluate(() => {
            return window.syzyChat.panelSystem.leftPanelCollapsed && 
                   window.syzyChat.panelSystem.rightPanelCollapsed;
        });
        
        console.log(`   Both panels collapsed: ${bothCollapsed ? '✅ Yes' : '❌ No'}`);
        
        await page.screenshot({ 
            path: 'swipe-test-panels-closed.png',
            fullPage: true 
        });
        console.log('📸 Screenshot saved: swipe-test-panels-closed.png');
        
        // Test 4: Test hamburger buttons still work
        console.log('\n🧪 Test 4: Hamburger Buttons Still Work');
        const leftToggle = await page.locator('#left-panel-toggle');
        await leftToggle.click();
        await page.waitForTimeout(1000);
        
        const leftPanelVisibleAfterToggle = await page.evaluate(() => {
            return !window.syzyChat.panelSystem.leftPanelCollapsed;
        });
        
        console.log(`   Left panel opened via button: ${leftPanelVisibleAfterToggle ? '✅ Yes' : '❌ No'}`);
        
        await page.screenshot({ 
            path: 'swipe-test-button-toggle.png',
            fullPage: true 
        });
        console.log('📸 Screenshot saved: swipe-test-button-toggle.png');
        
        console.log('\n✅ All tests completed successfully!');
        
    } catch (error) {
        console.error('\n❌ Test failed:', error);
        throw error;
    } finally {
        if (browser) {
            await browser.close();
            console.log('\n🔒 Browser closed');
        }
    }
}

// Run the tests
testSwipeGestures().then(() => {
    console.log('\n✅ Test execution completed');
    process.exit(0);
}).catch(error => {
    console.error('\n❌ Test execution failed:', error);
    process.exit(1);
});
