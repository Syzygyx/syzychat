const { chromium } = require('playwright');

async function checkLiveErrors() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🔍 Checking Live Site for Errors...');
  console.log('===================================');
  
  const allErrors = [];
  const allWarnings = [];
  const networkErrors = [];
  
  // Capture all console messages
  page.on('console', msg => {
    const type = msg.type();
    const text = msg.text();
    const location = msg.location();
    
    const errorInfo = {
      type: type,
      message: text,
      location: `${location.url}:${location.lineNumber}:${location.columnNumber}`,
      timestamp: new Date().toISOString()
    };
    
    if (type === 'error') {
      allErrors.push(errorInfo);
      console.log(`❌ ERROR: ${text}`);
    } else if (type === 'warning') {
      allWarnings.push(errorInfo);
      console.log(`⚠️ WARNING: ${text}`);
    } else {
      console.log(`ℹ️ ${type.toUpperCase()}: ${text}`);
    }
  });
  
  // Capture page errors
  page.on('pageerror', error => {
    const errorInfo = {
      type: 'Page Error',
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    };
    allErrors.push(errorInfo);
    console.log(`❌ PAGE ERROR: ${error.message}`);
  });
  
  // Capture network errors
  page.on('response', response => {
    if (response.status() >= 400) {
      const errorInfo = {
        type: 'Network Error',
        message: `HTTP ${response.status()}: ${response.url()}`,
        url: response.url(),
        status: response.status(),
        timestamp: new Date().toISOString()
      };
      networkErrors.push(errorInfo);
      console.log(`❌ NETWORK ERROR: ${response.status()} - ${response.url()}`);
    }
  });
  
  try {
    console.log('\n🌐 Loading live site...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    console.log('\n⏳ Waiting for initialization...');
    await page.waitForTimeout(5000);
    
    // Check if SyzyChat is working
    console.log('\n🔧 Checking SyzyChat status...');
    const syzyChatStatus = await page.evaluate(() => {
      return {
        syzyChatExists: typeof window.syzyChat !== 'undefined',
        syzyChatInitialized: window.syzyChat ? window.syzyChat.initialized : false,
        currentTheme: window.syzyChat ? window.syzyChat.currentTheme : null,
        hasToggleTheme: window.syzyChat ? typeof window.syzyChat.toggleTheme === 'function' : false,
        panelSystemExists: window.syzyChat ? !!window.syzyChat.panelSystem : false
      };
    });
    
    console.log('SyzyChat Status:');
    console.log(`  Exists: ${syzyChatStatus.syzyChatExists}`);
    console.log(`  Initialized: ${syzyChatStatus.syzyChatInitialized}`);
    console.log(`  Current Theme: ${syzyChatStatus.currentTheme}`);
    console.log(`  Has Toggle Theme: ${syzyChatStatus.hasToggleTheme}`);
    console.log(`  Panel System: ${syzyChatStatus.panelSystemExists}`);
    
    // Check for missing elements
    console.log('\n📋 Checking for missing elements...');
    const missingElements = await page.evaluate(() => {
      const requiredElements = [
        'left-panel', 'right-panel', 'center-panel', 'chat-input',
        'file-browser', 'chat-title', 'theme-toggle'
      ];
      
      const missing = [];
      requiredElements.forEach(id => {
        const element = document.getElementById(id);
        if (!element) {
          missing.push(id);
        } else if (!element.offsetParent && !element.classList.contains('collapsed')) {
          missing.push(`${id} (not visible)`);
        }
      });
      
      return missing;
    });
    
    if (missingElements.length > 0) {
      console.log('❌ Missing elements:', missingElements.join(', '));
    } else {
      console.log('✅ All required elements present');
    }
    
    // Test theme toggle
    console.log('\n🌙 Testing theme toggle...');
    try {
      await page.click('#theme-toggle');
      await page.waitForTimeout(1000);
      console.log('✅ Theme toggle clicked successfully');
    } catch (error) {
      console.log('❌ Theme toggle failed:', error.message);
    }
    
    // Test add project button
    console.log('\n➕ Testing add project button...');
    try {
      const addProjectBtn = await page.$('.btn-add-folder-empty, .btn-add-folder');
      if (addProjectBtn) {
        await addProjectBtn.click();
        await page.waitForTimeout(1000);
        console.log('✅ Add project button clicked successfully');
      } else {
        console.log('❌ Add project button not found');
      }
    } catch (error) {
      console.log('❌ Add project button test failed:', error.message);
    }
    
    // Check for JavaScript errors in the page
    console.log('\n🔍 Checking for JavaScript errors...');
    const jsErrors = await page.evaluate(() => {
      const errors = [];
      
      try {
        // Test if key functions exist and work
        if (window.syzyChat) {
          // Test addProject
          if (typeof window.syzyChat.addProject !== 'function') {
            errors.push('addProject method not available');
          }
          
          // Test toggleTheme
          if (typeof window.syzyChat.toggleTheme !== 'function') {
            errors.push('toggleTheme method not available');
          }
          
          // Test panel system
          if (!window.syzyChat.panelSystem) {
            errors.push('Panel system not initialized');
          }
        } else {
          errors.push('SyzyChat object not found');
        }
        
        // Test DOM interactions
        const themeButton = document.getElementById('theme-toggle');
        if (themeButton && !themeButton.onclick) {
          errors.push('Theme button has no click handler');
        }
        
      } catch (e) {
        errors.push(`JavaScript evaluation error: ${e.message}`);
      }
      
      return errors;
    });
    
    if (jsErrors.length > 0) {
      console.log('❌ JavaScript errors found:');
      jsErrors.forEach(error => console.log(`  - ${error}`));
    } else {
      console.log('✅ No JavaScript errors detected');
    }
    
    // Take screenshot
    await page.screenshot({ path: 'live-error-screenshot.png' });
    console.log('\n📸 Screenshot saved as live-error-screenshot.png');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    allErrors.push({
      type: 'Test Error',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  } finally {
    await browser.close();
  }
  
  // Summary
  console.log('\n📊 Live Error Check Summary');
  console.log('============================');
  console.log(`Total Errors: ${allErrors.length}`);
  console.log(`Total Warnings: ${allWarnings.length}`);
  console.log(`Network Errors: ${networkErrors.length}`);
  
  if (allErrors.length > 0) {
    console.log('\n🚨 Errors found:');
    allErrors.forEach((error, i) => {
      console.log(`  ${i + 1}. [${error.type}] ${error.message}`);
      if (error.location) console.log(`     Location: ${error.location}`);
    });
  }
  
  if (allWarnings.length > 0) {
    console.log('\n⚠️ Warnings found:');
    allWarnings.forEach((warning, i) => {
      console.log(`  ${i + 1}. [${warning.type}] ${warning.message}`);
    });
  }
  
  if (networkErrors.length > 0) {
    console.log('\n🌐 Network errors found:');
    networkErrors.forEach((error, i) => {
      console.log(`  ${i + 1}. [${error.type}] ${error.message}`);
    });
  }
  
  if (allErrors.length === 0 && allWarnings.length === 0 && networkErrors.length === 0) {
    console.log('\n🎉 No errors found! The site is running cleanly.');
  }
}

checkLiveErrors();