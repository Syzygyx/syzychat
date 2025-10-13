const { chromium } = require('playwright');

async function testDeployedPages() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🌐 Testing Deployed GitHub Pages...');
  console.log('===================================');
  
  const results = {
    timestamp: new Date().toISOString(),
    pages: {},
    errors: [],
    warnings: []
  };
  
  // Capture console messages
  page.on('console', msg => {
    const type = msg.type();
    const text = msg.text();
    
    if (type === 'error') {
      results.errors.push(text);
      console.log(`❌ ERROR: ${text}`);
    } else if (type === 'warning') {
      results.warnings.push(text);
      console.log(`⚠️ WARNING: ${text}`);
    }
  });
  
  try {
    // Test 1: Main Chat Page
    console.log('\n📱 Testing Main Chat Page (/chat.html)...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    await page.waitForTimeout(3000);
    
    const chatPageStatus = await page.evaluate(() => {
      return {
        title: document.title,
        syzyChatExists: typeof window.syzyChat !== 'undefined',
        syzyChatInitialized: window.syzyChat ? window.syzyChat.initialized : false,
        leftPanel: !!document.getElementById('left-panel'),
        rightPanel: !!document.getElementById('right-panel'),
        centerPanel: !!document.getElementById('center-panel'),
        chatInput: !!document.getElementById('chat-input'),
        fileBrowser: !!document.getElementById('file-browser'),
        themeToggle: !!document.getElementById('theme-toggle'),
        hasErrors: window.consoleErrors && window.consoleErrors.length > 0
      };
    });
    
    console.log('Chat Page Status:');
    console.log(`  Title: ${chatPageStatus.title}`);
    console.log(`  SyzyChat exists: ${chatPageStatus.syzyChatExists}`);
    console.log(`  SyzyChat initialized: ${chatPageStatus.syzyChatInitialized}`);
    console.log(`  All panels present: ${chatPageStatus.leftPanel && chatPageStatus.rightPanel && chatPageStatus.centerPanel}`);
    console.log(`  Chat input: ${chatPageStatus.chatInput}`);
    console.log(`  File browser: ${chatPageStatus.fileBrowser}`);
    console.log(`  Theme toggle: ${chatPageStatus.themeToggle}`);
    
    results.pages.chat = {
      url: 'https://syzygyx.github.io/syzychat/chat.html',
      status: 'loaded',
      ...chatPageStatus
    };
    
    // Test theme toggle
    console.log('\n🌙 Testing Theme Toggle...');
    try {
      const themeButton = await page.$('#theme-toggle');
      if (themeButton) {
        await themeButton.click();
        await page.waitForTimeout(1000);
        console.log('✅ Theme toggle clicked');
      }
    } catch (error) {
      console.log('❌ Theme toggle failed:', error.message);
    }
    
    // Test panel toggles
    console.log('\n🔄 Testing Panel Toggles...');
    try {
      const leftToggle = await page.$('#left-panel-toggle');
      if (leftToggle) {
        await leftToggle.click();
        await page.waitForTimeout(1000);
        console.log('✅ Left panel toggle clicked');
      }
      
      const rightToggle = await page.$('#right-panel-toggle');
      if (rightToggle) {
        await rightToggle.click();
        await page.waitForTimeout(1000);
        console.log('✅ Right panel toggle clicked');
      }
    } catch (error) {
      console.log('❌ Panel toggles failed:', error.message);
    }
    
    // Test file browser
    console.log('\n📁 Testing File Browser...');
    try {
      const addProjectBtn = await page.$('.btn-add-folder-empty, .btn-add-folder');
      if (addProjectBtn) {
        await addProjectBtn.click();
        await page.waitForTimeout(1000);
        console.log('✅ Add project button clicked');
      }
    } catch (error) {
      console.log('❌ File browser test failed:', error.message);
    }
    
    // Test chat input
    console.log('\n💬 Testing Chat Input...');
    try {
      const chatInput = await page.$('#chat-input');
      if (chatInput) {
        await chatInput.click();
        await chatInput.type('Hello, this is a test message!');
        console.log('✅ Chat input working');
        
        // Try to send message
        const sendButton = await page.$('.btn-send, #send-button');
        if (sendButton) {
          await sendButton.click();
          await page.waitForTimeout(2000);
          console.log('✅ Send button clicked');
        }
      }
    } catch (error) {
      console.log('❌ Chat input test failed:', error.message);
    }
    
    await page.screenshot({ path: 'deployed-chat-page.png' });
    console.log('📸 Chat page screenshot saved');
    
    // Test 2: Index Demo Page
    console.log('\n📱 Testing Index Demo Page (/index.html)...');
    await page.goto('https://syzygyx.github.io/syzychat/index.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    await page.waitForTimeout(3000);
    
    const indexPageStatus = await page.evaluate(() => {
      return {
        title: document.title,
        syzyChatExists: typeof window.SyzyChat !== 'undefined',
        hasDemoButtons: document.querySelectorAll('button').length > 0,
        hasErrors: window.consoleErrors && window.consoleErrors.length > 0,
        errorCount: window.consoleErrors ? window.consoleErrors.length : 0
      };
    });
    
    console.log('Index Page Status:');
    console.log(`  Title: ${indexPageStatus.title}`);
    console.log(`  SyzyChat exists: ${indexPageStatus.syzyChatExists}`);
    console.log(`  Demo buttons: ${indexPageStatus.hasDemoButtons}`);
    console.log(`  Has errors: ${indexPageStatus.hasErrors}`);
    console.log(`  Error count: ${indexPageStatus.errorCount}`);
    
    results.pages.index = {
      url: 'https://syzygyx.github.io/syzychat/index.html',
      status: 'loaded',
      ...indexPageStatus
    };
    
    // Test demo buttons
    console.log('\n🎮 Testing Demo Buttons...');
    try {
      const buttons = await page.$$('button');
      if (buttons.length > 0) {
        console.log(`Found ${buttons.length} buttons`);
        
        // Try clicking a few demo buttons
        for (let i = 0; i < Math.min(3, buttons.length); i++) {
          try {
            await buttons[i].click();
            await page.waitForTimeout(500);
            console.log(`✅ Button ${i + 1} clicked`);
          } catch (error) {
            console.log(`❌ Button ${i + 1} failed: ${error.message}`);
          }
        }
      }
    } catch (error) {
      console.log('❌ Demo buttons test failed:', error.message);
    }
    
    await page.screenshot({ path: 'deployed-index-page.png' });
    console.log('📸 Index page screenshot saved');
    
    // Test 3: Other Demo Pages
    const demoPages = [
      'demo-pyodide-integration.html',
      'demo-easyeda.html',
      'demo-ai-python-chat.html'
    ];
    
    for (const demoPage of demoPages) {
      console.log(`\n📱 Testing ${demoPage}...`);
      try {
        await page.goto(`https://syzygyx.github.io/syzychat/${demoPage}`, { 
          waitUntil: 'networkidle',
          timeout: 15000 
        });
        
        await page.waitForTimeout(2000);
        
        const demoStatus = await page.evaluate(() => {
          return {
            title: document.title,
            loaded: document.readyState === 'complete',
            hasContent: document.body.textContent.length > 100
          };
        });
        
        console.log(`  Title: ${demoStatus.title}`);
        console.log(`  Loaded: ${demoStatus.loaded}`);
        console.log(`  Has content: ${demoStatus.hasContent}`);
        
        results.pages[demoPage] = {
          url: `https://syzygyx.github.io/syzychat/${demoPage}`,
          status: demoStatus.loaded ? 'loaded' : 'failed',
          ...demoStatus
        };
        
      } catch (error) {
        console.log(`❌ ${demoPage} failed: ${error.message}`);
        results.pages[demoPage] = {
          url: `https://syzygyx.github.io/syzychat/${demoPage}`,
          status: 'failed',
          error: error.message
        };
      }
    }
    
  } catch (error) {
    console.error('❌ Test suite failed:', error);
    results.error = error.message;
  } finally {
    await browser.close();
  }
  
  // Summary
  console.log('\n📊 Deployed Pages Test Summary');
  console.log('===============================');
  
  Object.keys(results.pages).forEach(pageName => {
    const page = results.pages[pageName];
    const status = page.status === 'loaded' ? '✅' : '❌';
    console.log(`${status} ${pageName}: ${page.status}`);
    if (page.error) {
      console.log(`   Error: ${page.error}`);
    }
  });
  
  console.log(`\n🚨 Total Errors: ${results.errors.length}`);
  console.log(`⚠️ Total Warnings: ${results.warnings.length}`);
  
  if (results.errors.length > 0) {
    console.log('\nTop Errors:');
    results.errors.slice(0, 5).forEach((error, i) => {
      console.log(`  ${i + 1}. ${error}`);
    });
  }
  
  // Save results
  const fs = require('fs');
  fs.writeFileSync('deployed-pages-test-results.json', JSON.stringify(results, null, 2));
  console.log('\n📄 Results saved to deployed-pages-test-results.json');
}

testDeployedPages();