const { chromium } = require('playwright');

async function testAIStatusLight() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🔍 Testing AI Status Light...');
  console.log('============================');
  
  try {
    console.log('\n🌐 Loading SyzyChat...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    console.log('\n⏳ Waiting for initialization...');
    await page.waitForTimeout(5000);
    
    // Check if AI status light is present
    const statusLight = await page.$('#ai-status-light');
    if (statusLight) {
      console.log('✅ AI status light found');
      
      // Get status light properties
      const lightInfo = await page.evaluate(() => {
        const light = document.getElementById('ai-status-light');
        if (light) {
          return {
            className: light.className,
            title: light.title,
            innerHTML: light.innerHTML,
            isVisible: light.offsetWidth > 0 && light.offsetHeight > 0
          };
        }
        return null;
      });
      
      console.log('Status Light Info:');
      console.log(`  Class: ${lightInfo.className}`);
      console.log(`  Title: ${lightInfo.title}`);
      console.log(`  Content: ${lightInfo.innerHTML}`);
      console.log(`  Visible: ${lightInfo.isVisible}`);
      
      // Test AI status check
      console.log('\n🧪 Testing AI status check...');
      const aiStatus = await page.evaluate(() => {
        if (window.syzyChat && window.syzyChat.checkAIStatus) {
          return window.syzyChat.checkAIStatus();
        }
        return null;
      });
      
      if (aiStatus !== null) {
        console.log('✅ AI status check method available');
        console.log(`AI Status: ${aiStatus}`);
      } else {
        console.log('❌ AI status check method not available');
      }
      
      // Wait a bit more to see status changes
      console.log('\n⏳ Waiting for status updates...');
      await page.waitForTimeout(3000);
      
      // Check final status
      const finalStatus = await page.evaluate(() => {
        const light = document.getElementById('ai-status-light');
        if (light) {
          return {
            className: light.className,
            title: light.title,
            innerHTML: light.innerHTML
          };
        }
        return null;
      });
      
      console.log('\nFinal Status Light:');
      console.log(`  Class: ${finalStatus.className}`);
      console.log(`  Title: ${finalStatus.title}`);
      console.log(`  Content: ${finalStatus.innerHTML}`);
      
    } else {
      console.log('❌ AI status light not found');
    }
    
    // Take screenshot
    await page.screenshot({ path: 'ai-status-light-test.png' });
    console.log('\n📸 Screenshot saved as ai-status-light-test.png');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await browser.close();
  }
  
  console.log('\n✅ AI Status Light test completed!');
}

testAIStatusLight();