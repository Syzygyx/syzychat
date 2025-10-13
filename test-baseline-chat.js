const { chromium } = require('playwright');
const fs = require('fs');

async function testBaselineChat() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🧪 Testing SyzyChat with Baseline Questions...');
  console.log('==============================================');
  
  // Load baseline questions
  const baseline = JSON.parse(fs.readFileSync('baseline.json', 'utf8'));
  const results = {
    test_suite: baseline.test_suite,
    version: baseline.version,
    timestamp: new Date().toISOString(),
    total_tests: baseline.tests.length,
    passed: 0,
    failed: 0,
    skipped: 0,
    results: []
  };
  
  const errors = [];
  const warnings = [];
  
  // Capture console messages
  page.on('console', msg => {
    const type = msg.type();
    const text = msg.text();
    
    if (type === 'error') {
      errors.push(text);
      console.log(`❌ ERROR: ${text}`);
    } else if (type === 'warning') {
      warnings.push(text);
      console.log(`⚠️ WARNING: ${text}`);
    }
  });
  
  try {
    console.log('\n🌐 Loading SyzyChat...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    console.log('\n⏳ Waiting for initialization...');
    await page.waitForTimeout(5000);
    
    // Check if SyzyChat is working
    const syzyChatStatus = await page.evaluate(() => {
      return {
        syzyChatExists: typeof window.syzyChat !== 'undefined',
        syzyChatInitialized: window.syzyChat ? window.syzyChat.initialized : false,
        chatInput: !!document.getElementById('chat-input'),
        sendButton: !!document.querySelector('.btn-send, #send-button')
      };
    });
    
    if (!syzyChatStatus.syzyChatExists) {
      throw new Error('SyzyChat not loaded');
    }
    
    console.log('✅ SyzyChat loaded successfully');
    
    // Test each baseline question
    for (let i = 0; i < baseline.tests.length; i++) {
      const test = baseline.tests[i];
      console.log(`\n📝 Test ${i + 1}/${baseline.tests.length}: ${test.category} - ${test.id}`);
      
      const testResult = {
        id: test.id,
        category: test.category,
        question: test.question,
        priority: test.priority,
        status: 'pending',
        response_received: false,
        response_time: 0,
        features_tested: [],
        errors: [],
        warnings: []
      };
      
      try {
        // Clear any existing messages
        await page.evaluate(() => {
          const chatMessages = document.getElementById('chat-messages');
          if (chatMessages) {
            chatMessages.innerHTML = '';
          }
        });
        
        // Type the question
        console.log(`  Question: ${test.question.substring(0, 100)}${test.question.length > 100 ? '...' : ''}`);
        
        const chatInput = await page.$('#chat-input');
        if (!chatInput) {
          throw new Error('Chat input not found');
        }
        
        await chatInput.click();
        await chatInput.fill('');
        await chatInput.type(test.question);
        
        // Send the message
        const startTime = Date.now();
        const sendButton = await page.$('.btn-send, #send-button');
        if (sendButton) {
          await sendButton.click();
        } else {
          // Try pressing Enter
          await chatInput.press('Enter');
        }
        
        // Wait for response
        console.log('  ⏳ Waiting for response...');
        await page.waitForTimeout(3000);
        
        // Check if response was received
        const responseReceived = await page.evaluate(() => {
          const messages = document.querySelectorAll('.message, .chat-message');
          return messages.length > 0;
        });
        
        const responseTime = Date.now() - startTime;
        testResult.response_received = responseReceived;
        testResult.response_time = responseTime;
        
        if (responseReceived) {
          console.log(`  ✅ Response received (${responseTime}ms)`);
          testResult.status = 'passed';
          results.passed++;
          
          // Test specific features based on the question
          await testSpecificFeatures(page, test, testResult);
          
        } else {
          console.log(`  ❌ No response received`);
          testResult.status = 'failed';
          testResult.errors.push('No response received');
          results.failed++;
        }
        
      } catch (error) {
        console.log(`  ❌ Test failed: ${error.message}`);
        testResult.status = 'failed';
        testResult.errors.push(error.message);
        results.failed++;
      }
      
      results.results.push(testResult);
      
      // Wait between tests
      await page.waitForTimeout(1000);
    }
    
    // Take final screenshot
    await page.screenshot({ path: 'baseline-test-final.png' });
    console.log('\n📸 Final screenshot saved as baseline-test-final.png');
    
  } catch (error) {
    console.error('❌ Test suite failed:', error);
    results.errors = [error.message];
  } finally {
    await browser.close();
  }
  
  // Generate test report
  const report = generateTestReport(results, errors, warnings);
  fs.writeFileSync('baseline-test-results.json', JSON.stringify(results, null, 2));
  fs.writeFileSync('baseline-test-report.md', report);
  
  // Summary
  console.log('\n📊 Baseline Test Summary');
  console.log('========================');
  console.log(`Total Tests: ${results.total_tests}`);
  console.log(`Passed: ${results.passed} ✅`);
  console.log(`Failed: ${results.failed} ❌`);
  console.log(`Skipped: ${results.skipped} ⏭️`);
  console.log(`Success Rate: ${((results.passed / results.total_tests) * 100).toFixed(1)}%`);
  
  if (errors.length > 0) {
    console.log(`\n🚨 Errors: ${errors.length}`);
  }
  
  if (warnings.length > 0) {
    console.log(`⚠️ Warnings: ${warnings.length}`);
  }
  
  console.log('\n📄 Reports generated:');
  console.log('  - baseline-test-results.json');
  console.log('  - baseline-test-report.md');
}

