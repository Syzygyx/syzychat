#!/usr/bin/env node
/**
 * Test script for Mermaid .mmd file restriction
 * Tests that Mermaid rendering only works for .mmd files
 */

const { chromium } = require('playwright');
const path = require('path');
const http = require('http');
const fs = require('fs');
const url = require('url');

// Simple HTTP server to serve test files
function createServer(port = 8888) {
    const server = http.createServer((req, res) => {
        const parsedUrl = url.parse(req.url);
        let pathname = parsedUrl.pathname;
        
        // Default to index.html
        if (pathname === '/') {
            pathname = '/test-mermaid-mmd-restriction.html';
        }
        
        const filePath = path.join(__dirname, pathname);
        
        fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(404);
                res.end('File not found');
                return;
            }
            
            // Set content type based on extension
            const ext = path.extname(filePath);
            const contentTypes = {
                '.html': 'text/html',
                '.js': 'application/javascript',
                '.css': 'text/css',
                '.json': 'application/json',
                '.png': 'image/png',
                '.jpg': 'image/jpeg',
                '.gif': 'image/gif',
                '.svg': 'image/svg+xml'
            };
            
            res.writeHead(200, { 'Content-Type': contentTypes[ext] || 'text/plain' });
            res.end(data);
        });
    });
    
    return new Promise((resolve, reject) => {
        server.listen(port, (err) => {
            if (err) reject(err);
            else {
                console.log(`Server started on http://localhost:${port}`);
                resolve(server);
            }
        });
    });
}

async function runTests() {
    console.log('🧪 Starting Mermaid .mmd restriction tests...\n');
    
    let server;
    let browser;
    let passed = 0;
    let failed = 0;
    
    try {
        // Start server
        server = await createServer(8888);
        
        // Launch browser
        console.log('Launching browser...');
        browser = await chromium.launch({ headless: true });
        const context = await browser.newContext();
        const page = await context.newPage();
        
        // Listen to console messages
        page.on('console', msg => {
            const text = msg.text();
            if (text.includes('✅') || text.includes('❌') || text.includes('⚠️')) {
                console.log(`  ${text}`);
            }
        });
        
        // Navigate to test page
        console.log('Loading test page...\n');
        await page.goto('http://localhost:8888/test-mermaid-mmd-restriction.html');
        
        // Wait for tests to complete
        await page.waitForTimeout(3000);
        
        // Get test results
        const results = await page.evaluate(() => {
            const tests = [
                { id: 'test1', expectSuccess: true },
                { id: 'test2', expectSuccess: false },
                { id: 'test3', expectSuccess: false },
                { id: 'test4', expectSuccess: false },
                { id: 'test5', expectSuccess: true },
                { id: 'test6', expectSuccess: false },
                { id: 'test7', expectSuccess: true }
            ];
            
            return tests.map(test => {
                const statusEl = document.getElementById(`${test.id}-result`);
                const container = document.getElementById(`${test.id}-content`);
                const mermaidElements = container.querySelectorAll('.mermaid');
                const errorElements = container.querySelectorAll('.syzychat-mermaid-error, [style*="orange"]');
                const svgElements = container.querySelectorAll('svg');
                
                const status = statusEl.className.includes('success') ? 'success' : 
                              statusEl.className.includes('error') ? 'error' : 'unknown';
                
                return {
                    id: test.id,
                    status: status,
                    statusText: statusEl.textContent,
                    expectSuccess: test.expectSuccess,
                    hasMermaid: mermaidElements.length > 0,
                    hasError: errorElements.length > 0,
                    hasSvg: svgElements.length > 0
                };
            });
        });
        
        // Print results
        console.log('\n📊 Test Results:\n');
        console.log('─'.repeat(80));
        
        results.forEach((result, index) => {
            const testNum = index + 1;
            const icon = result.status === 'success' ? '✅' : '❌';
            console.log(`\nTest ${testNum} (${result.id}): ${icon} ${result.status.toUpperCase()}`);
            console.log(`  Status: ${result.statusText}`);
            console.log(`  Expected: ${result.expectSuccess ? 'Render' : 'Warning'}`);
            console.log(`  Has Mermaid: ${result.hasMermaid}, Has SVG: ${result.hasSvg}, Has Error: ${result.hasError}`);
            
            if (result.status === 'success') {
                passed++;
            } else {
                failed++;
            }
        });
        
        console.log('\n' + '─'.repeat(80));
        console.log(`\n📈 Summary: ${passed}/${results.length} tests passed, ${failed}/${results.length} tests failed\n`);
        
        // Take screenshot
        const screenshotPath = path.join(__dirname, 'test-results-mermaid-restriction.png');
        await page.screenshot({ path: screenshotPath, fullPage: true });
        console.log(`📸 Screenshot saved to: ${screenshotPath}\n`);
        
        if (failed === 0) {
            console.log('✅ All tests passed!\n');
        } else {
            console.log(`❌ ${failed} test(s) failed\n`);
        }
        
    } catch (error) {
        console.error('❌ Test error:', error);
        process.exit(1);
    } finally {
        // Cleanup
        if (browser) {
            await browser.close();
        }
        if (server) {
            server.close();
        }
    }
}

// Run tests
runTests().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});
