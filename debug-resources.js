const { chromium } = require('playwright');

async function debugResources() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  console.log('🔍 Debugging Resource Loading...');
  console.log('================================');
  
  try {
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    
    // Check all loaded resources
    const resources = await page.evaluate(() => {
      const stylesheets = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
      const scripts = Array.from(document.querySelectorAll('script[src]'));
      
      return {
        stylesheets: stylesheets.map(link => ({
          href: link.href,
          loaded: link.sheet !== null,
          name: link.href.split('/').pop()
        })),
        scripts: scripts.map(script => ({
          src: script.src,
          name: script.src.split('/').pop()
        }))
      };
    });
    
    console.log('\n📄 Stylesheets:');
    resources.stylesheets.forEach((sheet, i) => {
      console.log(`  ${i + 1}. ${sheet.name} - ${sheet.loaded ? '✅ Loaded' : '❌ Failed'}`);
      console.log(`     URL: ${sheet.href}`);
    });
    
    console.log('\n📜 Scripts:');
    resources.scripts.forEach((script, i) => {
      console.log(`  ${i + 1}. ${script.name}`);
      console.log(`     URL: ${script.src}`);
    });
    
    // Check for specific SyzyChat files
    const syzyChatFiles = await page.evaluate(() => {
      const stylesheets = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
      const scripts = Array.from(document.querySelectorAll('script[src]'));
      
      const syzyChatCSS = stylesheets.find(link => 
        link.href.includes('syzychat-panel.css') || 
        link.href.includes('syzychat') && link.href.includes('.css')
      );
      
      const syzyChatJS = scripts.find(script => 
        script.src.includes('syzychat.js') || 
        script.src.includes('syzychat') && script.src.includes('.js')
      );
      
      return {
        cssFound: !!syzyChatCSS,
        cssUrl: syzyChatCSS ? syzyChatCSS.href : null,
        cssLoaded: syzyChatCSS ? syzyChatCSS.sheet !== null : false,
        jsFound: !!syzyChatJS,
        jsUrl: syzyChatJS ? syzyChatJS.src : null
      };
    });
    
    console.log('\n🎯 SyzyChat Files:');
    console.log(`  CSS Found: ${syzyChatFiles.cssFound ? '✅' : '❌'}`);
    console.log(`  CSS URL: ${syzyChatFiles.cssUrl || 'Not found'}`);
    console.log(`  CSS Loaded: ${syzyChatFiles.cssLoaded ? '✅' : '❌'}`);
    console.log(`  JS Found: ${syzyChatFiles.jsFound ? '✅' : '❌'}`);
    console.log(`  JS URL: ${syzyChatFiles.jsUrl || 'Not found'}`);
    
    // Check if SyzyChat is working despite missing files
    const syzyChatStatus = await page.evaluate(() => {
      return {
        syzyChatExists: typeof window.syzyChat !== 'undefined',
        syzyChatInitialized: window.syzyChat ? window.syzyChat.initialized : false,
        hasThemeToggle: window.syzyChat ? typeof window.syzyChat.toggleTheme === 'function' : false,
        currentTheme: window.syzyChat ? window.syzyChat.currentTheme : null
      };
    });
    
    console.log('\n🔧 SyzyChat Status:');
    console.log(`  Exists: ${syzyChatStatus.syzyChatExists ? '✅' : '❌'}`);
    console.log(`  Initialized: ${syzyChatStatus.syzyChatInitialized ? '✅' : '❌'}`);
    console.log(`  Has Theme Toggle: ${syzyChatStatus.hasThemeToggle ? '✅' : '❌'}`);
    console.log(`  Current Theme: ${syzyChatStatus.currentTheme || 'Unknown'}`);
    
    // Check for network errors
    const networkErrors = await page.evaluate(() => {
      return window.consoleErrors || [];
    });
    
    console.log('\n🚨 Network Errors:');
    if (networkErrors.length === 0) {
      console.log('  No network errors detected');
    } else {
      networkErrors.forEach((error, i) => {
        console.log(`  ${i + 1}. ${error}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Debug error:', error);
  } finally {
    await browser.close();
  }
}

debugResources();