async function testSpecificFeatures(page, test, testResult) {
  try {
    // Test emoji rendering
    if (test.expected_features.includes('emoji_rendering')) {
      const emojiRendered = await page.evaluate(() => {
        const messages = document.querySelectorAll('.message, .chat-message');
        return Array.from(messages).some(msg => 
          msg.textContent.includes('😊') || 
          msg.textContent.includes('❤️') || 
          msg.textContent.includes('👍')
        );
      });
      if (emojiRendered) {
        testResult.features_tested.push('emoji_rendering');
      }
    }
    
    // Test markdown rendering
    if (test.expected_features.includes('markdown_rendering')) {
      const markdownRendered = await page.evaluate(() => {
        const messages = document.querySelectorAll('.message, .chat-message');
        return Array.from(messages).some(msg => 
          msg.querySelector('strong') || 
          msg.querySelector('em') || 
          msg.querySelector('code')
        );
      });
      if (markdownRendered) {
        testResult.features_tested.push('markdown_rendering');
      }
    }
    
    // Test HTML rendering
    if (test.expected_features.includes('html_rendering')) {
      const htmlRendered = await page.evaluate(() => {
        const messages = document.querySelectorAll('.message, .chat-message');
        return Array.from(messages).some(msg => 
          msg.querySelector('div') || 
          msg.querySelector('span')
        );
      });
      if (htmlRendered) {
        testResult.features_tested.push('html_rendering');
      }
    }
    
    // Test Mermaid diagrams
    if (test.expected_features.includes('mermaid_rendering')) {
      const mermaidRendered = await page.evaluate(() => {
        return document.querySelector('.mermaid') !== null;
      });
      if (mermaidRendered) {
        testResult.features_tested.push('mermaid_rendering');
      }
    }
    
    // Test theme toggle
    if (test.expected_features.includes('theme_toggle')) {
      const themeButton = await page.$('#theme-toggle');
      if (themeButton) {
        await themeButton.click();
        await page.waitForTimeout(500);
        testResult.features_tested.push('theme_toggle');
      }
    }
    
    // Test panel toggles
    if (test.expected_features.includes('panel_toggle')) {
      const leftToggle = await page.$('#left-panel-toggle');
      const rightToggle = await page.$('#right-panel-toggle');
      
      if (leftToggle) {
        await leftToggle.click();
        await page.waitForTimeout(500);
        testResult.features_tested.push('left_panel_toggle');
      }
      
      if (rightToggle) {
        await rightToggle.click();
        await page.waitForTimeout(500);
        testResult.features_tested.push('right_panel_toggle');
      }
    }
    
    // Test file upload UI
    if (test.expected_features.includes('file_upload_ui')) {
      const uploadButton = await page.$('.btn-upload, [title*="Upload"]');
      if (uploadButton) {
        await uploadButton.click();
        await page.waitForTimeout(500);
        testResult.features_tested.push('file_upload_ui');
      }
    }
    
    // Test project creation
    if (test.expected_features.includes('project_creation')) {
      const addProjectBtn = await page.$('.btn-add-folder-empty, .btn-add-folder');
      if (addProjectBtn) {
        await addProjectBtn.click();
        await page.waitForTimeout(1000);
        testResult.features_tested.push('project_creation');
      }
    }
    
  } catch (error) {
    testResult.errors.push(`Feature testing error: ${error.message}`);
  }
}

function generateTestReport(results, errors, warnings) {
  const timestamp = new Date().toISOString();
  const successRate = ((results.passed / results.total_tests) * 100).toFixed(1);
  
  let report = `# SyzyChat Baseline Test Report

Generated on: ${timestamp}
Test Suite: ${results.test_suite}
Version: ${results.version}

## 📊 Summary

- **Total Tests**: ${results.total_tests}
- **Passed**: ${results.passed} ✅
- **Failed**: ${results.failed} ❌
- **Skipped**: ${results.skipped} ⏭️
- **Success Rate**: ${successRate}%

## 🎯 Test Results

`;

  // Group results by category
  const categories = {};
  results.results.forEach(result => {
    if (!categories[result.category]) {
      categories[result.category] = [];
    }
    categories[result.category].push(result);
  });

  Object.keys(categories).forEach(category => {
    report += `### ${category}\n\n`;
    
    categories[category].forEach(result => {
      const status = result.status === 'passed' ? '✅' : '❌';
      const features = result.features_tested.length > 0 ? 
        ` (Features: ${result.features_tested.join(', ')})` : '';
      
      report += `- ${status} **${result.id}** - ${result.status.toUpperCase()}${features}\n`;
      
      if (result.errors.length > 0) {
        report += `  - Errors: ${result.errors.join(', ')}\n`;
      }
      
      if (result.response_time > 0) {
        report += `  - Response Time: ${result.response_time}ms\n`;
      }
      
      report += '\n';
    });
  });

  if (errors.length > 0) {
    report += `## 🚨 Errors\n\n`;
    errors.forEach((error, i) => {
      report += `${i + 1}. ${error}\n`;
    });
    report += '\n';
  }

  if (warnings.length > 0) {
    report += `## ⚠️ Warnings\n\n`;
    warnings.forEach((warning, i) => {
      report += `${i + 1}. ${warning}\n`;
    });
    report += '\n';
  }

  report += `## 🔧 Recommendations

${results.failed > 0 ? 
  'Some tests failed. Please review the failed tests and address the issues.' : 
  'All tests passed! The system is working correctly.'}

## 📈 Performance

- Average response time: ${results.results.reduce((sum, r) => sum + r.response_time, 0) / results.results.length}ms
- Response success rate: ${((results.results.filter(r => r.response_received).length / results.total_tests) * 100).toFixed(1)}%

---
*This report was automatically generated by Playwright testing.*
`;

  return report;
}

testBaselineChat();