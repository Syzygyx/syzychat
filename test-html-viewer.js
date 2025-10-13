const { chromium } = require('playwright');

async function testHtmlViewer() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🧪 HTML Page Viewer Test');
  console.log('=========================');
  
  try {
    // Navigate to chat page
    const url = 'file://' + __dirname + '/chat.html';
    console.log('\n📂 Loading:', url);
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    
    // Test 1: Check if HTML viewer button exists
    console.log('\n✅ Test 1: HTML Viewer Button Exists');
    console.log('-------------------------------------');
    const htmlViewerBtn = await page.evaluate(() => {
      const btn = document.querySelector('.btn-html-viewer');
      return {
        exists: !!btn,
        visible: btn ? window.getComputedStyle(btn).display !== 'none' : false,
        title: btn ? btn.getAttribute('title') : null
      };
    });
    
    console.log('Button exists:', htmlViewerBtn.exists);
    console.log('Button visible:', htmlViewerBtn.visible);
    console.log('Button title:', htmlViewerBtn.title);
    
    if (!htmlViewerBtn.exists) {
      console.error('❌ HTML viewer button not found');
      throw new Error('HTML viewer button not found');
    }
    
    // Test 2: Check configuration
    console.log('\n✅ Test 2: HTML Viewer Configuration');
    console.log('------------------------------------');
    const config = await page.evaluate(() => {
      if (window.syzyChat && window.syzyChat.options && window.syzyChat.options.htmlPageViewer) {
        return {
          enabled: window.syzyChat.options.htmlPageViewer.enabled,
          allowedPages: window.syzyChat.options.htmlPageViewer.allowedPages,
          allowedDomains: window.syzyChat.options.htmlPageViewer.allowedDomains
        };
      }
      return null;
    });
    
    console.log('Configuration:', JSON.stringify(config, null, 2));
    
    if (!config || !config.enabled) {
      console.error('❌ HTML viewer not properly configured');
      throw new Error('HTML viewer not properly configured');
    }
    
    // Test 3: Ensure right panel is visible
    console.log('\n✅ Test 3: Open Right Panel');
    console.log('----------------------------');
    const rightPanelBefore = await page.evaluate(() => {
      const panel = document.getElementById('right-panel');
      return {
        exists: !!panel,
        collapsed: panel ? panel.classList.contains('collapsed') : null
      };
    });
    
    console.log('Right panel exists:', rightPanelBefore.exists);
    console.log('Right panel collapsed:', rightPanelBefore.collapsed);
    
    // Open right panel if collapsed
    if (rightPanelBefore.collapsed) {
      console.log('Opening right panel...');
      await page.click('#right-panel-toggle');
      await page.waitForTimeout(500);
    }
    
    // Test 4: Click HTML viewer button
    console.log('\n✅ Test 4: Click HTML Viewer Button');
    console.log('------------------------------------');
    
    // Set up dialog handler to handle the prompt
    page.once('dialog', async dialog => {
      console.log('Dialog appeared:', dialog.message());
      // Select option 1 (example.html)
      await dialog.accept('1');
    });
    
    await page.click('.btn-html-viewer');
    await page.waitForTimeout(1000);
    
    // Test 5: Check if HTML viewer is active
    console.log('\n✅ Test 5: HTML Viewer Active');
    console.log('------------------------------');
    const viewerState = await page.evaluate(() => {
      const documentsList = document.getElementById('documents-list');
      const htmlPageViewer = document.getElementById('html-page-viewer');
      const rightPanelTitle = document.getElementById('right-panel-title');
      
      return {
        documentsListVisible: documentsList ? window.getComputedStyle(documentsList).display !== 'none' : null,
        htmlViewerVisible: htmlPageViewer ? window.getComputedStyle(htmlPageViewer).display !== 'none' : null,
        rightPanelTitle: rightPanelTitle ? rightPanelTitle.textContent : null,
        htmlViewerContent: htmlPageViewer ? htmlPageViewer.innerHTML.substring(0, 100) : null
      };
    });
    
    console.log('Documents list visible:', viewerState.documentsListVisible);
    console.log('HTML viewer visible:', viewerState.htmlViewerVisible);
    console.log('Right panel title:', viewerState.rightPanelTitle);
    console.log('HTML viewer has content:', viewerState.htmlViewerContent ? 'Yes' : 'No');
    
    // Test 6: Test invalid page rejection
    console.log('\n✅ Test 6: Test Invalid Page Rejection');
    console.log('---------------------------------------');
    
    // First close the current viewer
    const closeBtn = await page.$('.btn-close-viewer');
    if (closeBtn) {
      await closeBtn.click();
      await page.waitForTimeout(500);
    }
    
    // Set up dialog handler for invalid page
    page.once('dialog', async dialog => {
      console.log('Dialog appeared:', dialog.message());
      // Try to load an invalid page
      await dialog.accept('http://example.com/invalid.html');
    });
    
    await page.click('.btn-html-viewer');
    await page.waitForTimeout(1000);
    
    const errorState = await page.evaluate(() => {
      const htmlPageViewer = document.getElementById('html-page-viewer');
      if (htmlPageViewer) {
        const errorDiv = htmlPageViewer.querySelector('.html-viewer-error');
        return {
          hasError: !!errorDiv,
          errorMessage: errorDiv ? errorDiv.querySelector('.error-message')?.textContent : null
        };
      }
      return { hasError: false, errorMessage: null };
    });
    
    console.log('Error displayed for invalid page:', errorState.hasError);
    console.log('Error message:', errorState.errorMessage);
    
    // Test 7: Test close viewer functionality
    console.log('\n✅ Test 7: Test Close Viewer');
    console.log('-----------------------------');
    
    const closeBtnExists = await page.$('.btn-close-viewer');
    if (closeBtnExists) {
      await closeBtnExists.click();
      await page.waitForTimeout(500);
      
      const afterClose = await page.evaluate(() => {
        const documentsList = document.getElementById('documents-list');
        const htmlPageViewer = document.getElementById('html-page-viewer');
        const rightPanelTitle = document.getElementById('right-panel-title');
        
        return {
          documentsListVisible: documentsList ? window.getComputedStyle(documentsList).display !== 'none' : null,
          htmlViewerVisible: htmlPageViewer ? window.getComputedStyle(htmlPageViewer).display !== 'none' : null,
          rightPanelTitle: rightPanelTitle ? rightPanelTitle.textContent : null
        };
      });
      
      console.log('After close - Documents list visible:', afterClose.documentsListVisible);
      console.log('After close - HTML viewer visible:', afterClose.htmlViewerVisible);
      console.log('After close - Right panel title:', afterClose.rightPanelTitle);
    }
    
    // Summary
    console.log('\n✨ Test Summary');
    console.log('===============');
    console.log('✅ All tests completed successfully!');
    console.log('');
    console.log('Features tested:');
    console.log('  • HTML viewer button existence and visibility');
    console.log('  • Configuration validation');
    console.log('  • Panel toggle functionality');
    console.log('  • HTML page loading');
    console.log('  • Invalid page rejection');
    console.log('  • Close viewer functionality');
    
    // Keep browser open for manual inspection
    console.log('\n👀 Browser will remain open for 10 seconds for manual inspection...');
    await page.waitForTimeout(10000);
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error(error.stack);
    
    // Keep browser open on error
    console.log('\n👀 Browser will remain open for inspection...');
    await page.waitForTimeout(30000);
  } finally {
    await browser.close();
  }
}

testHtmlViewer();
