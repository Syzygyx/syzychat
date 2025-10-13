const { chromium } = require('playwright');

async function testMobilePanelCollapse() {
    console.log('🔍 Running mobile panel collapse test...');
    
    const browser = await chromium.launch({ 
        headless: true,
        timeout: 30000
    });
    
    try {
        // Test 1: Mobile viewport (collapsed by default)
        console.log('\n📱 Test 1: Mobile viewport (width: 375px)');
        const mobileContext = await browser.newContext({
            viewport: { width: 375, height: 667 }
        });
        const mobilePage = await mobileContext.newPage();
        
        mobilePage.on('console', msg => {
            console.log(`  [Mobile] ${msg.text()}`);
        });
        
        await mobilePage.goto('file://' + __dirname + '/test-mobile-panel.html', { 
            waitUntil: 'networkidle',
            timeout: 30000 
        });
        
        await mobilePage.waitForTimeout(2000);
        
        // Check if both panels are collapsed
        const mobileLeftCollapsed = await mobilePage.evaluate(() => {
            return window.syzyChat && window.syzyChat.panelSystem.leftPanelCollapsed;
        });
        
        const mobileRightCollapsed = await mobilePage.evaluate(() => {
            return window.syzyChat && window.syzyChat.panelSystem.rightPanelCollapsed;
        });
        
        // Check if isMobileDevice returns true
        const isMobile = await mobilePage.evaluate(() => {
            return window.syzyChat && window.syzyChat.isMobileDevice();
        });
        
        console.log('  Is mobile device:', isMobile);
        console.log('  Left panel collapsed:', mobileLeftCollapsed);
        console.log('  Right panel collapsed:', mobileRightCollapsed);
        
        if (mobileLeftCollapsed && mobileRightCollapsed && isMobile) {
            console.log('  ✅ PASS: Both panels correctly collapsed on mobile');
        } else {
            console.log('  ❌ FAIL: Both panels should be collapsed on mobile');
        }
        
        await mobilePage.screenshot({ path: 'test-mobile-panel-mobile.png' });
        console.log('  📸 Screenshot saved: test-mobile-panel-mobile.png');
        
        await mobileContext.close();
        
        // Test 2: Desktop viewport (visible by default)
        console.log('\n💻 Test 2: Desktop viewport (width: 1280px)');
        const desktopContext = await browser.newContext({
            viewport: { width: 1280, height: 720 }
        });
        const desktopPage = await desktopContext.newPage();
        
        desktopPage.on('console', msg => {
            console.log(`  [Desktop] ${msg.text()}`);
        });
        
        await desktopPage.goto('file://' + __dirname + '/test-mobile-panel.html', { 
            waitUntil: 'networkidle',
            timeout: 30000 
        });
        
        await desktopPage.waitForTimeout(2000);
        
        // Check if left panel is visible
        const desktopCollapsed = await desktopPage.evaluate(() => {
            return window.syzyChat && window.syzyChat.panelSystem.leftPanelCollapsed;
        });
        
        // Check if isMobileDevice returns false
        const isDesktop = await desktopPage.evaluate(() => {
            return window.syzyChat && !window.syzyChat.isMobileDevice();
        });
        
        console.log('  Is desktop device:', isDesktop);
        console.log('  Left panel collapsed:', desktopCollapsed);
        
        if (!desktopCollapsed && isDesktop) {
            console.log('  ✅ PASS: Left panel correctly visible on desktop');
        } else {
            console.log('  ❌ FAIL: Left panel should be visible on desktop');
        }
        
        await desktopPage.screenshot({ path: 'test-mobile-panel-desktop.png' });
        console.log('  📸 Screenshot saved: test-mobile-panel-desktop.png');
        
        // Test 3: Toggle functionality on mobile
        console.log('\n🔄 Test 3: Manual toggle on mobile');
        const togglePage = await browser.newPage();
        await togglePage.setViewportSize({ width: 375, height: 667 });
        
        togglePage.on('console', msg => {
            console.log(`  [Toggle] ${msg.text()}`);
        });
        
        await togglePage.goto('file://' + __dirname + '/test-mobile-panel.html', { 
            waitUntil: 'networkidle',
            timeout: 30000 
        });
        
        await togglePage.waitForTimeout(2000);
        
        // Check initial state (should be collapsed)
        const initialCollapsed = await togglePage.evaluate(() => {
            return window.syzyChat && window.syzyChat.panelSystem.leftPanelCollapsed;
        });
        console.log('  Initial state - collapsed:', initialCollapsed);
        
        // Click toggle button
        const toggleButton = await togglePage.locator('#left-panel-toggle');
        if (await toggleButton.count() > 0) {
            await toggleButton.click();
            await togglePage.waitForTimeout(500);
            
            // Check if panel is now visible
            const afterToggle = await togglePage.evaluate(() => {
                return window.syzyChat && window.syzyChat.panelSystem.leftPanelCollapsed;
            });
            console.log('  After toggle - collapsed:', afterToggle);
            
            if (initialCollapsed && !afterToggle) {
                console.log('  ✅ PASS: Toggle button works correctly on mobile');
            } else {
                console.log('  ❌ FAIL: Toggle button should change panel state');
            }
        } else {
            console.log('  ⚠️  SKIP: Toggle button not found');
        }
        
        await desktopContext.close();
        
        console.log('\n✅ Mobile panel collapse test completed');
        
    } catch (error) {
        console.error('❌ Mobile panel test failed:', error.message);
        console.error(error.stack);
    } finally {
        await browser.close();
    }
}

testMobilePanelCollapse();
