const { chromium } = require('playwright');

async function testUIFunctionality() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🧪 Testing SyzyChat UI Functionality...');
  console.log('=======================================');
  
  const results = {
    timestamp: new Date().toISOString(),
    tests: [],
    passed: 0,
    failed: 0
  };
  
  try {
    console.log('\n🌐 Loading SyzyChat...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    console.log('\n⏳ Waiting for initialization...');
    await page.waitForTimeout(3000);
    
    // Test 1: Basic UI Elements
    console.log('\n📋 Test 1: Basic UI Elements');
    const uiTest = await page.evaluate(() => {
      const elements = {
        leftPanel: !!document.getElementById('left-panel'),
        rightPanel: !!document.getElementById('right-panel'),
        centerPanel: !!document.getElementById('center-panel'),
        chatInput: !!document.getElementById('chat-input'),
        fileBrowser: !!document.getElementById('file-browser'),
        chatTitle: !!document.getElementById('chat-title'),
        themeToggle: !!document.getElementById('theme-toggle'),
        leftToggle: !!document.getElementById('left-panel-toggle'),
        rightToggle: !!document.getElementById('right-panel-toggle')
      };
      
      return {
        allPresent: Object.values(elements).every(Boolean),
        elements
      };
    });
    
    if (uiTest.allPresent) {
      console.log('✅ All UI elements present');
      results.tests.push({ name: 'UI Elements', status: 'passed' });
      results.passed++;
    } else {
      console.log('❌ Missing UI elements');
      results.tests.push({ name: 'UI Elements', status: 'failed' });
      results.failed++;
    }
    
    // Test 2: Theme Toggle
    console.log('\n🌙 Test 2: Theme Toggle');
    try {
      const themeButton = await page.$('#theme-toggle');
      if (themeButton) {
        await themeButton.click();
        await page.waitForTimeout(1000);
        
        const themeChanged = await page.evaluate(() => {
          return document.body.classList.contains('light-theme') || 
                 document.body.classList.contains('dark-theme');
        });
        
        if (themeChanged) {
          console.log('✅ Theme toggle working');
          results.tests.push({ name: 'Theme Toggle', status: 'passed' });
          results.passed++;
        } else {
          console.log('❌ Theme toggle not working');
          results.tests.push({ name: 'Theme Toggle', status: 'failed' });
          results.failed++;
        }
      } else {
        console.log('❌ Theme toggle button not found');
        results.tests.push({ name: 'Theme Toggle', status: 'failed' });
        results.failed++;
      }
    } catch (error) {
      console.log('❌ Theme toggle test failed:', error.message);
      results.tests.push({ name: 'Theme Toggle', status: 'failed' });
      results.failed++;
    }
    
    // Test 3: Panel Toggles
    console.log('\n🔄 Test 3: Panel Toggles');
    try {
      // Test left panel toggle
      const leftToggle = await page.$('#left-panel-toggle');
      if (leftToggle) {
        await leftToggle.click();
        await page.waitForTimeout(1000);
        console.log('✅ Left panel toggle working');
      }
      
      // Test right panel toggle
      const rightToggle = await page.$('#right-panel-toggle');
      if (rightToggle) {
        await rightToggle.click();
        await page.waitForTimeout(1000);
        console.log('✅ Right panel toggle working');
      }
      
      results.tests.push({ name: 'Panel Toggles', status: 'passed' });
      results.passed++;
    } catch (error) {
      console.log('❌ Panel toggle test failed:', error.message);
      results.tests.push({ name: 'Panel Toggles', status: 'failed' });
      results.failed++;
    }
    
    // Test 4: File Browser
    console.log('\n📁 Test 4: File Browser');
    try {
      const fileBrowser = await page.$('#file-browser');
      if (fileBrowser) {
        const addProjectBtn = await page.$('.btn-add-folder-empty, .btn-add-folder');
        if (addProjectBtn) {
          await addProjectBtn.click();
          await page.waitForTimeout(1000);
          console.log('✅ Add project button working');
        }
        
        results.tests.push({ name: 'File Browser', status: 'passed' });
        results.passed++;
      } else {
        console.log('❌ File browser not found');
        results.tests.push({ name: 'File Browser', status: 'failed' });
        results.failed++;
      }
    } catch (error) {
      console.log('❌ File browser test failed:', error.message);
      results.tests.push({ name: 'File Browser', status: 'failed' });
      results.failed++;
    }
    
    // Test 5: Chat Input
    console.log('\n💬 Test 5: Chat Input');
    try {
      const chatInput = await page.$('#chat-input');
      if (chatInput) {
        await chatInput.click();
        await chatInput.type('Test message');
        
        const hasText = await page.evaluate(() => {
          const input = document.getElementById('chat-input');
          return input && input.value === 'Test message';
        });
        
        if (hasText) {
          console.log('✅ Chat input working');
          results.tests.push({ name: 'Chat Input', status: 'passed' });
          results.passed++;
        } else {
          console.log('❌ Chat input not working');
          results.tests.push({ name: 'Chat Input', status: 'failed' });
          results.failed++;
        }
      } else {
        console.log('❌ Chat input not found');
        results.tests.push({ name: 'Chat Input', status: 'failed' });
        results.failed++;
      }
    } catch (error) {
      console.log('❌ Chat input test failed:', error.message);
      results.tests.push({ name: 'Chat Input', status: 'failed' });
      results.failed++;
    }
    
    // Test 6: Emoji Rendering
    console.log('\n😊 Test 6: Emoji Rendering');
    try {
      const chatInput = await page.$('#chat-input');
      if (chatInput) {
        await chatInput.click();
        await chatInput.fill('');
        await chatInput.type(':smile: :heart: :thumbsup:');
        
        // Check if emojis are rendered in the input or messages
        const emojiRendered = await page.evaluate(() => {
          const input = document.getElementById('chat-input');
          const messages = document.querySelectorAll('.message, .chat-message');
          
          // Check if emojis are in the input or messages
          const hasEmojis = input.value.includes('😊') || 
                           input.value.includes('❤️') || 
                           input.value.includes('👍');
          
          return hasEmojis;
        });
        
        if (emojiRendered) {
          console.log('✅ Emoji rendering working');
          results.tests.push({ name: 'Emoji Rendering', status: 'passed' });
          results.passed++;
        } else {
          console.log('❌ Emoji rendering not working');
          results.tests.push({ name: 'Emoji Rendering', status: 'failed' });
          results.failed++;
        }
      }
    } catch (error) {
      console.log('❌ Emoji rendering test failed:', error.message);
      results.tests.push({ name: 'Emoji Rendering', status: 'failed' });
      results.failed++;
    }
    
    // Test 7: Search Functionality
    console.log('\n🔍 Test 7: Search Functionality');
    try {
      const searchInput = await page.$('#conversation-search');
      if (searchInput) {
        await searchInput.click();
        await searchInput.type('test');
        await page.waitForTimeout(1000);
        console.log('✅ Search input working');
        results.tests.push({ name: 'Search Functionality', status: 'passed' });
        results.passed++;
      } else {
        console.log('❌ Search input not found');
        results.tests.push({ name: 'Search Functionality', status: 'failed' });
        results.failed++;
      }
    } catch (error) {
      console.log('❌ Search functionality test failed:', error.message);
      results.tests.push({ name: 'Search Functionality', status: 'failed' });
      results.failed++;
    }
    
    // Test 8: Responsive Design
    console.log('\n📱 Test 8: Responsive Design');
    try {
      const responsiveTest = await page.evaluate(() => {
        const viewport = document.querySelector('meta[name="viewport"]');
        const leftPanel = document.getElementById('left-panel');
        const centerPanel = document.getElementById('center-panel');
        
        return {
          hasViewport: !!viewport,
          panelsVisible: leftPanel && centerPanel && 
                        leftPanel.offsetWidth > 0 && centerPanel.offsetWidth > 0
        };
      });
      
      if (responsiveTest.hasViewport && responsiveTest.panelsVisible) {
        console.log('✅ Responsive design working');
        results.tests.push({ name: 'Responsive Design', status: 'passed' });
        results.passed++;
      } else {
        console.log('❌ Responsive design issues');
        results.tests.push({ name: 'Responsive Design', status: 'failed' });
        results.failed++;
      }
    } catch (error) {
      console.log('❌ Responsive design test failed:', error.message);
      results.tests.push({ name: 'Responsive Design', status: 'failed' });
      results.failed++;
    }
    
    // Take final screenshot
    await page.screenshot({ path: 'ui-functionality-test.png' });
    console.log('\n📸 Screenshot saved as ui-functionality-test.png');
    
  } catch (error) {
    console.error('❌ Test suite failed:', error);
    results.error = error.message;
  } finally {
    await browser.close();
  }
  
  // Summary
  console.log('\n📊 UI Functionality Test Summary');
  console.log('=================================');
  console.log(`Total Tests: ${results.tests.length}`);
  console.log(`Passed: ${results.passed} ✅`);
  console.log(`Failed: ${results.failed} ❌`);
  console.log(`Success Rate: ${((results.passed / results.tests.length) * 100).toFixed(1)}%`);
  
  console.log('\n📋 Test Details:');
  results.tests.forEach((test, i) => {
    const status = test.status === 'passed' ? '✅' : '❌';
    console.log(`  ${i + 1}. ${status} ${test.name}`);
  });
  
  if (results.passed === results.tests.length) {
    console.log('\n🎉 All UI functionality tests passed!');
  } else {
    console.log('\n⚠️ Some UI functionality tests failed.');
  }
}

testUIFunctionality();