const { chromium } = require('playwright');

async function testLocalDebug() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('Testing local SyzyChat with collapsible panels...');
  
  // Listen for console messages and errors
  page.on('console', msg => {
    console.log(`[${msg.type()}] ${msg.text()}`);
  });
  
  page.on('pageerror', error => {
    console.log(`[Page Error] ${error.message}`);
  });
  
  try {
    // Navigate to local server
    await page.goto('http://localhost:8000/chat.html');
    
    // Wait for page to load
    await page.waitForTimeout(3000);
    
    // Check if SyzyChat is loaded
    const syzyChatLoaded = await page.evaluate(() => {
      return typeof window.SyzyChat !== 'undefined';
    });
    
    console.log('SyzyChat loaded:', syzyChatLoaded);
    
    // Check for panel toggle buttons
    const leftToggle = await page.locator('#left-panel-toggle');
    const rightToggle = await page.locator('#right-panel-toggle');
    
    console.log('Left panel toggle exists:', await leftToggle.count() > 0);
    console.log('Right panel toggle exists:', await rightToggle.count() > 0);
    
    // Test panel toggles
    if (await leftToggle.count() > 0) {
      console.log('Testing left panel toggle...');
      await leftToggle.click();
      await page.waitForTimeout(1000);
    }
    
    if (await rightToggle.count() > 0) {
      console.log('Testing right panel toggle...');
      await rightToggle.click();
      await page.waitForTimeout(1000);
    }
    
    // Check for projects and conversations
    const projectsList = await page.locator('#projects-list');
    const conversationsList = await page.locator('#conversations-list');
    const documentsList = await page.locator('#documents-list');
    
    console.log('Projects list exists:', await projectsList.count() > 0);
    console.log('Conversations list exists:', await conversationsList.count() > 0);
    console.log('Documents list exists:', await documentsList.count() > 0);
    
    // Check for triangle controls
    const triangles = await page.locator('.triangle');
    console.log('Triangle controls found:', await triangles.count());
    
    // Test adding a project
    const addProjectBtn = await page.locator('.btn-add-project');
    if (await addProjectBtn.count() > 0) {
      console.log('Add project button found');
    }
    
    // Test adding a document
    const addDocumentBtn = await page.locator('.btn-add-document');
    if (await addDocumentBtn.count() > 0) {
      console.log('Add document button found');
    }
    
    // Check for any JavaScript errors in the bundle
    const bundleErrors = await page.evaluate(() => {
      const errors = [];
      const scripts = document.querySelectorAll('script');
      scripts.forEach(script => {
        if (script.src && script.src.includes('syzychat-bundle.js')) {
          console.log('Found syzychat-bundle.js script');
        }
      });
      return errors;
    });
    
    console.log('Bundle errors:', bundleErrors);
    
    // Take a screenshot
    await page.screenshot({ path: 'local-test-screenshot.png' });
    console.log('Screenshot saved as local-test-screenshot.png');
    
  } catch (error) {
    console.error('Test error:', error);
  } finally {
    await browser.close();
  }
}

testLocalDebug().catch(console.error);