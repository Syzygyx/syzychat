const { chromium } = require('playwright');
const fs = require('fs');

async function generateFIXME() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🔍 Generating FIXME.md with comprehensive testing...');
  
  const issues = [];
  const features = [];
  const suggestions = [];
  
  try {
    // Navigate to GitHub Pages
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    
    console.log('\n📋 Testing Core Interface...');
    
    // Test 1: Basic Interface Elements
    const basicElements = await page.evaluate(() => {
      const elements = {
        leftPanel: !!document.getElementById('left-panel'),
        rightPanel: !!document.getElementById('right-panel'),
        centerPanel: !!document.getElementById('center-panel'),
        chatInput: !!document.getElementById('chat-input'),
        fileBrowser: !!document.getElementById('file-browser'),
        chatTitle: !!document.getElementById('chat-title'),
        leftToggle: !!document.getElementById('left-panel-toggle'),
        rightToggle: !!document.getElementById('right-panel-toggle')
      };
      
      return {
        elements,
        allPresent: Object.values(elements).every(Boolean)
      };
    });
    
    if (basicElements.allPresent) {
      features.push('✅ All core interface elements present');
    } else {
      issues.push('❌ Missing core interface elements');
      Object.entries(basicElements.elements).forEach(([name, present]) => {
        if (!present) issues.push(`  - Missing: ${name}`);
      });
    }
    
    // Test 2: File Browser Functionality
    console.log('\n📁 Testing File Browser...');
    
    const fileBrowserTest = await page.evaluate(() => {
      const fileBrowser = document.getElementById('file-browser');
      if (!fileBrowser) return { error: 'File browser not found' };
      
      const emptyState = fileBrowser.querySelector('.empty-state');
      const folderItems = fileBrowser.querySelectorAll('.folder-item');
      const fileItems = fileBrowser.querySelectorAll('.file-item');
      
      return {
        hasEmptyState: !!emptyState,
        folderCount: folderItems.length,
        fileCount: fileItems.length,
        emptyStateText: emptyState ? emptyState.textContent : null
      };
    });
    
    if (fileBrowserTest.error) {
      issues.push(`❌ File browser error: ${fileBrowserTest.error}`);
    } else {
      if (fileBrowserTest.hasEmptyState) {
        features.push('✅ Empty state displayed correctly');
      }
      if (fileBrowserTest.folderCount > 0) {
        features.push(`✅ ${fileBrowserTest.folderCount} project folders found`);
      }
      if (fileBrowserTest.fileCount > 0) {
        features.push(`✅ ${fileBrowserTest.fileCount} file items found`);
      }
    }
    
    // Test 3: Add Project Functionality
    console.log('\n➕ Testing Add Project...');
    
    const addProjectTest = await page.evaluate(() => {
      const addProjectBtnEmpty = document.querySelector('.btn-add-folder-empty');
      const addProjectBtnHeader = document.querySelector('.btn-add-folder');
      const anyAddProjectBtn = addProjectBtnEmpty || addProjectBtnHeader;
      
      return {
        buttonExists: !!anyAddProjectBtn,
        buttonText: anyAddProjectBtn ? anyAddProjectBtn.textContent : null,
        buttonVisible: anyAddProjectBtn ? anyAddProjectBtn.offsetParent !== null : false,
        emptyButtonExists: !!addProjectBtnEmpty,
        headerButtonExists: !!addProjectBtnHeader
      };
    });
    
    if (addProjectTest.buttonExists && addProjectTest.buttonVisible) {
      features.push('✅ Add project button available and visible');
      
      // Try clicking the button
      try {
        const buttonSelector = addProjectTest.emptyButtonExists ? '.btn-add-folder-empty' : '.btn-add-folder';
        await page.click(buttonSelector);
        await page.waitForTimeout(1000);
        features.push('✅ Add project button clickable');
      } catch (error) {
        issues.push('❌ Add project button not clickable');
      }
    } else {
      issues.push('❌ Add project button missing or not visible');
    }
    
    // Test 4: Panel Toggle Functionality
    console.log('\n🔄 Testing Panel Toggles...');
    
    const panelToggleTest = await page.evaluate(() => {
      const leftToggle = document.getElementById('left-panel-toggle');
      const rightToggle = document.getElementById('right-panel-toggle');
      
      return {
        leftToggleExists: !!leftToggle,
        rightToggleExists: !!rightToggle,
        leftToggleClickable: leftToggle ? leftToggle.onclick !== null : false,
        rightToggleClickable: rightToggle ? rightToggle.onclick !== null : false
      };
    });
    
    if (panelToggleTest.leftToggleExists && panelToggleTest.leftToggleClickable) {
      features.push('✅ Left panel toggle functional');
    } else {
      issues.push('❌ Left panel toggle not functional');
    }
    
    if (panelToggleTest.rightToggleExists && panelToggleTest.rightToggleClickable) {
      features.push('✅ Right panel toggle functional');
    } else {
      issues.push('❌ Right panel toggle not functional');
    }
    
    // Test 5: Chat Input Functionality
    console.log('\n💬 Testing Chat Input...');
    
    const chatInputTest = await page.evaluate(() => {
      const chatInput = document.getElementById('chat-input');
      return {
        inputExists: !!chatInput,
        inputVisible: chatInput ? chatInput.offsetParent !== null : false,
        inputPlaceholder: chatInput ? chatInput.placeholder : null,
        inputEnabled: chatInput ? !chatInput.disabled : false
      };
    });
    
    if (chatInputTest.inputExists && chatInputTest.inputVisible && chatInputTest.inputEnabled) {
      features.push('✅ Chat input functional and visible');
    } else {
      issues.push('❌ Chat input not functional');
    }
    
    // Test 6: Search Functionality
    console.log('\n🔍 Testing Search...');
    
    const searchTest = await page.evaluate(() => {
      const searchInput = document.getElementById('conversation-search');
      return {
        searchExists: !!searchInput,
        searchVisible: searchInput ? searchInput.offsetParent !== null : false,
        searchPlaceholder: searchInput ? searchInput.placeholder : null
      };
    });
    
    if (searchTest.searchExists && searchTest.searchVisible) {
      features.push('✅ Search input functional');
    } else {
      issues.push('❌ Search input not functional');
    }
    
    // Test 7: JavaScript Errors
    console.log('\n🚨 Checking for Errors...');
    
    const errors = await page.evaluate(() => {
      return window.consoleErrors || [];
    });
    
    if (errors.length === 0) {
      features.push('✅ No JavaScript errors detected');
    } else {
      issues.push(`❌ ${errors.length} JavaScript errors found:`);
      errors.forEach((error, i) => {
        issues.push(`  ${i + 1}. ${error}`);
      });
    }
    
    // Test 8: Responsive Design
    console.log('\n📱 Testing Responsive Design...');
    
    const responsiveTest = await page.evaluate(() => {
      const leftPanel = document.getElementById('left-panel');
      const rightPanel = document.getElementById('right-panel');
      const centerPanel = document.getElementById('center-panel');
      
      return {
        leftPanelWidth: leftPanel ? leftPanel.offsetWidth : 0,
        rightPanelWidth: rightPanel ? rightPanel.offsetWidth : 0,
        centerPanelWidth: centerPanel ? centerPanel.offsetWidth : 0,
        windowWidth: window.innerWidth
      };
    });
    
    if (responsiveTest.leftPanelWidth > 0 && responsiveTest.centerPanelWidth > 0) {
      features.push('✅ Panels have proper widths');
    } else {
      issues.push('❌ Panel width issues detected');
    }
    
    // Test 9: Drag and Drop Attributes
    console.log('\n🔄 Testing Drag and Drop...');
    
    const dragDropTest = await page.evaluate(() => {
      const projectItems = document.querySelectorAll('.project-li');
      const fileItems = document.querySelectorAll('.file-item');
      
      return {
        projectItemsDraggable: Array.from(projectItems).some(item => item.hasAttribute('draggable')),
        fileItemsDraggable: Array.from(fileItems).some(item => item.hasAttribute('draggable')),
        projectCount: projectItems.length,
        fileCount: fileItems.length
      };
    });
    
    if (dragDropTest.projectItemsDraggable || dragDropTest.fileItemsDraggable) {
      features.push('✅ Drag and drop attributes present');
    } else {
      suggestions.push('💡 Consider adding drag and drop functionality');
    }
    
    // Test 10: Context Menus
    console.log('\n🖱️ Testing Context Menus...');
    
    const contextMenuTest = await page.evaluate(() => {
      const folderItems = document.querySelectorAll('.folder-item');
      const fileItems = document.querySelectorAll('.file-item');
      
      return {
        folderItemsWithContext: Array.from(folderItems).some(item => item.hasAttribute('oncontextmenu')),
        fileItemsWithContext: Array.from(fileItems).some(item => item.hasAttribute('oncontextmenu')),
        folderCount: folderItems.length,
        fileCount: fileItems.length
      };
    });
    
    if (contextMenuTest.folderItemsWithContext || contextMenuTest.fileItemsWithContext) {
      features.push('✅ Context menus available');
    } else {
      suggestions.push('💡 Consider adding right-click context menus');
    }
    
    // Test 11: Chat Title Updates
    console.log('\n📝 Testing Chat Title...');
    
    const chatTitleTest = await page.evaluate(() => {
      const chatTitle = document.getElementById('chat-title');
      return {
        titleExists: !!chatTitle,
        titleText: chatTitle ? chatTitle.textContent : null,
        titleVisible: chatTitle ? chatTitle.offsetParent !== null : false
      };
    });
    
    if (chatTitleTest.titleExists && chatTitleTest.titleVisible) {
      features.push('✅ Chat title element present');
      if (chatTitleTest.titleText && chatTitleTest.titleText !== 'SyzyChat') {
        features.push('✅ Chat title shows current conversation');
      } else {
        suggestions.push('💡 Chat title could show current conversation name');
      }
    } else {
      issues.push('❌ Chat title not functional');
    }
    
    // Test 12: File Browser Empty State
    console.log('\n📂 Testing Empty State...');
    
    const emptyStateTest = await page.evaluate(() => {
      const emptyState = document.querySelector('.empty-state');
      if (!emptyState) return { error: 'Empty state not found' };
      
      return {
        hasIcon: !!emptyState.querySelector('.empty-icon'),
        hasText: !!emptyState.querySelector('.empty-text'),
        hasMeta: !!emptyState.querySelector('.empty-meta'),
        iconText: emptyState.querySelector('.empty-icon')?.textContent,
        mainText: emptyState.querySelector('.empty-text')?.textContent,
        metaText: emptyState.querySelector('.empty-meta')?.textContent
      };
    });
    
    if (emptyStateTest.error) {
      issues.push(`❌ Empty state error: ${emptyStateTest.error}`);
    } else {
      if (emptyStateTest.hasIcon && emptyStateTest.hasText) {
        features.push('✅ Empty state well designed');
      } else {
        issues.push('❌ Empty state missing elements');
      }
    }
    
    // Generate FIXME.md content
    const fixmeContent = `# FIXME.md - SyzyChat Issues and Improvements

Generated on: ${new Date().toISOString()}
Test URL: https://syzygyx.github.io/syzychat/chat.html

## 🚨 Critical Issues

${issues.length > 0 ? issues.map(issue => `- ${issue}`).join('\n') : '- No critical issues found! 🎉'}

## ✅ Working Features

${features.length > 0 ? features.map(feature => `- ${feature}`).join('\n') : '- No features tested'}

## 💡 Suggestions for Improvement

${suggestions.length > 0 ? suggestions.map(suggestion => `- ${suggestion}`).join('\n') : '- No suggestions at this time'}

## 🧪 Test Results Summary

- **Total Issues Found**: ${issues.length}
- **Features Working**: ${features.length}
- **Suggestions**: ${suggestions.length}
- **Overall Status**: ${issues.length === 0 ? '🟢 All Good' : issues.length < 5 ? '🟡 Minor Issues' : '🔴 Needs Attention'}

## 🔧 Next Steps

${issues.length === 0 ? 
  'All tests passed! Consider implementing the suggested improvements.' : 
  'Please address the critical issues listed above before proceeding with new features.'}

---
*This file was automatically generated by Playwright testing.*
`;

    // Write FIXME.md
    fs.writeFileSync('FIXME.md', fixmeContent);
    console.log('\n📄 FIXME.md generated successfully!');
    
    // Take final screenshot
    await page.screenshot({ path: 'fixme-test-screenshot.png' });
    console.log('📸 Test screenshot saved as fixme-test-screenshot.png');
    
    // Summary
    console.log('\n📊 Test Summary');
    console.log('================');
    console.log(`Issues: ${issues.length}`);
    console.log(`Features: ${features.length}`);
    console.log(`Suggestions: ${suggestions.length}`);
    
  } catch (error) {
    console.error('❌ Test error:', error);
    issues.push(`❌ Test execution error: ${error.message}`);
  } finally {
    await browser.close();
  }
}

generateFIXME();