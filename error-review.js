const { chromium } = require('playwright');
const fs = require('fs');

async function errorReview() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  console.log('🔍 Comprehensive Error Review...');
  console.log('================================');
  
  const errors = [];
  const warnings = [];
  const performanceIssues = [];
  const accessibilityIssues = [];
  const securityIssues = [];
  
  try {
    // Navigate to GitHub Pages
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { waitUntil: 'networkidle' });
    await page.waitForTimeout(5000);
    
    // Capture all console messages
    page.on('console', msg => {
      const type = msg.type();
      const text = msg.text();
      const location = msg.location();
      
      if (type === 'error') {
        errors.push({
          type: 'Console Error',
          message: text,
          location: `${location.url}:${location.lineNumber}:${location.columnNumber}`,
          timestamp: new Date().toISOString()
        });
      } else if (type === 'warning') {
        warnings.push({
          type: 'Console Warning',
          message: text,
          location: `${location.url}:${location.lineNumber}:${location.columnNumber}`,
          timestamp: new Date().toISOString()
        });
      }
    });
    
    // Capture page errors
    page.on('pageerror', error => {
      errors.push({
        type: 'Page Error',
        message: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString()
      });
    });
    
    // Capture network errors
    page.on('response', response => {
      if (response.status() >= 400) {
        errors.push({
          type: 'Network Error',
          message: `HTTP ${response.status()}: ${response.url()}`,
          url: response.url(),
          status: response.status(),
          timestamp: new Date().toISOString()
        });
      }
    });
    
    // Test 1: JavaScript Runtime Errors
    console.log('\n📜 Testing JavaScript Runtime...');
    
    const jsErrors = await page.evaluate(() => {
      const errors = [];
      
      try {
        // Test SyzyChat object
        if (typeof window.syzyChat === 'undefined') {
          errors.push('SyzyChat object not found');
        } else {
          // Test key methods
          const methods = ['addProject', 'addConversation', 'toggleTheme', 'renderFileBrowser'];
          methods.forEach(method => {
            if (typeof window.syzyChat[method] !== 'function') {
              errors.push(`SyzyChat method '${method}' not available`);
            }
          });
          
          // Test panel system
          if (!window.syzyChat.panelSystem) {
            errors.push('Panel system not initialized');
          } else {
            if (!window.syzyChat.panelSystem.projects) errors.push('Projects not initialized');
            if (!window.syzyChat.panelSystem.conversations) errors.push('Conversations not initialized');
            if (!window.syzyChat.panelSystem.files) errors.push('Files not initialized');
          }
        }
        
        // Test DOM elements
        const requiredElements = [
          'left-panel', 'right-panel', 'center-panel', 'chat-input',
          'file-browser', 'chat-title', 'theme-toggle'
        ];
        
        requiredElements.forEach(id => {
          const element = document.getElementById(id);
          if (!element) {
            errors.push(`Required element '${id}' not found`);
          } else if (!element.offsetParent && !element.classList.contains('collapsed')) {
            errors.push(`Element '${id}' not visible`);
          }
        });
        
        // Test event handlers
        const themeButton = document.getElementById('theme-toggle');
        if (themeButton && !themeButton.onclick) {
          errors.push('Theme toggle button has no click handler');
        }
        
        // Test localStorage
        try {
          localStorage.setItem('test', 'test');
          localStorage.removeItem('test');
        } catch (e) {
          errors.push('localStorage not available: ' + e.message);
        }
        
      } catch (e) {
        errors.push('JavaScript evaluation error: ' + e.message);
      }
      
      return errors;
    });
    
    jsErrors.forEach(error => {
      errors.push({
        type: 'JavaScript Runtime Error',
        message: error,
        timestamp: new Date().toISOString()
      });
    });
    
    // Test 2: CSS Loading and Styling Issues
    console.log('\n🎨 Testing CSS and Styling...');
    
    const cssIssues = await page.evaluate(() => {
      const issues = [];
      
      try {
        // Check if stylesheets are loaded
        const stylesheets = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
        const syzyChatCSS = stylesheets.find(link => link.href.includes('syzychat-panel.css'));
        
        if (!syzyChatCSS) {
          issues.push('SyzyChat CSS not found');
        } else if (!syzyChatCSS.sheet) {
          issues.push('SyzyChat CSS not loaded properly');
        }
        
        // Check for missing styles
        const leftPanel = document.getElementById('left-panel');
        if (leftPanel) {
          const computedStyle = window.getComputedStyle(leftPanel);
          if (computedStyle.display === 'none' && !leftPanel.classList.contains('collapsed')) {
            issues.push('Left panel not visible due to CSS');
          }
        }
        
        // Check theme classes
        const body = document.body;
        const hasThemeClass = body.classList.contains('dark-theme') || body.classList.contains('light-theme');
        if (!hasThemeClass) {
          issues.push('No theme class applied to body');
        }
        
      } catch (e) {
        issues.push('CSS evaluation error: ' + e.message);
      }
      
      return issues;
    });
    
    cssIssues.forEach(issue => {
      warnings.push({
        type: 'CSS Issue',
        message: issue,
        timestamp: new Date().toISOString()
      });
    });
    
    // Test 3: Performance Issues
    console.log('\n⚡ Testing Performance...');
    
    const performanceData = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0];
      const paint = performance.getEntriesByType('paint');
      
      return {
        loadTime: navigation ? navigation.loadEventEnd - navigation.loadEventStart : 0,
        domContentLoaded: navigation ? navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart : 0,
        firstPaint: paint.find(p => p.name === 'first-paint')?.startTime || 0,
        firstContentfulPaint: paint.find(p => p.name === 'first-contentful-paint')?.startTime || 0
      };
    });
    
    if (performanceData.loadTime > 3000) {
      performanceIssues.push({
        type: 'Slow Load Time',
        message: `Page load time: ${performanceData.loadTime}ms (threshold: 3000ms)`,
        value: performanceData.loadTime,
        threshold: 3000
      });
    }
    
    if (performanceData.firstContentfulPaint > 1500) {
      performanceIssues.push({
        type: 'Slow First Contentful Paint',
        message: `FCP: ${performanceData.firstContentfulPaint}ms (threshold: 1500ms)`,
        value: performanceData.firstContentfulPaint,
        threshold: 1500
      });
    }
    
    // Test 4: Accessibility Issues
    console.log('\n♿ Testing Accessibility...');
    
    const a11yIssues = await page.evaluate(() => {
      const issues = [];
      
      try {
        // Check for missing alt text
        const images = Array.from(document.querySelectorAll('img'));
        images.forEach((img, i) => {
          if (!img.alt && !img.getAttribute('aria-label')) {
            issues.push(`Image ${i + 1} missing alt text or aria-label`);
          }
        });
        
        // Check for missing labels
        const inputs = Array.from(document.querySelectorAll('input'));
        inputs.forEach((input, i) => {
          if (!input.id) return;
          const label = document.querySelector(`label[for="${input.id}"]`);
          if (!label && !input.getAttribute('aria-label') && !input.getAttribute('aria-labelledby')) {
            issues.push(`Input ${i + 1} missing label or aria-label`);
          }
        });
        
        // Check for missing button labels
        const buttons = Array.from(document.querySelectorAll('button'));
        buttons.forEach((button, i) => {
          if (!button.textContent.trim() && !button.getAttribute('aria-label')) {
            issues.push(`Button ${i + 1} missing text content or aria-label`);
          }
        });
        
        // Check for proper heading hierarchy
        const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
        let lastLevel = 0;
        headings.forEach((heading, i) => {
          const level = parseInt(heading.tagName.charAt(1));
          if (level > lastLevel + 1) {
            issues.push(`Heading hierarchy issue: ${heading.tagName} after h${lastLevel}`);
          }
          lastLevel = level;
        });
        
      } catch (e) {
        issues.push('Accessibility evaluation error: ' + e.message);
      }
      
      return issues;
    });
    
    a11yIssues.forEach(issue => {
      accessibilityIssues.push({
        type: 'Accessibility Issue',
        message: issue,
        timestamp: new Date().toISOString()
      });
    });
    
    // Test 5: Security Issues
    console.log('\n🔒 Testing Security...');
    
    const securityIssues = await page.evaluate(() => {
      const issues = [];
      
      try {
        // Check for mixed content
        if (location.protocol === 'https:') {
          const resources = Array.from(document.querySelectorAll('img, script, link, iframe'));
          resources.forEach(resource => {
            const src = resource.src || resource.href;
            if (src && src.startsWith('http:')) {
              issues.push(`Mixed content detected: ${src}`);
            }
          });
        }
        
        // Check for inline scripts (potential XSS)
        const inlineScripts = Array.from(document.querySelectorAll('script:not([src])'));
        if (inlineScripts.length > 0) {
          issues.push(`${inlineScripts.length} inline scripts detected (potential XSS risk)`);
        }
        
        // Check for eval usage
        const scripts = Array.from(document.querySelectorAll('script[src]'));
        // This is a basic check - in a real scenario you'd need to fetch and analyze the scripts
        issues.push('Script content analysis not performed (requires additional implementation)');
        
      } catch (e) {
        issues.push('Security evaluation error: ' + e.message);
      }
      
      return issues;
    });
    
    securityIssues.forEach(issue => {
      securityIssues.push({
        type: 'Security Issue',
        message: issue,
        timestamp: new Date().toISOString()
      });
    });
    
    // Test 6: Theme Functionality Deep Dive
    console.log('\n🌙 Testing Theme Functionality...');
    
    // Wait a bit for SyzyChat to fully initialize
    await page.waitForTimeout(2000);
    
    const themeIssues = await page.evaluate(() => {
      const issues = [];
      
      try {
        const syzyChat = window.syzyChat;
        if (!syzyChat) {
          issues.push('SyzyChat not available for theme testing');
          return issues;
        }
        
        // Test theme methods
        if (typeof syzyChat.toggleTheme !== 'function') {
          issues.push('toggleTheme method not available');
        }
        
        if (typeof syzyChat.applyTheme !== 'function') {
          issues.push('applyTheme method not available');
        }
        
        if (typeof syzyChat.updateThemeButton !== 'function') {
          issues.push('updateThemeButton method not available');
        }
        
        // Test theme persistence
        const savedTheme = localStorage.getItem('syzychat-theme');
        if (!savedTheme) {
          issues.push('No theme preference saved in localStorage');
        } else {
          // Theme is saved, check if it matches current theme
          if (savedTheme !== syzyChat.currentTheme) {
            issues.push('Theme in localStorage does not match current theme');
          }
        }
        
        // Test theme button
        const themeButton = document.getElementById('theme-toggle');
        if (!themeButton) {
          issues.push('Theme toggle button not found');
        } else {
          if (!themeButton.textContent || (themeButton.textContent !== '🌙' && themeButton.textContent !== '☀️')) {
            issues.push('Theme button has invalid icon');
          }
        }
        
      } catch (e) {
        issues.push('Theme testing error: ' + e.message);
      }
      
      return issues;
    });
    
    themeIssues.forEach(issue => {
      errors.push({
        type: 'Theme Issue',
        message: issue,
        timestamp: new Date().toISOString()
      });
    });
    
    // Test 7: File Browser Functionality
    console.log('\n📁 Testing File Browser...');
    
    const fileBrowserIssues = await page.evaluate(() => {
      const issues = [];
      
      try {
        const fileBrowser = document.getElementById('file-browser');
        if (!fileBrowser) {
          issues.push('File browser element not found');
          return issues;
        }
        
        // Check for add project button
        const addProjectBtn = fileBrowser.querySelector('.btn-add-folder-empty, .btn-add-folder');
        if (!addProjectBtn) {
          issues.push('Add project button not found in file browser');
        } else if (!addProjectBtn.onclick) {
          issues.push('Add project button has no click handler');
        }
        
        // Check for empty state
        const emptyState = fileBrowser.querySelector('.empty-state');
        if (!emptyState) {
          issues.push('Empty state not found');
        }
        
        // Check for folder items
        const folderItems = fileBrowser.querySelectorAll('.folder-item');
        if (folderItems.length === 0) {
          // This is expected if no projects exist
        } else {
          folderItems.forEach((item, i) => {
            if (!item.onclick) {
              issues.push(`Folder item ${i + 1} has no click handler`);
            }
          });
        }
        
      } catch (e) {
        issues.push('File browser testing error: ' + e.message);
      }
      
      return issues;
    });
    
    fileBrowserIssues.forEach(issue => {
      errors.push({
        type: 'File Browser Issue',
        message: issue,
        timestamp: new Date().toISOString()
      });
    });
    
    // Generate comprehensive error report
    const errorReport = `# Error Review Report - SyzyChat

Generated on: ${new Date().toISOString()}
Test URL: https://syzygyx.github.io/syzychat/chat.html

## 🚨 Critical Errors (${errors.length})

${errors.length > 0 ? errors.map((error, i) => `
### ${i + 1}. ${error.type}
- **Message**: ${error.message}
- **Location**: ${error.location || 'N/A'}
- **Timestamp**: ${error.timestamp}
${error.stack ? `- **Stack**: \`\`\`\n${error.stack}\n\`\`\`` : ''}
`).join('\n') : 'No critical errors found! 🎉'}

## ⚠️ Warnings (${warnings.length})

${warnings.length > 0 ? warnings.map((warning, i) => `
### ${i + 1}. ${warning.type}
- **Message**: ${warning.message}
- **Location**: ${warning.location || 'N/A'}
- **Timestamp**: ${warning.timestamp}
`).join('\n') : 'No warnings found'}

## ⚡ Performance Issues (${performanceIssues.length})

${performanceIssues.length > 0 ? performanceIssues.map((issue, i) => `
### ${i + 1}. ${issue.type}
- **Message**: ${issue.message}
- **Value**: ${issue.value}ms
- **Threshold**: ${issue.threshold}ms
`).join('\n') : 'No performance issues found'}

## ♿ Accessibility Issues (${accessibilityIssues.length})

${accessibilityIssues.length > 0 ? accessibilityIssues.map((issue, i) => `
### ${i + 1}. ${issue.type}
- **Message**: ${issue.message}
- **Timestamp**: ${issue.timestamp}
`).join('\n') : 'No accessibility issues found'}

## 🔒 Security Issues (${securityIssues.length})

${securityIssues.length > 0 ? securityIssues.map((issue, i) => `
### ${i + 1}. ${issue.type}
- **Message**: ${issue.message}
- **Timestamp**: ${issue.timestamp}
`).join('\n') : 'No security issues found'}

## 📊 Summary

- **Critical Errors**: ${errors.length}
- **Warnings**: ${warnings.length}
- **Performance Issues**: ${performanceIssues.length}
- **Accessibility Issues**: ${accessibilityIssues.length}
- **Security Issues**: ${securityIssues.length}
- **Overall Status**: ${errors.length === 0 ? '🟢 Clean' : errors.length < 5 ? '🟡 Minor Issues' : '🔴 Critical Issues'}

## 🎯 Priority Actions

${errors.length === 0 ? 
  'No critical issues found! The application is running cleanly.' : 
  'Please address the critical errors listed above in order of priority.'}

## 🔧 Performance Metrics

- **Load Time**: ${performanceData.loadTime}ms
- **DOM Content Loaded**: ${performanceData.domContentLoaded}ms
- **First Paint**: ${performanceData.firstPaint}ms
- **First Contentful Paint**: ${performanceData.firstContentfulPaint}ms

---
*This error review was performed using comprehensive Playwright automation testing.*
`;

    // Write error report
    fs.writeFileSync('ERROR_REVIEW_REPORT.md', errorReport);
    console.log('\n📄 Error review report saved as ERROR_REVIEW_REPORT.md');
    
    // Take screenshot
    await page.screenshot({ path: 'error-review-screenshot.png' });
    console.log('📸 Error review screenshot saved as error-review-screenshot.png');
    
    // Summary
    console.log('\n📊 Error Review Summary');
    console.log('=======================');
    console.log(`Critical Errors: ${errors.length}`);
    console.log(`Warnings: ${warnings.length}`);
    console.log(`Performance Issues: ${performanceIssues.length}`);
    console.log(`Accessibility Issues: ${accessibilityIssues.length}`);
    console.log(`Security Issues: ${securityIssues.length}`);
    
    if (errors.length > 0) {
      console.log('\n🚨 Critical errors found:');
      errors.forEach((error, i) => {
        console.log(`  ${i + 1}. [${error.type}] ${error.message}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error review failed:', error);
    errors.push({
      type: 'Review Error',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  } finally {
    await browser.close();
  }
}

errorReview();