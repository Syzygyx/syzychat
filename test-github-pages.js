const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🌐 Testing GitHub Pages version...');
  
  try {
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { waitUntil: 'networkidle' });
    
    // Wait for SyzyChat to load
    await page.waitForSelector('#chat-messages', { timeout: 10000 });
    
    console.log('✅ Page loaded successfully');
    
    // Check for JavaScript errors
    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
        console.log('❌ Console error:', msg.text());
      }
    });
    
    // Wait a bit for initialization
    await page.waitForTimeout(2000);
    
    // Check if SyzyChat is initialized
    const syzyChatExists = await page.evaluate(() => typeof window.syzyChat !== 'undefined');
    console.log('SyzyChat initialized:', syzyChatExists);
    
    // Check panel elements
    const leftPanel = await page.$('#left-panel');
    const rightPanel = await page.$('#right-panel');
    const centerPanel = await page.$('.center-panel');
    const chatInput = await page.$('#chat-input');
    const projectsList = await page.$('#projects-list');
    const conversationsList = await page.$('#conversations-list');
    
    console.log('Panel elements:');
    console.log('- Left panel:', !!leftPanel);
    console.log('- Right panel:', !!rightPanel);
    console.log('- Center panel:', !!centerPanel);
    console.log('- Chat input:', !!chatInput);
    console.log('- Projects list:', !!projectsList);
    console.log('- Conversations list:', !!conversationsList);
    
    // Check for any errors
    if (errors.length > 0) {
      console.log('❌ JavaScript errors found:', errors.length);
    } else {
      console.log('✅ No JavaScript errors');
    }
    
    // Take a screenshot
    await page.screenshot({ path: 'github-pages-test.png', fullPage: true });
    console.log('📸 Screenshot saved as github-pages-test.png');
    
    // Check input box width
    const inputWidth = await page.evaluate(() => {
      const input = document.querySelector('#chat-input');
      return input ? input.offsetWidth : 0;
    });
    console.log('Input box width:', inputWidth + 'px');
    
    // Check if panels are visible
    const leftPanelVisible = await page.evaluate(() => {
      const panel = document.querySelector('#left-panel');
      return panel ? panel.offsetWidth > 0 : false;
    });
    const rightPanelVisible = await page.evaluate(() => {
      const panel = document.querySelector('#right-panel');
      return panel ? panel.offsetWidth > 0 : false;
    });
    
    console.log('Panel visibility:');
    console.log('- Left panel visible:', leftPanelVisible);
    console.log('- Right panel visible:', rightPanelVisible);
    
    // Check if projects are rendered
    const projectCount = await page.evaluate(() => {
      const projects = document.querySelectorAll('.project-item');
      return projects.length;
    });
    console.log('Projects rendered:', projectCount);
    
    // Check if conversations are rendered
    const conversationCount = await page.evaluate(() => {
      const conversations = document.querySelectorAll('.conversation-item');
      return conversations.length;
    });
    console.log('Conversations rendered:', conversationCount);
    
  } catch (error) {
    console.log('❌ Error loading page:', error.message);
  }
  
  await browser.close();
})();
