const { chromium, webkit, devices } = require('playwright');

/**
 * Comprehensive test for mobile messaging functionality
 * Tests the SyzyChat widget's ability to send messages on mobile devices
 */

async function testMobileMessaging() {
    console.log('🚀 Starting Mobile Messaging Test Suite');
    console.log('=' .repeat(60));
    
    let browser;
    let results = {
        passed: 0,
        failed: 0,
        tests: []
    };
    
    try {
        // Launch browser
        console.log('\n📱 Launching browser...');
        browser = await chromium.launch({ 
            headless: true,
            timeout: 60000
        });
        
        // Test 1: iPhone 12 - Portrait Mode
        console.log('\n' + '='.repeat(60));
        console.log('TEST 1: iPhone 12 - Portrait Mode Message Sending');
        console.log('='.repeat(60));
        const test1Result = await testMobileDevice(browser, {
            name: 'iPhone 12',
            device: devices['iPhone 12'],
            testName: 'iPhone 12 Portrait'
        });
        results.tests.push(test1Result);
        if (test1Result.passed) results.passed++; else results.failed++;
        
        // Test 2: iPhone 12 - Landscape Mode
        console.log('\n' + '='.repeat(60));
        console.log('TEST 2: iPhone 12 - Landscape Mode Message Sending');
        console.log('='.repeat(60));
        const test2Result = await testMobileDevice(browser, {
            name: 'iPhone 12 Landscape',
            device: {
                ...devices['iPhone 12'],
                viewport: { width: 844, height: 390 }
            },
            testName: 'iPhone 12 Landscape'
        });
        results.tests.push(test2Result);
        if (test2Result.passed) results.passed++; else results.failed++;
        
        // Test 3: Pixel 5 - Android Device
        console.log('\n' + '='.repeat(60));
        console.log('TEST 3: Pixel 5 - Android Device Message Sending');
        console.log('='.repeat(60));
        const test3Result = await testMobileDevice(browser, {
            name: 'Pixel 5',
            device: devices['Pixel 5'],
            testName: 'Pixel 5'
        });
        results.tests.push(test3Result);
        if (test3Result.passed) results.passed++; else results.failed++;
        
        // Test 4: iPad (tablet) - Larger Mobile Device
        console.log('\n' + '='.repeat(60));
        console.log('TEST 4: iPad - Tablet Message Sending');
        console.log('='.repeat(60));
        const test4Result = await testMobileDevice(browser, {
            name: 'iPad',
            device: devices['iPad Pro'],
            testName: 'iPad Pro'
        });
        results.tests.push(test4Result);
        if (test4Result.passed) results.passed++; else results.failed++;
        
        // Test 5: Desktop Comparison
        console.log('\n' + '='.repeat(60));
        console.log('TEST 5: Desktop - Message Sending (Baseline)');
        console.log('='.repeat(60));
        const test5Result = await testDesktopDevice(browser);
        results.tests.push(test5Result);
        if (test5Result.passed) results.passed++; else results.failed++;
        
    } catch (error) {
        console.error('\n❌ Test suite failed with error:', error.message);
        console.error(error.stack);
    } finally {
        if (browser) {
            await browser.close();
        }
    }
    
    // Print Summary
    console.log('\n' + '='.repeat(60));
    console.log('TEST SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total Tests: ${results.tests.length}`);
    console.log(`✅ Passed: ${results.passed}`);
    console.log(`❌ Failed: ${results.failed}`);
    console.log('\nDetailed Results:');
    results.tests.forEach((test, index) => {
        const status = test.passed ? '✅' : '❌';
        console.log(`  ${status} ${test.name}`);
        if (!test.passed) {
            console.log(`     Issue: ${test.error}`);
        }
    });
    console.log('='.repeat(60));
    
    // Exit with appropriate code
    process.exit(results.failed > 0 ? 1 : 0);
}

async function testMobileDevice(browser, config) {
    const { name, device, testName } = config;
    const result = {
        name: testName,
        passed: false,
        error: null,
        details: {}
    };
    
    let context, page;
    
    try {
        // Create context with mobile device settings
        context = await browser.newContext({
            ...device,
            locale: 'en-US'
        });
        
        page = await context.newPage();
        
        // Enable console logging
        page.on('console', msg => {
            console.log(`  [Console] ${msg.text()}`);
        });
        
        page.on('pageerror', error => {
            console.log(`  [Error] ${error.message}`);
        });
        
        // Navigate to test page
        console.log(`  📄 Loading test-mobile-widget.html...`);
        await page.goto('http://localhost:8080/test-mobile-widget.html', {
            waitUntil: 'domcontentloaded',
            timeout: 30000
        });
        
        console.log(`  ⏳ Waiting for widget initialization...`);
        await page.waitForTimeout(2000);
        
        // Check if widget button exists
        const widgetButton = page.locator('#syzychat-button');
        const buttonCount = await widgetButton.count();
        console.log(`  🔍 Widget button found: ${buttonCount > 0}`);
        
        if (buttonCount === 0) {
            throw new Error('Widget button not found on page');
        }
        
        // Take screenshot before opening
        await page.screenshot({ 
            path: `test-mobile-${testName.replace(/\s+/g, '-').toLowerCase()}-before.png`,
            fullPage: true 
        });
        console.log(`  📸 Screenshot saved: test-mobile-${testName.replace(/\s+/g, '-').toLowerCase()}-before.png`);
        
        // Click widget button to open chat
        console.log(`  🖱️  Clicking widget button to open chat...`);
        await widgetButton.click();
        await page.waitForTimeout(1000);
        
        // Verify chat container is visible
        const chatContainer = page.locator('#syzychat-container.open');
        const isOpen = await chatContainer.count() > 0;
        console.log(`  🔍 Chat container open: ${isOpen}`);
        
        if (!isOpen) {
            throw new Error('Chat container did not open');
        }
        
        // Take screenshot with chat open
        await page.screenshot({ 
            path: `test-mobile-${testName.replace(/\s+/g, '-').toLowerCase()}-open.png`,
            fullPage: true 
        });
        console.log(`  📸 Screenshot saved: test-mobile-${testName.replace(/\s+/g, '-').toLowerCase()}-open.png`);
        
        // Check if input field exists
        const inputField = page.locator('#syzychat-input');
        const inputCount = await inputField.count();
        console.log(`  🔍 Input field found: ${inputCount > 0}`);
        
        if (inputCount === 0) {
            throw new Error('Input field not found');
        }
        
        // Check if input field is visible
        const isInputVisible = await inputField.isVisible();
        console.log(`  🔍 Input field visible: ${isInputVisible}`);
        
        if (!isInputVisible) {
            throw new Error('Input field is not visible');
        }
        
        // Get viewport information
        const viewportInfo = await page.evaluate(() => {
            return {
                innerWidth: window.innerWidth,
                innerHeight: window.innerHeight,
                visualViewport: window.visualViewport ? {
                    width: window.visualViewport.width,
                    height: window.visualViewport.height
                } : null,
                isIOS: /iPad|iPhone|iPod/.test(navigator.userAgent)
            };
        });
        console.log(`  📊 Viewport: ${viewportInfo.innerWidth}x${viewportInfo.innerHeight}`);
        console.log(`  📊 Visual Viewport: ${viewportInfo.visualViewport ? 
            `${viewportInfo.visualViewport.width}x${viewportInfo.visualViewport.height}` : 'N/A'}`);
        console.log(`  📊 iOS Detected: ${viewportInfo.isIOS}`);
        
        // Focus on input field (simulates keyboard appearance)
        console.log(`  ⌨️  Focusing on input field...`);
        await inputField.click();
        await page.waitForTimeout(500);
        
        // Type a test message
        const testMessage = 'Hello from mobile test! This is a test message.';
        console.log(`  ⌨️  Typing test message...`);
        await inputField.fill(testMessage);
        await page.waitForTimeout(500);
        
        // Verify the message was typed
        const inputValue = await inputField.inputValue();
        console.log(`  🔍 Input value: "${inputValue}"`);
        
        if (inputValue !== testMessage) {
            throw new Error(`Message not typed correctly. Expected: "${testMessage}", Got: "${inputValue}"`);
        }
        
        // Take screenshot with message typed
        await page.screenshot({ 
            path: `test-mobile-${testName.replace(/\s+/g, '-').toLowerCase()}-typed.png`,
            fullPage: true 
        });
        console.log(`  📸 Screenshot saved: test-mobile-${testName.replace(/\s+/g, '-').toLowerCase()}-typed.png`);
        
        // Check if input is still visible after focus
        const isStillVisible = await inputField.isVisible();
        console.log(`  🔍 Input still visible after typing: ${isStillVisible}`);
        
        if (!isStillVisible) {
            throw new Error('Input field became hidden after typing (keyboard occlusion issue)');
        }
        
        // Get input field bounding box
        const boundingBox = await inputField.boundingBox();
        console.log(`  📊 Input field position: x=${boundingBox.x}, y=${boundingBox.y}`);
        console.log(`  📊 Input field size: width=${boundingBox.width}, height=${boundingBox.height}`);
        
        // Check if send button exists and is visible
        const sendButton = page.locator('#syzychat-send');
        const sendButtonVisible = await sendButton.isVisible();
        console.log(`  🔍 Send button visible: ${sendButtonVisible}`);
        
        if (!sendButtonVisible) {
            throw new Error('Send button is not visible');
        }
        
        // Click send button
        console.log(`  🖱️  Clicking send button...`);
        await sendButton.click();
        await page.waitForTimeout(1000);
        
        // Verify message was sent (check if input is cleared)
        const inputAfterSend = await inputField.inputValue();
        console.log(`  🔍 Input cleared after send: ${inputAfterSend === ''}`);
        
        // Check for message in chat
        const userMessage = page.locator('.syzychat-message.user');
        const messageCount = await userMessage.count();
        console.log(`  🔍 User messages in chat: ${messageCount}`);
        
        if (messageCount === 0) {
            throw new Error('User message not found in chat after sending');
        }
        
        // Take final screenshot
        await page.screenshot({ 
            path: `test-mobile-${testName.replace(/\s+/g, '-').toLowerCase()}-sent.png`,
            fullPage: true 
        });
        console.log(`  📸 Screenshot saved: test-mobile-${testName.replace(/\s+/g, '-').toLowerCase()}-sent.png`);
        
        // All checks passed
        result.passed = true;
        result.details = {
            viewport: viewportInfo,
            inputVisible: isInputVisible,
            messageSent: messageCount > 0
        };
        
        console.log(`  ✅ TEST PASSED: ${testName}`);
        
    } catch (error) {
        result.error = error.message;
        console.log(`  ❌ TEST FAILED: ${testName}`);
        console.log(`  Error: ${error.message}`);
        
        // Try to take error screenshot
        if (page) {
            try {
                await page.screenshot({ 
                    path: `test-mobile-${testName.replace(/\s+/g, '-').toLowerCase()}-error.png`,
                    fullPage: true 
                });
                console.log(`  📸 Error screenshot saved`);
            } catch (screenshotError) {
                console.log(`  ⚠️  Could not save error screenshot: ${screenshotError.message}`);
            }
        }
    } finally {
        if (context) {
            await context.close();
        }
    }
    
    return result;
}

async function testDesktopDevice(browser) {
    const result = {
        name: 'Desktop (1920x1080)',
        passed: false,
        error: null,
        details: {}
    };
    
    let context, page;
    
    try {
        // Create desktop context
        context = await browser.newContext({
            viewport: { width: 1920, height: 1080 }
        });
        
        page = await context.newPage();
        
        // Enable console logging
        page.on('console', msg => {
            console.log(`  [Console] ${msg.text()}`);
        });
        
        console.log(`  📄 Loading test-mobile-widget.html on desktop...`);
        await page.goto('http://localhost:8080/test-mobile-widget.html', {
            waitUntil: 'domcontentloaded',
            timeout: 30000
        });
        
        await page.waitForTimeout(2000);
        
        // Click widget button
        const widgetButton = page.locator('#syzychat-button');
        console.log(`  🖱️  Opening widget...`);
        await widgetButton.click();
        await page.waitForTimeout(1000);
        
        // Take screenshot
        await page.screenshot({ 
            path: 'test-desktop-open.png',
            fullPage: true 
        });
        console.log(`  📸 Screenshot saved: test-desktop-open.png`);
        
        // Type and send message
        const inputField = page.locator('#syzychat-input');
        await inputField.fill('Desktop test message');
        
        await page.screenshot({ 
            path: 'test-desktop-typed.png',
            fullPage: true 
        });
        
        const sendButton = page.locator('#syzychat-send');
        await sendButton.click();
        await page.waitForTimeout(1000);
        
        // Verify message sent
        const userMessage = page.locator('.syzychat-message.user');
        const messageCount = await userMessage.count();
        console.log(`  🔍 User messages in chat: ${messageCount}`);
        
        await page.screenshot({ 
            path: 'test-desktop-sent.png',
            fullPage: true 
        });
        console.log(`  📸 Screenshot saved: test-desktop-sent.png`);
        
        if (messageCount > 0) {
            result.passed = true;
            console.log(`  ✅ TEST PASSED: Desktop`);
        } else {
            throw new Error('Message not sent on desktop');
        }
        
    } catch (error) {
        result.error = error.message;
        console.log(`  ❌ TEST FAILED: Desktop`);
        console.log(`  Error: ${error.message}`);
    } finally {
        if (context) {
            await context.close();
        }
    }
    
    return result;
}

// Run the test suite
testMobileMessaging();
