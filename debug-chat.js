const { chromium } = require('playwright');

async function debugChat() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  // Capture console messages
  page.on('console', msg => {
    console.log(`Console ${msg.type()}: ${msg.text()}`);
  });
  
  // Capture page errors
  page.on('pageerror', error => {
    console.log(`Page Error: ${error.message}`);
  });
  
  try {
    console.log('Loading chat.html...');
    await page.goto('http://localhost:8000/chat.html', { waitUntil: 'networkidle' });
    
    console.log('Waiting for page to load...');
    await page.waitForTimeout(3000);
    
    // Check if GoldenLayout is loaded
    const goldenLayoutLoaded = await page.evaluate(() => {
      return typeof window.GoldenLayout !== 'undefined';
    });
    console.log(`GoldenLayout loaded: ${goldenLayoutLoaded}`);
    
    // Check if SyzyChat is loaded
    const syzyChatLoaded = await page.evaluate(() => {
      return typeof window.SyzyChat !== 'undefined';
    });
    console.log(`SyzyChat loaded: ${syzyChatLoaded}`);
    
    // Check for layout container
    const layoutContainer = await page.locator('#layout-container').count();
    console.log(`Layout container found: ${layoutContainer > 0}`);
    
    // Check for any error messages in the page
    const errorElements = await page.locator('.error, [class*="error"]').count();
    console.log(`Error elements found: ${errorElements}`);
    
    // Get page title
    const title = await page.title();
    console.log(`Page title: ${title}`);
    
    // Check if there are any script errors in the HTML
    const scripts = await page.locator('script').count();
    console.log(`Script tags found: ${scripts}`);
    
  } catch (error) {
    console.log(`Error: ${error.message}`);
  } finally {
    await browser.close();
  }
}

debugChat().catch(console.error);