/**
 * Comprehensive AI Backend Integration Tests
 * Tests the AI backend functionality including error handling, retries, and timeouts
 */

const { chromium } = require('playwright');

// Test configuration
const TEST_CONFIG = {
    url: 'https://syzygyx.github.io/syzychat/chat.html',
    timeout: 60000,
    headless: true
};

/**
 * Test runner
 */
async function runTests() {
    console.log('=================================');
    console.log('AI Backend Integration Tests');
    console.log('=================================\n');

    const results = {
        total: 0,
        passed: 0,
        failed: 0,
        errors: []
    };

    const browser = await chromium.launch({ headless: TEST_CONFIG.headless });
    
    try {
        // Test 1: Check AI Status
        await runTest('AI Status Check', async () => {
            const page = await browser.newPage();
            try {
                await page.goto(TEST_CONFIG.url, { waitUntil: 'networkidle', timeout: TEST_CONFIG.timeout });
                await page.waitForTimeout(3000); // Wait for initialization
                
                const statusResult = await page.evaluate(async () => {
                    if (!window.syzyChat) {
                        throw new Error('SyzyChat not initialized');
                    }
                    
                    const status = await window.syzyChat.checkAIStatus();
                    return {
                        status: status,
                        aiStatus: window.syzyChat.aiStatus,
                        hasBackendUrl: !!window.syzyChat.options.backendUrl
                    };
                });
                
                if (!statusResult.hasBackendUrl) {
                    throw new Error('Backend URL not configured');
                }
                
                console.log(`  ✓ Backend URL configured: ${statusResult.hasBackendUrl}`);
                console.log(`  ✓ AI Status: ${statusResult.aiStatus.available ? 'Available' : 'Unavailable'}`);
                console.log(`  ✓ Error count: ${statusResult.aiStatus.errorCount}`);
                
                return true;
            } finally {
                await page.close();
            }
        }, results);

        // Test 2: Send Message and Get Response
        await runTest('Send Message and Get AI Response', async () => {
            const page = await browser.newPage();
            try {
                await page.goto(TEST_CONFIG.url, { waitUntil: 'networkidle', timeout: TEST_CONFIG.timeout });
                await page.waitForTimeout(3000);
                
                const messageResult = await page.evaluate(async () => {
                    if (!window.syzyChat) {
                        throw new Error('SyzyChat not initialized');
                    }
                    
                    try {
                        const response = await window.syzyChat.getAIResponse('Hello, this is a test message');
                        return {
                            success: true,
                            response: response,
                            length: response.length
                        };
                    } catch (error) {
                        return {
                            success: false,
                            error: error.message
                        };
                    }
                });
                
                if (!messageResult.success) {
                    throw new Error(`AI response failed: ${messageResult.error}`);
                }
                
                if (messageResult.length === 0) {
                    throw new Error('AI response was empty');
                }
                
                console.log(`  ✓ Response received (${messageResult.length} characters)`);
                console.log(`  ✓ Response preview: ${messageResult.response.substring(0, 100)}...`);
                
                return true;
            } finally {
                await page.close();
            }
        }, results);

        // Test 3: Test Error Handling
        await runTest('Error Handling for Invalid Backend', async () => {
            const page = await browser.newPage();
            try {
                await page.goto(TEST_CONFIG.url, { waitUntil: 'networkidle', timeout: TEST_CONFIG.timeout });
                await page.waitForTimeout(3000);
                
                const errorResult = await page.evaluate(async () => {
                    if (!window.syzyChat) {
                        throw new Error('SyzyChat not initialized');
                    }
                    
                    // Save original backend URL
                    const originalUrl = window.syzyChat.options.backendUrl;
                    
                    // Set invalid backend URL
                    window.syzyChat.options.backendUrl = 'https://invalid-url-that-does-not-exist.com';
                    
                    try {
                        await window.syzyChat.getAIResponse('Test message');
                        return {
                            caughtError: false
                        };
                    } catch (error) {
                        // Restore original URL
                        window.syzyChat.options.backendUrl = originalUrl;
                        return {
                            caughtError: true,
                            errorMessage: error.message
                        };
                    }
                });
                
                if (!errorResult.caughtError) {
                    throw new Error('Error was not properly caught and handled');
                }
                
                console.log(`  ✓ Error properly caught: ${errorResult.errorMessage}`);
                
                return true;
            } finally {
                await page.close();
            }
        }, results);

        // Test 4: Test Timeout Handling
        await runTest('Timeout Handling', async () => {
            const page = await browser.newPage();
            try {
                await page.goto(TEST_CONFIG.url, { waitUntil: 'networkidle', timeout: TEST_CONFIG.timeout });
                await page.waitForTimeout(3000);
                
                // This test verifies that the timeout mechanism exists
                const timeoutCheck = await page.evaluate(() => {
                    if (!window.syzyChat) {
                        throw new Error('SyzyChat not initialized');
                    }
                    
                    // Check if the getAIResponse method has timeout logic
                    const sourceCode = window.syzyChat.getAIResponse.toString();
                    const hasTimeout = sourceCode.includes('AbortController') || sourceCode.includes('timeout');
                    
                    return {
                        hasTimeoutLogic: hasTimeout
                    };
                });
                
                if (!timeoutCheck.hasTimeoutLogic) {
                    throw new Error('Timeout logic not found in getAIResponse method');
                }
                
                console.log(`  ✓ Timeout logic implemented`);
                
                return true;
            } finally {
                await page.close();
            }
        }, results);

        // Test 5: Test Conversation Title Generation
        await runTest('Conversation Title Generation', async () => {
            const page = await browser.newPage();
            try {
                await page.goto(TEST_CONFIG.url, { waitUntil: 'networkidle', timeout: TEST_CONFIG.timeout });
                await page.waitForTimeout(3000);
                
                const titleResult = await page.evaluate(async () => {
                    if (!window.syzyChat) {
                        throw new Error('SyzyChat not initialized');
                    }
                    
                    const title = await window.syzyChat.generateConversationTitle('How do I write a Python function?');
                    return {
                        title: title,
                        length: title.length
                    };
                });
                
                if (!titleResult.title || titleResult.title.length === 0) {
                    throw new Error('Title generation returned empty result');
                }
                
                if (titleResult.length > 100) {
                    throw new Error(`Title is too long: ${titleResult.length} characters`);
                }
                
                console.log(`  ✓ Title generated: "${titleResult.title}"`);
                console.log(`  ✓ Title length: ${titleResult.length} characters`);
                
                return true;
            } finally {
                await page.close();
            }
        }, results);

        // Test 6: Test AI Status Light Updates
        await runTest('AI Status Light Updates', async () => {
            const page = await browser.newPage();
            try {
                await page.goto(TEST_CONFIG.url, { waitUntil: 'networkidle', timeout: TEST_CONFIG.timeout });
                await page.waitForTimeout(3000);
                
                const statusLightResult = await page.evaluate(async () => {
                    if (!window.syzyChat) {
                        throw new Error('SyzyChat not initialized');
                    }
                    
                    // Check AI status
                    await window.syzyChat.checkAIStatus();
                    
                    // Check if status light exists
                    const statusLight = document.getElementById('ai-status-light');
                    
                    return {
                        exists: !!statusLight,
                        className: statusLight ? statusLight.className : null,
                        innerHTML: statusLight ? statusLight.innerHTML : null
                    };
                });
                
                if (!statusLightResult.exists) {
                    throw new Error('AI status light element not found');
                }
                
                console.log(`  ✓ Status light exists`);
                console.log(`  ✓ Status class: ${statusLightResult.className}`);
                console.log(`  ✓ Status indicator: ${statusLightResult.innerHTML}`);
                
                return true;
            } finally {
                await page.close();
            }
        }, results);

    } finally {
        await browser.close();
    }

    // Print summary
    console.log('\n=================================');
    console.log('Test Summary');
    console.log('=================================');
    console.log(`Total: ${results.total}`);
    console.log(`Passed: ${results.passed} ✓`);
    console.log(`Failed: ${results.failed} ✗`);
    console.log(`Success Rate: ${((results.passed / results.total) * 100).toFixed(1)}%`);
    
    if (results.errors.length > 0) {
        console.log('\n=================================');
        console.log('Failed Tests:');
        console.log('=================================');
        results.errors.forEach(error => {
            console.log(`\n❌ ${error.name}`);
            console.log(`   ${error.message}`);
        });
    }
    
    return results.failed === 0 ? 0 : 1;
}

/**
 * Run a single test
 */
async function runTest(name, testFn, results) {
    results.total++;
    console.log(`\nTest ${results.total}: ${name}`);
    try {
        await testFn();
        results.passed++;
        console.log(`✓ PASSED\n`);
    } catch (error) {
        results.failed++;
        results.errors.push({ name, message: error.message });
        console.log(`✗ FAILED: ${error.message}\n`);
    }
}

// Run tests
if (require.main === module) {
    runTests().then(exitCode => {
        process.exit(exitCode);
    }).catch(error => {
        console.error('Test runner error:', error);
        process.exit(1);
    });
}

module.exports = { runTests };
