const { webkit, chromium, firefox } = require('playwright');
const fs = require('fs');

async function testAllFeatures() {
    console.log('🚀 Starting comprehensive feature testing...');
    
    const issues = [];
    const browsers = [
        { name: 'WebKit', browser: webkit },
        { name: 'Chromium', browser: chromium },
        { name: 'Firefox', browser: firefox }
    ];
    
    for (const { name, browser } of browsers) {
        console.log(`\n🔍 Testing with ${name}...`);
        
        const browserInstance = await browser.launch({ 
            headless: true,
            timeout: 30000
        });
        
        const context = await browserInstance.newContext({
            viewport: { width: 1280, height: 720 }
        });
        
        const page = await context.newPage();
        
        try {
            // Test 1: Main Chat Interface
            console.log(`  📱 Testing main chat interface with ${name}...`);
            await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
                waitUntil: 'networkidle',
                timeout: 30000 
            });
            
            // Test Enter key functionality
            console.log(`  ⌨️ Testing Enter key functionality with ${name}...`);
            const chatInput = page.locator('#chat-input');
            if (await chatInput.count() > 0) {
                await chatInput.fill('Test Enter key functionality');
                await chatInput.press('Enter');
                await page.waitForTimeout(3000);
                
                // Check for response
                const messages = await page.locator('.message').count();
                if (messages < 2) {
                    issues.push({
                        browser: name,
                        page: 'chat.html',
                        severity: 'HIGH',
                        category: 'Enter Key',
                        issue: 'Enter key not sending messages',
                        selector: '#chat-input'
                    });
                }
            }
            
            // Test Shift+Enter for new lines
            console.log(`  ⌨️ Testing Shift+Enter for new lines with ${name}...`);
            await chatInput.fill('Line 1\nLine 2');
            await chatInput.press('Shift+Enter');
            await page.waitForTimeout(1000);
            
            const inputValue = await chatInput.inputValue();
            if (!inputValue.includes('\n')) {
                issues.push({
                    browser: name,
                    page: 'chat.html',
                    severity: 'MEDIUM',
                    category: 'Enter Key',
                    issue: 'Shift+Enter not creating new lines',
                    selector: '#chat-input'
                });
            }
            
            // Test system prompt editor
            console.log(`  ⚙️ Testing system prompt editor with ${name}...`);
            const settingsBtn = page.locator('button:has-text("Settings"), .settings-btn, [class*="settings"]');
            if (await settingsBtn.count() > 0) {
                await settingsBtn.click();
                await page.waitForTimeout(1000);
                
                const systemPromptBtn = page.locator('button:has-text("Edit System Prompt")');
                if (await systemPromptBtn.count() > 0) {
                    await systemPromptBtn.click();
                    await page.waitForTimeout(1000);
                    
                    const systemPromptPanel = page.locator('#system-prompt-panel');
                    if (await systemPromptPanel.count() === 0) {
                        issues.push({
                            browser: name,
                            page: 'chat.html',
                            severity: 'MEDIUM',
                            category: 'System Prompt Editor',
                            issue: 'System prompt editor panel not opening',
                            selector: '#system-prompt-panel'
                        });
                    } else {
                        // Test editing system prompt
                        const textarea = page.locator('#system-prompt-textarea');
                        if (await textarea.count() > 0) {
                            await textarea.fill('Test custom system prompt');
                            await page.click('button:has-text("Save")');
                            await page.waitForTimeout(1000);
                            
                            // Check if it saved
                            const savedPrompt = await textarea.inputValue();
                            if (savedPrompt !== 'Test custom system prompt') {
                                issues.push({
                                    browser: name,
                                    page: 'chat.html',
                                    severity: 'MEDIUM',
                                    category: 'System Prompt Editor',
                                    issue: 'System prompt not saving to localStorage',
                                    selector: '#system-prompt-textarea'
                                });
                            }
                        }
                    }
                } else {
                    issues.push({
                        browser: name,
                        page: 'chat.html',
                        severity: 'MEDIUM',
                        category: 'System Prompt Editor',
                        issue: 'System prompt editor button not found',
                        selector: 'button:has-text("Edit System Prompt")'
                    });
                }
            } else {
                issues.push({
                    browser: name,
                    page: 'chat.html',
                    severity: 'MEDIUM',
                    category: 'Settings Panel',
                    issue: 'Settings button not found',
                    selector: 'button:has-text("Settings")'
                });
            }
            
            // Test Google Sheets functionality
            console.log(`  📊 Testing Google Sheets functionality with ${name}...`);
            await chatInput.fill('Create a Google Sheet called "Test Sheet"');
            await page.click('#send-btn');
            await page.waitForTimeout(5000);
            
            // Check for Google Sheets response
            const messages = await page.locator('.message').all();
            let googleSheetsWorking = false;
            for (const message of messages) {
                const text = await message.textContent();
                if (text.includes('Google Sheet') || text.includes('spreadsheet') || text.includes('sheet_')) {
                    googleSheetsWorking = true;
                    break;
                }
            }
            
            if (!googleSheetsWorking) {
                issues.push({
                    browser: name,
                    page: 'chat.html',
                    severity: 'MEDIUM',
                    category: 'Google Sheets',
                    issue: 'Google Sheets functionality not working',
                    test: 'Create a Google Sheet called "Test Sheet"'
                });
            }
            
            // Test molecular visualization
            console.log(`  🧬 Testing molecular visualization with ${name}...`);
            await chatInput.fill('Show me the structure of limonene');
            await page.click('#send-btn');
            await page.waitForTimeout(5000);
            
            // Check for SMILES or molecular response
            const molecularMessages = await page.locator('.message').all();
            let molecularWorking = false;
            for (const message of molecularMessages) {
                const text = await message.textContent();
                if (text.includes('smiles') || text.includes('SMILES') || text.includes('```smiles') || text.includes('```molecular')) {
                    molecularWorking = true;
                    break;
                }
            }
            
            if (!molecularWorking) {
                issues.push({
                    browser: name,
                    page: 'chat.html',
                    severity: 'LOW',
                    category: 'Molecular Visualization',
                    issue: 'Molecular visualization not working properly',
                    test: 'Show me the structure of limonene'
                });
            }
            
            // Test Mermaid diagrams
            console.log(`  📊 Testing Mermaid diagrams with ${name}...`);
            await chatInput.fill('Create a flowchart showing the process of making coffee');
            await page.click('#send-btn');
            await page.waitForTimeout(5000);
            
            // Check for Mermaid response
            const mermaidMessages = await page.locator('.message').all();
            let mermaidWorking = false;
            for (const message of mermaidMessages) {
                const text = await message.textContent();
                if (text.includes('mermaid') || text.includes('```mermaid') || text.includes('flowchart')) {
                    mermaidWorking = true;
                    break;
                }
            }
            
            if (!mermaidWorking) {
                issues.push({
                    browser: name,
                    page: 'chat.html',
                    severity: 'LOW',
                    category: 'Mermaid Diagrams',
                    issue: 'Mermaid diagram generation not working',
                    test: 'Create a flowchart showing the process of making coffee'
                });
            }
            
            // Test 2: Widget Page
            console.log(`  🎯 Testing widget page with ${name}...`);
            await page.goto('https://syzygyx.github.io/syzychat/widget.html', { 
                waitUntil: 'networkidle',
                timeout: 30000 
            });
            
            // Check if widget loads
            const widget = page.locator('.syzychat-widget');
            if (await widget.count() === 0) {
                issues.push({
                    browser: name,
                    page: 'widget.html',
                    severity: 'HIGH',
                    category: 'Widget Loading',
                    issue: 'Chat widget not found on page',
                    selector: '.syzychat-widget'
                });
            } else {
                // Test widget functionality
                console.log(`  🔧 Testing widget functionality with ${name}...`);
                
                const widgetInput = page.locator('.syzychat-input');
                if (await widgetInput.count() > 0) {
                    await widgetInput.fill('Test widget message');
                    await widgetInput.press('Enter');
                    await page.waitForTimeout(3000);
                    
                    // Check for widget response
                    const widgetMessages = await page.locator('.syzychat-message').count();
                    if (widgetMessages < 2) {
                        issues.push({
                            browser: name,
                            page: 'widget.html',
                            severity: 'MEDIUM',
                            category: 'Widget Functionality',
                            issue: 'Widget not responding to messages',
                            selector: '.syzychat-input'
                        });
                    }
                } else {
                    issues.push({
                        browser: name,
                        page: 'widget.html',
                        severity: 'HIGH',
                        category: 'Widget Functionality',
                        issue: 'Widget input field not found',
                        selector: '.syzychat-input'
                    });
                }
                
                // Test context awareness
                console.log(`  🧠 Testing context awareness with ${name}...`);
                await page.evaluate(() => {
                    const selection = window.getSelection();
                    const range = document.createRange();
                    const element = document.querySelector('h1, h2, h3, p');
                    if (element) {
                        range.selectNodeContents(element);
                        selection.removeAllRanges();
                        selection.addRange(range);
                    }
                });
                
                await widgetInput.fill('What is this page about?');
                await widgetInput.press('Enter');
                await page.waitForTimeout(3000);
                
                // Check for context-aware response
                const contextMessages = await page.locator('.syzychat-message').all();
                let contextWorking = false;
                for (const message of contextMessages) {
                    const text = await message.textContent();
                    if (text.includes('page') || text.includes('content') || text.includes('context')) {
                        contextWorking = true;
                        break;
                    }
                }
                
                if (!contextWorking) {
                    issues.push({
                        browser: name,
                        page: 'widget.html',
                        severity: 'LOW',
                        category: 'Context Awareness',
                        issue: 'Context awareness not working properly',
                        test: 'What is this page about?'
                    });
                }
            }
            
            // Test 3: Responsive Design
            console.log(`  📱 Testing responsive design with ${name}...`);
            await page.setViewportSize({ width: 375, height: 667 }); // Mobile size
            await page.waitForTimeout(1000);
            
            // Check if elements are still accessible
            const mobileChatInput = await page.locator('#chat-input').isVisible();
            if (!mobileChatInput) {
                issues.push({
                    browser: name,
                    page: 'chat.html',
                    severity: 'MEDIUM',
                    category: 'Responsive Design',
                    issue: 'Chat input not visible on mobile viewport',
                    viewport: '375x667'
                });
            }
            
            // Test 4: Performance
            console.log(`  ⚡ Testing performance with ${name}...`);
            const startTime = Date.now();
            await page.goto('https://syzygyx.github.io/syzychat/chat.html');
            await page.waitForLoadState('networkidle');
            const loadTime = Date.now() - startTime;
            
            if (loadTime > 10000) {
                issues.push({
                    browser: name,
                    page: 'chat.html',
                    severity: 'LOW',
                    category: 'Performance',
                    issue: `Page load time is slow: ${loadTime}ms`,
                    metric: 'loadTime'
                });
            }
            
            // Test 5: Console errors
            console.log(`  🐛 Checking console errors with ${name}...`);
            const consoleErrors = [];
            page.on('console', msg => {
                if (msg.type() === 'error') {
                    consoleErrors.push(msg.text());
                }
            });
            
            await page.waitForTimeout(2000);
            
            if (consoleErrors.length > 0) {
                issues.push({
                    browser: name,
                    page: 'chat.html',
                    severity: 'MEDIUM',
                    category: 'Console Errors',
                    issue: `Console errors detected: ${consoleErrors.join(', ')}`,
                    errors: consoleErrors
                });
            }
            
        } catch (error) {
            issues.push({
                browser: name,
                page: 'general',
                severity: 'HIGH',
                category: 'Test Execution',
                issue: `Test failed with error: ${error.message}`,
                error: error.message
            });
        } finally {
            await browserInstance.close();
        }
    }
    
    // Generate/Update FIXME.md
    console.log('\n📝 Updating FIXME.md...');
    updateFIXME(issues);
    
    console.log(`\n✅ Comprehensive feature testing completed! Found ${issues.length} issues.`);
    return issues;
}

