const { chromium } = require('playwright');
const fs = require('fs');

async function validatePages() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  console.log('🔍 Validating SyzyChat Pages...');
  console.log('================================');
  
  const issues = [];
  const features = [];
  const suggestions = [];
  
  try {
    // Test GitHub Pages
    console.log('\n🌐 Testing GitHub Pages...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    
    // Capture console errors
    page.on('console', msg => {
      const type = msg.type();
      const text = msg.text();
      
      if (type === 'error') {
        issues.push(`GitHub Pages Error: ${text}`);
        console.log('❌ Error:', text);
      } else if (type === 'warning') {
        suggestions.push(`GitHub Pages Warning: ${text}`);
        console.log('⚠️ Warning:', text);
      }
    });
    
    page.on('pageerror', error => {
      issues.push(`GitHub Pages Page Error: ${error.message}`);
      console.log('❌ Page Error:', error.message);
    });
    
    // Test 1: Basic Interface Elements
    console.log('\n📋 Testing Interface Elements...');
    
    const interfaceTest = await page.evaluate(() => {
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
        elements,
        allPresent: Object.values(elements).every(Boolean),
        missingElements: Object.entries(elements).filter(([name, present]) => !present).map(([name]) => name)
      };
    });
    
    if (interfaceTest.allPresent) {
      features.push('✅ All core interface elements present');
    } else {
      issues.push(`❌ Missing interface elements: ${interfaceTest.missingElements.join(', ')}`);
    }
    
    // Test 2: Theme Functionality
    console.log('\n🌙 Testing Theme Functionality...');
    
    const themeTest = await page.evaluate(() => {
      const themeButton = document.getElementById('theme-toggle');
      const syzyChat = window.syzyChat;
      
      return {
        buttonExists: !!themeButton,
        buttonVisible: themeButton ? themeButton.offsetParent !== null : false,
        buttonText: themeButton ? themeButton.textContent : null,
        syzyChatExists: !!syzyChat,
        hasToggleTheme: syzyChat ? typeof syzyChat.toggleTheme === 'function' : false,
        currentTheme: syzyChat ? syzyChat.currentTheme : null
      };
    });
    
    if (themeTest.buttonExists && themeTest.buttonVisible) {
      features.push('✅ Theme toggle button present and visible');
      if (themeTest.hasToggleTheme) {
        features.push('✅ Theme toggle functionality available');
      } else {
        issues.push('❌ Theme toggle method not available');
      }
    } else {
      issues.push('❌ Theme toggle button missing or not visible');
    }
    
    // Test 3: File Browser Functionality
    console.log('\n📁 Testing File Browser...');
    
    const fileBrowserTest = await page.evaluate(() => {
      const fileBrowser = document.getElementById('file-browser');
      if (!fileBrowser) return { error: 'File browser not found' };
      
      const emptyState = fileBrowser.querySelector('.empty-state');
      const folderItems = fileBrowser.querySelectorAll('.folder-item');
      const fileItems = fileBrowser.querySelectorAll('.file-item');
      const addProjectBtn = fileBrowser.querySelector('.btn-add-folder-empty, .btn-add-folder');
      
      return {
        hasEmptyState: !!emptyState,
        folderCount: folderItems.length,
        fileCount: fileItems.length,
        addProjectBtnExists: !!addProjectBtn,
        addProjectBtnVisible: addProjectBtn ? addProjectBtn.offsetParent !== null : false
      };
    });
    
    if (fileBrowserTest.error) {
      issues.push(`❌ File browser error: ${fileBrowserTest.error}`);
    } else {
      if (fileBrowserTest.hasEmptyState) {
        features.push('✅ Empty state displayed correctly');
      }
      if (fileBrowserTest.addProjectBtnExists && fileBrowserTest.addProjectBtnVisible) {
        features.push('✅ Add project button available and visible');
      } else {
        issues.push('❌ Add project button missing or not visible');
      }
    }
    
    // Test 4: SyzyChat Initialization
    console.log('\n🔧 Testing SyzyChat Initialization...');
    
    const syzyChatTest = await page.evaluate(() => {
      const syzyChat = window.syzyChat;
      
      if (!syzyChat) {
        return { error: 'SyzyChat not found' };
      }
      
      const requiredMethods = [
        'addProject',
        'addConversation',
        'switchProject',
        'switchConversation',
        'renderFileBrowser',
        'updateChatTitle',
        'toggleTheme',
        'applyTheme',
        'updateThemeButton'
      ];
      
      const missingMethods = requiredMethods.filter(method => typeof syzyChat[method] !== 'function');
      
      return {
        initialized: syzyChat.initialized !== false,
        panelSystemExists: !!syzyChat.panelSystem,
        projectsExists: !!syzyChat.panelSystem?.projects,
        conversationsExists: !!syzyChat.panelSystem?.conversations,
        filesExists: !!syzyChat.panelSystem?.files,
        missingMethods: missingMethods,
        allMethodsPresent: missingMethods.length === 0
      };
    });
    
    if (syzyChatTest.error) {
      issues.push(`❌ SyzyChat error: ${syzyChatTest.error}`);
    } else {
      if (syzyChatTest.initialized) {
        features.push('✅ SyzyChat initialized successfully');
      } else {
        issues.push('❌ SyzyChat not properly initialized');
      }
      
      if (syzyChatTest.allMethodsPresent) {
        features.push('✅ All required SyzyChat methods present');
      } else {
        issues.push(`❌ Missing SyzyChat methods: ${syzyChatTest.missingMethods.join(', ')}`);
      }
    }
    
    // Test 5: Panel Functionality
    console.log('\n🔄 Testing Panel Toggles...');
    
    const panelTest = await page.evaluate(() => {
      const leftToggle = document.getElementById('left-panel-toggle');
      const rightToggle = document.getElementById('right-panel-toggle');
      const leftPanel = document.getElementById('left-panel');
      const rightPanel = document.getElementById('right-panel');
      
      return {
        leftToggleExists: !!leftToggle,
        rightToggleExists: !!rightToggle,
        leftPanelExists: !!leftPanel,
        rightPanelExists: !!rightPanel,
        leftToggleClickable: leftToggle ? leftToggle.onclick !== null : false,
        rightToggleClickable: rightToggle ? rightToggle.onclick !== null : false
      };
    });
    
    if (panelTest.leftToggleExists && panelTest.leftToggleClickable) {
      features.push('✅ Left panel toggle functional');
    } else {
      issues.push('❌ Left panel toggle not functional');
    }
    
    if (panelTest.rightToggleExists && panelTest.rightToggleClickable) {
      features.push('✅ Right panel toggle functional');
    } else {
      issues.push('❌ Right panel toggle not functional');
    }
    
    // Test 6: Chat Input
    console.log('\n💬 Testing Chat Input...');
    
    const chatInputTest = await page.evaluate(() => {
      const chatInput = document.getElementById('chat-input');
      
      return {
        inputExists: !!chatInput,
        inputVisible: chatInput ? chatInput.offsetParent !== null : false,
        inputEnabled: chatInput ? !chatInput.disabled : false,
        inputPlaceholder: chatInput ? chatInput.placeholder : null
      };
    });
    
    if (chatInputTest.inputExists && chatInputTest.inputVisible && chatInputTest.inputEnabled) {
      features.push('✅ Chat input functional and visible');
    } else {
      issues.push('❌ Chat input not functional');
    }
    
    // Test 7: CSS Loading
    console.log('\n🎨 Testing CSS Loading...');
    
    const cssTest = await page.evaluate(() => {
      const stylesheets = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
      const syzyChatCSS = stylesheets.find(link => 
        link.href.includes('syzychat-panel.css') || 
        (link.href.includes('syzychat') && link.href.includes('.css'))
      );
      
      return {
        stylesheetCount: stylesheets.length,
        syzyChatCSSLoaded: !!syzyChatCSS,
        syzyChatCSSUrl: syzyChatCSS ? syzyChatCSS.href : null,
        allStylesheets: stylesheets.map(link => link.href)
      };
    });
    
    if (cssTest.syzychatCSSLoaded) {
      features.push('✅ SyzyChat CSS loaded successfully');
    } else {
      // Check if any CSS file contains 'syzychat' in the name
      const hasSyzyChatCSS = cssTest.allStylesheets.some(url => url.includes('syzychat'));
      if (hasSyzyChatCSS) {
        features.push('✅ SyzyChat CSS loaded successfully');
      } else {
        issues.push('❌ SyzyChat CSS not loaded');
      }
    }
    
    // Test 8: JavaScript Loading
    console.log('\n📜 Testing JavaScript Loading...');
    
    const jsTest = await page.evaluate(() => {
      const scripts = Array.from(document.querySelectorAll('script[src]'));
      const syzyChatJS = scripts.find(script => 
        script.src.includes('syzychat.js') || 
        (script.src.includes('syzychat') && script.src.includes('.js'))
      );
      
      return {
        scriptCount: scripts.length,
        syzyChatJSLoaded: !!syzyChatJS,
        syzyChatJSUrl: syzyChatJS ? syzyChatJS.src : null,
        allScripts: scripts.map(script => script.src)
      };
    });
    
    if (jsTest.syzychatJSLoaded) {
      features.push('✅ SyzyChat JavaScript loaded successfully');
    } else {
      // Check if any JS file contains 'syzychat' in the name
      const hasSyzyChatJS = jsTest.allScripts.some(url => url.includes('syzychat'));
      if (hasSyzyChatJS) {
        features.push('✅ SyzyChat JavaScript loaded successfully');
      } else {
        issues.push('❌ SyzyChat JavaScript not loaded');
      }
    }
    
    // Test 9: Responsive Design
    console.log('\n📱 Testing Responsive Design...');
    
    const responsiveTest = await page.evaluate(() => {
      const leftPanel = document.getElementById('left-panel');
      const rightPanel = document.getElementById('right-panel');
      const centerPanel = document.getElementById('center-panel');
      
      const leftPanelWidth = leftPanel ? leftPanel.offsetWidth : 0;
      const centerPanelWidth = centerPanel ? centerPanel.offsetWidth : 0;
      
      return {
        leftPanelWidth: leftPanelWidth,
        rightPanelWidth: rightPanel ? rightPanel.offsetWidth : 0,
        centerPanelWidth: centerPanelWidth,
        windowWidth: window.innerWidth,
        panelsVisible: leftPanelWidth > 0 && centerPanelWidth > 0
      };
    });
    
    if (responsiveTest.panelsVisible) {
      features.push('✅ Panels have proper responsive widths');
    } else {
      issues.push('❌ Panel width issues detected');
    }
    
    // Test 10: Theme Toggle Functionality
    console.log('\n🌙 Testing Theme Toggle...');
    
    let themeToggleWorking = false;
    
    try {
      // Click theme toggle
      await page.click('#theme-toggle');
      await page.waitForTimeout(1000);
      
      const afterToggle = await page.evaluate(() => {
        const body = document.body;
        const container = document.querySelector('.syzychat-layout');
        const button = document.getElementById('theme-toggle');
        
        return {
          bodyHasDark: body.classList.contains('dark-theme'),
          bodyHasLight: body.classList.contains('light-theme'),
          containerHasDark: container ? container.classList.contains('dark-theme') : false,
          containerHasLight: container ? container.classList.contains('light-theme') : false,
          buttonText: button ? button.textContent : null,
          localStorageTheme: localStorage.getItem('syzychat-theme')
        };
      });
      
      if (afterToggle.bodyHasLight || afterToggle.bodyHasDark) {
        features.push('✅ Theme toggle functionality working');
        themeToggleWorking = true;
      } else {
        issues.push('❌ Theme toggle not applying classes');
      }
      
      // Toggle back
      await page.click('#theme-toggle');
      await page.waitForTimeout(1000);
      
    } catch (error) {
      issues.push(`❌ Theme toggle test failed: ${error.message}`);
    }
    
    // Generate comprehensive FIXME
    const fixmeContent = `# FIXME.md - SyzyChat Comprehensive Validation

Generated on: ${new Date().toISOString()}
Test URL: https://syzygyx.github.io/syzychat/chat.html

## 🚨 Critical Issues (${issues.length})

${issues.length > 0 ? issues.map((issue, i) => `${i + 1}. ${issue}`).join('\n') : 'No critical issues found! 🎉'}

## ✅ Working Features (${features.length})

${features.length > 0 ? features.map((feature, i) => `${i + 1}. ${feature}`).join('\n') : 'No features tested'}

## 💡 Suggestions for Improvement (${suggestions.length})

${suggestions.length > 0 ? suggestions.map((suggestion, i) => `${i + 1}. ${suggestion}`).join('\n') : 'No suggestions at this time'}

## 📊 Test Coverage Summary

### Interface Elements
- **Core Panels**: ${interfaceTest?.allPresent ? '✅ All Present' : '❌ Missing Elements'}
- **Theme Toggle**: ${themeTest?.buttonExists && themeTest?.buttonVisible ? '✅ Working' : '❌ Issues'}
- **File Browser**: ${fileBrowserTest?.addProjectBtnExists ? '✅ Working' : '❌ Issues'}
- **Panel Toggles**: ${panelTest?.leftToggleClickable && panelTest?.rightToggleClickable ? '✅ Working' : '❌ Issues'}

### SyzyChat Integration
- **Initialization**: ${syzyChatTest?.initialized ? '✅ Working' : '❌ Issues'}
- **Methods**: ${syzyChatTest?.allMethodsPresent ? '✅ All Present' : '❌ Missing Methods'}
- **Panel System**: ${syzyChatTest?.panelSystemExists ? '✅ Working' : '❌ Issues'}

### Theme System
- **Toggle Button**: ${themeTest?.buttonExists ? '✅ Present' : '❌ Missing'}
- **Functionality**: ${themeTest?.hasToggleTheme ? '✅ Working' : '❌ Issues'}
- **Persistence**: ${themeToggleWorking ? '✅ Working' : '❌ Issues'}

### Resource Loading
- **CSS**: ${cssTest?.syzychatCSSLoaded ? '✅ Loaded' : '❌ Missing'}
- **JavaScript**: ${jsTest?.syzychatJSLoaded ? '✅ Loaded' : '❌ Missing'}

## 🎯 Priority Fixes

${issues.length === 0 ? 
  'All tests passed! The application is working correctly.' : 
  issues.length < 5 ? 
    'Minor issues found. Address the critical issues listed above.' :
    'Multiple critical issues found. Please address them in order of priority.'}

## 🔧 Next Steps

1. **Address Critical Issues**: Fix the issues listed above
2. **Test Theme Functionality**: Verify theme switching works completely
3. **Validate File Browser**: Ensure add project functionality works
4. **Check SyzyChat Initialization**: Verify all methods are available
5. **Test Panel Toggles**: Ensure left/right panels work correctly

---
*This validation was performed using Playwright automation testing.*
`;

    // Write FIXME.md
    fs.writeFileSync('FIXME.md', fixmeContent);
    console.log('\n📄 FIXME.md generated successfully!');
    
    // Take final screenshot
    await page.screenshot({ path: 'validation-screenshot.png' });
    console.log('📸 Validation screenshot saved as validation-screenshot.png');
    
    // Summary
    console.log('\n📊 Validation Summary');
    console.log('====================');
    console.log(`Issues: ${issues.length}`);
    console.log(`Features: ${features.length}`);
    console.log(`Suggestions: ${suggestions.length}`);
    
    if (issues.length > 0) {
      console.log('\n🚨 Critical issues found:');
      issues.forEach((issue, i) => {
        console.log(`  ${i + 1}. ${issue}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Validation error:', error);
    issues.push(`Validation execution error: ${error.message}`);
  } finally {
    await browser.close();
  }
}

validatePages();