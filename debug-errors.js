const { chromium } = require('playwright');
const fs = require('fs');

async function debugErrors() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🔍 Debugging errors on /chat page...');
  
  const errors = [];
  const warnings = [];
  const fixes = [];
  
  try {
    // Capture console errors and warnings
    page.on('console', msg => {
      const type = msg.type();
      const text = msg.text();
      
      if (type === 'error') {
        errors.push(text);
        console.log('❌ Error:', text);
      } else if (type === 'warning') {
        warnings.push(text);
        console.log('⚠️ Warning:', text);
      }
    });
    
    // Capture page errors
    page.on('pageerror', error => {
      errors.push(`Page Error: ${error.message}`);
      console.log('❌ Page Error:', error.message);
    });
    
    // Navigate to the page
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    
    console.log('\n📋 Testing Core Functionality...');
    
    // Test 1: Check if SyzyChat initializes
    const syzyChatStatus = await page.evaluate(() => {
      return {
        syzyChatExists: typeof window.syzyChat !== 'undefined',
        syzyChatInitialized: window.syzyChat ? window.syzyChat.initialized : false,
        panelSystemExists: window.syzyChat ? !!window.syzyChat.panelSystem : false
      };
    });
    
    if (!syzyChatStatus.syzyChatExists) {
      errors.push('SyzyChat not found on window object');
      fixes.push('Check if syzychat.js is loaded correctly');
    } else if (!syzyChatStatus.syzyChatInitialized) {
      errors.push('SyzyChat not initialized');
      fixes.push('Check SyzyChat initialization code');
    } else {
      console.log('✅ SyzyChat initialized successfully');
    }
    
    // Test 2: Check for missing elements
    const missingElements = await page.evaluate(() => {
      const requiredElements = [
        'left-panel',
        'right-panel', 
        'center-panel',
        'chat-input',
        'file-browser',
        'chat-title'
      ];
      
      const missing = [];
      requiredElements.forEach(id => {
        if (!document.getElementById(id)) {
          missing.push(id);
        }
      });
      
      return missing;
    });
    
    if (missingElements.length > 0) {
      errors.push(`Missing elements: ${missingElements.join(', ')}`);
      fixes.push('Check HTML structure and element IDs');
    } else {
      console.log('✅ All required elements present');
    }
    
    // Test 3: Check for JavaScript function errors
    const functionErrors = await page.evaluate(() => {
      const errors = [];
      
      try {
        // Test if key functions exist
        if (window.syzyChat) {
          const requiredMethods = [
            'addProject',
            'addConversation', 
            'switchProject',
            'switchConversation',
            'renderFileBrowser',
            'updateChatTitle'
          ];
          
          requiredMethods.forEach(method => {
            if (typeof window.syzyChat[method] !== 'function') {
              errors.push(`Missing method: ${method}`);
            }
          });
        }
      } catch (e) {
        errors.push(`Function check error: ${e.message}`);
      }
      
      return errors;
    });
    
    if (functionErrors.length > 0) {
      errors.push(...functionErrors);
      fixes.push('Check SyzyChat method definitions');
    } else {
      console.log('✅ All required methods present');
    }
    
    // Test 4: Check for CSS loading issues
    const cssIssues = await page.evaluate(() => {
      const issues = [];
      
      // Check if styles are applied
      const leftPanel = document.getElementById('left-panel');
      if (leftPanel) {
        const computedStyle = window.getComputedStyle(leftPanel);
        if (computedStyle.display === 'none' && !leftPanel.classList.contains('collapsed')) {
          issues.push('Left panel not visible');
        }
      }
      
      return issues;
    });
    
    if (cssIssues.length > 0) {
      errors.push(...cssIssues);
      fixes.push('Check CSS loading and panel visibility');
    }
    
    // Test 5: Check for event handler errors
    const eventErrors = await page.evaluate(() => {
      const errors = [];
      
      try {
        // Test clicking add project button
        const addProjectBtn = document.querySelector('.btn-add-folder-empty, .btn-add-folder');
        if (addProjectBtn) {
          // Don't actually click, just check if onclick is defined
          if (!addProjectBtn.onclick) {
            errors.push('Add project button has no onclick handler');
          }
        }
      } catch (e) {
        errors.push(`Event handler check error: ${e.message}`);
      }
      
      return errors;
    });
    
    if (eventErrors.length > 0) {
      errors.push(...eventErrors);
      fixes.push('Check event handler assignments');
    }
    
    // Test 6: Check for network errors
    const networkErrors = await page.evaluate(() => {
      const errors = [];
      
      // Check if external resources loaded
      const scripts = Array.from(document.querySelectorAll('script[src]'));
      const stylesheets = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
      
      // This is a basic check - in a real scenario you'd check for 404s
      if (scripts.length === 0) {
        errors.push('No external scripts found');
      }
      
      return errors;
    });
    
    if (networkErrors.length > 0) {
      errors.push(...networkErrors);
      fixes.push('Check script and stylesheet loading');
    }
    
    // Test 7: Check for initialization errors
    const initErrors = await page.evaluate(() => {
      const errors = [];
      
      try {
        // Check if panels are properly initialized
        if (window.syzyChat && window.syzyChat.panelSystem) {
          const ps = window.syzyChat.panelSystem;
          if (!ps.projects) errors.push('Panel system projects not initialized');
          if (!ps.conversations) errors.push('Panel system conversations not initialized');
          if (!ps.files) errors.push('Panel system files not initialized');
        }
      } catch (e) {
        errors.push(`Initialization check error: ${e.message}`);
      }
      
      return errors;
    });
    
    if (initErrors.length > 0) {
      errors.push(...initErrors);
      fixes.push('Check panel system initialization');
    }
    
    // Generate error report
    const errorReport = `# Error Debug Report - SyzyChat

Generated on: ${new Date().toISOString()}
Test URL: https://syzygyx.github.io/syzychat/chat.html

## 🚨 Errors Found (${errors.length})

${errors.length > 0 ? errors.map((error, i) => `${i + 1}. ${error}`).join('\n') : 'No errors found! 🎉'}

## ⚠️ Warnings (${warnings.length})

${warnings.length > 0 ? warnings.map((warning, i) => `${i + 1}. ${warning}`).join('\n') : 'No warnings found'}

## 🔧 Suggested Fixes

${fixes.length > 0 ? fixes.map((fix, i) => `${i + 1}. ${fix}`).join('\n') : 'No fixes needed'}

## 📊 Summary

- **Total Errors**: ${errors.length}
- **Total Warnings**: ${warnings.length}
- **Suggested Fixes**: ${fixes.length}
- **Status**: ${errors.length === 0 ? '🟢 All Good' : errors.length < 5 ? '🟡 Minor Issues' : '🔴 Critical Issues'}

## 🎯 Next Steps

${errors.length === 0 ? 
  'No errors found! The application should be working correctly.' : 
  'Please address the errors listed above. Start with the most critical issues first.'}

---
*This report was automatically generated by Playwright debugging.*
`;

    // Write error report
    fs.writeFileSync('ERROR_DEBUG_REPORT.md', errorReport);
    console.log('\n📄 Error debug report saved as ERROR_DEBUG_REPORT.md');
    
    // Take screenshot
    await page.screenshot({ path: 'error-debug-screenshot.png' });
    console.log('📸 Debug screenshot saved as error-debug-screenshot.png');
    
    // Summary
    console.log('\n📊 Debug Summary');
    console.log('================');
    console.log(`Errors: ${errors.length}`);
    console.log(`Warnings: ${warnings.length}`);
    console.log(`Fixes: ${fixes.length}`);
    
    if (errors.length > 0) {
      console.log('\n🚨 Critical errors found:');
      errors.forEach((error, i) => {
        console.log(`  ${i + 1}. ${error}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Debug error:', error);
    errors.push(`Debug execution error: ${error.message}`);
  } finally {
    await browser.close();
  }
}

debugErrors();