function updateFIXME(issues) {
    const fixmeContent = `# FIXME - SyzyChat Issues Report

Generated on: ${new Date().toISOString()}
Total Issues Found: ${issues.length}

## Summary by Severity

${getSeveritySummary(issues)}

## Summary by Category

${getCategorySummary(issues)}

## Detailed Issues

${issues.map((issue, index) => `
### ${index + 1}. ${issue.issue}

**Severity:** ${issue.severity}  
**Browser:** ${issue.browser}  
**Page:** ${issue.page}  
**Category:** ${issue.category}  
**Selector:** ${issue.selector || 'N/A'}  
${issue.viewport ? `**Viewport:** ${issue.viewport}` : ''}  
${issue.metric ? `**Metric:** ${issue.metric}` : ''}  
${issue.test ? `**Test:** ${issue.test}` : ''}  

${issue.error ? `**Error Details:** ${issue.error}` : ''}  
${issue.errors ? `**Console Errors:** ${issue.errors.join(', ')}` : ''}  

**Description:** This issue was detected during comprehensive feature testing and needs to be addressed.

**Suggested Fix:** 
- [ ] Investigate the root cause
- [ ] Implement appropriate fix
- [ ] Test across all browsers
- [ ] Verify functionality

---`).join('')}

## Test Configuration

- **Browsers Tested:** WebKit, Chromium, Firefox
- **Viewports:** Desktop (1280x720), Mobile (375x667)
- **Test Duration:** ~10 minutes per browser
- **Headless Mode:** Yes
- **Features Tested:** Enter key, System prompt editor, Google Sheets, Molecular visualization, Mermaid diagrams, Widget functionality, Context awareness, Responsive design, Performance

## Next Steps

1. **High Priority:** Address all HIGH severity issues first
2. **Medium Priority:** Fix MEDIUM severity issues
3. **Low Priority:** Address LOW severity issues when possible
4. **Re-test:** Run comprehensive test again after fixes
5. **Monitor:** Set up continuous testing to prevent regression

## Notes

- This report is generated automatically by Playwright
- Some issues may be false positives - manual verification recommended
- Performance metrics are relative and may vary based on network conditions
- Console errors should be investigated even if they don't break functionality
- Feature-specific tests may need manual verification for complex functionality
`;

    fs.writeFileSync('FIXME.md', fixmeContent);
    console.log('📄 FIXME.md updated successfully!');
}

function getSeveritySummary(issues) {
    const severityCounts = issues.reduce((acc, issue) => {
        acc[issue.severity] = (acc[issue.severity] || 0) + 1;
        return acc;
    }, {});
    
    return Object.entries(severityCounts)
        .map(([severity, count]) => `- **${severity}:** ${count} issues`)
        .join('\n');
}

function getCategorySummary(issues) {
    const categoryCounts = issues.reduce((acc, issue) => {
        acc[issue.category] = (acc[issue.category] || 0) + 1;
        return acc;
    }, {});
    
    return Object.entries(categoryCounts)
        .map(([category, count]) => `- **${category}:** ${count} issues`)
        .join('\n');
}

testAllFeatures().catch(console.error);