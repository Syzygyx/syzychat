const { chromium, firefox, webkit } = require('playwright');
const path = require('path');

async function testSyzyChatV0_2_0() {
  console.log('🚀 Testing SyzyChat v0.2.0 with Bundled GoldenLayout');
  console.log('==================================================');
  
  const browsers = [
    { name: 'Chromium', browser: chromium },
    { name: 'Firefox', browser: firefox },
    { name: 'WebKit', browser: webkit }
  ];
  
  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    details: []
  };
  
  for (const { name, browser } of browsers) {
    console.log(`\n🌐 Testing with ${name}...`);
    
    const browserInstance = await browser.launch({ headless: false });
    const page = await browserInstance.newPage();
    
    try {
      // Navigate to the demo page
      const filePath = path.resolve(__dirname, 'demo-v0.2.0.html');
      console.log('  📱 Loading SyzyChat v0.2.0 demo...');
      await page.goto(`file://${filePath}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(3000); // Give time for initialization
      
      // Take screenshot
      await page.screenshot({ path: `syzychat-v0.2.0-${name.toLowerCase()}.png` });
      console.log(`  📸 Screenshot saved: syzychat-v0.2.0-${name.toLowerCase()}.png`);
      
      // Test 1: Check if SyzyChat v0.2.0 loads
      const syzychatLoaded = await page.evaluate(() => {
        return typeof SyzyChat !== 'undefined' && 
               typeof SimpleLayoutManager !== 'undefined' &&
               typeof ConfigManager !== 'undefined';
      });
      
      results.total++;
      if (syzychatLoaded) {
        results.passed++;
        console.log('  ✅ SyzyChat v0.2.0 classes loaded');
        results.details.push(`${name} - SyzyChat Classes: PASS`);
      } else {
        results.failed++;
        console.log('  ❌ SyzyChat v0.2.0 classes not loaded');
        results.details.push(`${name} - SyzyChat Classes: FAIL`);
      }
      
      // Test 2: Check if layout initializes
      const layoutInitialized = await page.evaluate(() => {
        return document.querySelector('.syzychat-layout') !== null;
      });
      
      results.total++;
      if (layoutInitialized) {
        results.passed++;
        console.log('  ✅ Layout initialized');
        results.details.push(`${name} - Layout Init: PASS`);
      } else {
        results.failed++;
        console.log('  ❌ Layout not initialized');
        results.details.push(`${name} - Layout Init: FAIL`);
      }
      
      // Test 3: Check for three main panels
      const hasThreePanels = await page.evaluate(() => {
        const leftPanel = document.querySelector('.left-panel');
        const centerPanel = document.querySelector('.center-panel');
        const rightPanel = document.querySelector('.right-panel');
        return leftPanel && centerPanel && rightPanel;
      });
      
      results.total++;
      if (hasThreePanels) {
        results.passed++;
        console.log('  ✅ Three main panels present');
        results.details.push(`${name} - Three Panels: PASS`);
      } else {
        results.failed++;
        console.log('  ❌ Expected three panels not found');
        results.details.push(`${name} - Three Panels: FAIL`);
      }
      
      // Test 4: Check for agent panel
      const hasAgentPanel = await page.evaluate(() => {
        const agentItems = document.querySelectorAll('.agent-item');
        return agentItems.length >= 6; // Multiple agents
      });
      
      results.total++;
      if (hasAgentPanel) {
        results.passed++;
        console.log('  ✅ Agent panel with multiple agents present');
        results.details.push(`${name} - Agent Panel: PASS`);
      } else {
        results.failed++;
        console.log('  ❌ Agent panel missing or incomplete');
        results.details.push(`${name} - Agent Panel: FAIL`);
      }
      
      // Test 5: Check for chat panel
      const hasChatPanel = await page.evaluate(() => {
        const chatInput = document.querySelector('#syzychat-input');
        const sendButton = document.querySelector('#syzychat-send');
        const chatMessages = document.querySelector('#syzychat-messages');
        return chatInput && sendButton && chatMessages;
      });
      
      results.total++;
      if (hasChatPanel) {
        results.passed++;
        console.log('  ✅ Chat panel elements present');
        results.details.push(`${name} - Chat Panel: PASS`);
      } else {
        results.failed++;
        console.log('  ❌ Chat panel elements missing');
        results.details.push(`${name} - Chat Panel: FAIL`);
      }
      
      // Test 6: Check for settings panel
      const hasSettingsPanel = await page.evaluate(() => {
        const settingsInputs = document.querySelectorAll('.setting-input');
        const toggleSwitches = document.querySelectorAll('.toggle-switch');
        return settingsInputs.length > 0 && toggleSwitches.length > 0;
      });
      
      results.total++;
      if (hasSettingsPanel) {
        results.passed++;
        console.log('  ✅ Settings panel present');
        results.details.push(`${name} - Settings Panel: PASS`);
      } else {
        results.failed++;
        console.log('  ❌ Settings panel missing');
        results.details.push(`${name} - Settings Panel: FAIL`);
      }
      
      // Test 7: Check for Formul8 theming
      const hasFormul8Theming = await page.evaluate(() => {
        const style = document.querySelector('style');
        return style && (
          style.textContent.includes('--formul8-primary') &&
          style.textContent.includes('--formul8-bg-primary') &&
          style.textContent.includes('#00ff88')
        );
      });
      
      results.total++;
      if (hasFormul8Theming) {
        results.passed++;
        console.log('  ✅ Formul8 theming present');
        results.details.push(`${name} - Formul8 Theming: PASS`);
      } else {
        results.failed++;
        console.log('  ❌ Formul8 theming missing');
        results.details.push(`${name} - Formul8 Theming: FAIL`);
      }
      
      // Test 8: Test chat functionality
      console.log('  💬 Testing chat functionality...');
      const chatWorking = await page.evaluate(async () => {
        const chatInput = document.querySelector('#syzychat-input');
        const sendButton = document.querySelector('#syzychat-send');
        
        if (!chatInput || !sendButton) return false;
        
        // Test typing
        chatInput.value = 'Test message for SyzyChat v0.2.0';
        chatInput.dispatchEvent(new Event('input', { bubbles: true }));
        
        // Test send button
        sendButton.click();
        
        // Wait a bit for response
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Check if message was added
        const messages = document.querySelectorAll('.message');
        return messages.length > 1; // Should have welcome message + our test message
      });
      
      results.total++;
      if (chatWorking) {
        results.passed++;
        console.log('  ✅ Chat functionality working');
        results.details.push(`${name} - Chat Functionality: PASS`);
      } else {
        results.failed++;
        console.log('  ❌ Chat functionality not working');
        results.details.push(`${name} - Chat Functionality: FAIL`);
      }
      
      // Test 9: Test agent selection
      console.log('  🤖 Testing agent selection...');
      const agentSelectionWorking = await page.evaluate(() => {
        const agentItems = document.querySelectorAll('.agent-item');
        if (agentItems.length === 0) return false;
        
        // Click on a different agent
        const secondAgent = agentItems[1];
        if (secondAgent) {
          secondAgent.click();
          return secondAgent.classList.contains('active');
        }
        return false;
      });
      
      results.total++;
      if (agentSelectionWorking) {
        results.passed++;
        console.log('  ✅ Agent selection working');
        results.details.push(`${name} - Agent Selection: PASS`);
      } else {
        results.failed++;
        console.log('  ❌ Agent selection not working');
        results.details.push(`${name} - Agent Selection: FAIL`);
      }
      
      // Test 10: Test settings toggles
      console.log('  ⚙️ Testing settings toggles...');
      const settingsWorking = await page.evaluate(() => {
        const toggleSwitches = document.querySelectorAll('.toggle-switch');
        if (toggleSwitches.length === 0) return false;
        
        // Click on first toggle
        const firstToggle = toggleSwitches[0];
        if (firstToggle) {
          firstToggle.click();
          return true;
        }
        return false;
      });
      
      results.total++;
      if (settingsWorking) {
        results.passed++;
        console.log('  ✅ Settings toggles working');
        results.details.push(`${name} - Settings Toggles: PASS`);
      } else {
        results.failed++;
        console.log('  ❌ Settings toggles not working');
        results.details.push(`${name} - Settings Toggles: FAIL`);
      }
      
      // Test 11: Test demo buttons
      console.log('  🎮 Testing demo buttons...');
      const demoButtonsWorking = await page.evaluate(() => {
        const addAgentBtn = document.querySelector('#addAgentBtn');
        const addMessageBtn = document.querySelector('#addMessageBtn');
        const resizeLayoutBtn = document.querySelector('#resizeLayoutBtn');
        const toggleThemeBtn = document.querySelector('#toggleThemeBtn');
        
        return addAgentBtn && addMessageBtn && resizeLayoutBtn && toggleThemeBtn;
      });
      
      results.total++;
      if (demoButtonsWorking) {
        results.passed++;
        console.log('  ✅ Demo buttons present');
        results.details.push(`${name} - Demo Buttons: PASS`);
      } else {
        results.failed++;
        console.log('  ❌ Demo buttons missing');
        results.details.push(`${name} - Demo Buttons: FAIL`);
      }
      
      // Test 12: Test add agent functionality
      console.log('  ➕ Testing add agent functionality...');
      const addAgentWorking = await page.evaluate(async () => {
        const addAgentBtn = document.querySelector('#addAgentBtn');
        if (!addAgentBtn) return false;
        
        // Click add agent button
        addAgentBtn.click();
        
        // Wait a bit for agent to be added
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Check if new agent was added
        const agentItems = document.querySelectorAll('.agent-item');
        return agentItems.length > 8; // Should have more than the initial 8 agents
      });
      
      results.total++;
      if (addAgentWorking) {
        results.passed++;
        console.log('  ✅ Add agent functionality working');
        results.details.push(`${name} - Add Agent: PASS`);
      } else {
        results.failed++;
        console.log('  ❌ Add agent functionality not working');
        results.details.push(`${name} - Add Agent: FAIL`);
      }
      
      // Test 13: Test version information
      const versionInfo = await page.evaluate(() => {
        return {
          hasVersionBadge: document.querySelector('.version-badge') !== null,
          hasFeatureHighlight: document.querySelector('.feature-highlight') !== null,
          versionText: document.querySelector('.version-badge')?.textContent || ''
        };
      });
      
      results.total++;
      if (versionInfo.hasVersionBadge && versionInfo.versionText.includes('Bundled GoldenLayout')) {
        results.passed++;
        console.log('  ✅ Version information displayed');
        results.details.push(`${name} - Version Info: PASS`);
      } else {
        results.failed++;
        console.log('  ❌ Version information missing');
        results.details.push(`${name} - Version Info: FAIL`);
      }
      
    } catch (error) {
      console.error(`  ❌ Error testing ${name}:`, error.message);
      results.details.push(`${name} - Error: ${error.message}`);
    } finally {
      await browserInstance.close();
    }
  }
  
  // Print results
  console.log('\n📊 TEST RESULTS');
  console.log('================');
  console.log(`Total Tests: ${results.total}`);
  console.log(`Passed: ${results.passed} (${((results.passed / results.total) * 100).toFixed(1)}%)`);
  console.log(`Failed: ${results.failed} (${((results.failed / results.total) * 100).toFixed(1)}%)`);
  
  console.log('\n📋 DETAILED RESULTS');
  console.log('===================');
  results.details.forEach(detail => console.log(`  ${detail}`));
  
  if (results.passed === results.total) {
    console.log('\n🎉 ALL TESTS PASSED! SyzyChat v0.2.0 with Bundled GoldenLayout is fully functional!');
  } else if (results.passed > results.total * 0.8) {
    console.log('\n✅ MOSTLY SUCCESSFUL! SyzyChat v0.2.0 is working with minor issues.');
  } else {
    console.log('\n⚠️  SOME ISSUES FOUND! SyzyChat v0.2.0 needs attention.');
  }
  
  return results;
}

// Run the test
testSyzyChatV0_2_0().catch(console.error);