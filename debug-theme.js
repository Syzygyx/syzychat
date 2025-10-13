const { chromium } = require('playwright');

async function debugTheme() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  console.log('🔍 Debugging Theme Persistence...');
  console.log('==================================');
  
  try {
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { waitUntil: 'networkidle' });
    await page.waitForTimeout(5000);
    
    const themeDebug = await page.evaluate(() => {
      return {
        localStorageTheme: localStorage.getItem('syzychat-theme'),
        allLocalStorage: Object.keys(localStorage).map(key => ({ key, value: localStorage.getItem(key) })),
        syzyChatExists: typeof window.syzyChat !== 'undefined',
        syzyChatTheme: window.syzyChat ? window.syzyChat.currentTheme : null,
        bodyClasses: document.body.className,
        themeButton: document.getElementById('theme-toggle') ? document.getElementById('theme-toggle').textContent : null
      };
    });
    
    console.log('📊 Theme Debug Results:');
    console.log(`  localStorage theme: ${themeDebug.localStorageTheme}`);
    console.log(`  SyzyChat exists: ${themeDebug.syzyChatExists}`);
    console.log(`  SyzyChat theme: ${themeDebug.syzyChatTheme}`);
    console.log(`  Body classes: ${themeDebug.bodyClasses}`);
    console.log(`  Theme button: ${themeDebug.themeButton}`);
    console.log('\n📦 All localStorage items:');
    themeDebug.allLocalStorage.forEach(item => {
      console.log(`  ${item.key}: ${item.value}`);
    });
    
    // Test theme toggle
    console.log('\n🔄 Testing theme toggle...');
    await page.click('#theme-toggle');
    await page.waitForTimeout(1000);
    
    const afterToggle = await page.evaluate(() => {
      return {
        localStorageTheme: localStorage.getItem('syzychat-theme'),
        syzyChatTheme: window.syzyChat ? window.syzyChat.currentTheme : null,
        bodyClasses: document.body.className,
        themeButton: document.getElementById('theme-toggle') ? document.getElementById('theme-toggle').textContent : null
      };
    });
    
    console.log('📊 After Toggle:');
    console.log(`  localStorage theme: ${afterToggle.localStorageTheme}`);
    console.log(`  SyzyChat theme: ${afterToggle.syzyChatTheme}`);
    console.log(`  Body classes: ${afterToggle.bodyClasses}`);
    console.log(`  Theme button: ${afterToggle.themeButton}`);
    
  } catch (error) {
    console.error('❌ Debug error:', error);
  } finally {
    await browser.close();
  }
}

debugTheme();