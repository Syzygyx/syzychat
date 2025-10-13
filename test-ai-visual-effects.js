const { chromium } = require('playwright');

async function testAIVisualEffects() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🎨 Testing AI Visual Effects...');
  console.log('===============================');
  
  try {
    console.log('\n🌐 Loading SyzyChat...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    console.log('\n⏳ Waiting for initialization...');
    await page.waitForTimeout(5000);
    
    // Check AI status light
    const statusLight = await page.$('#ai-status-light');
    if (statusLight) {
      console.log('✅ AI status light found');
      
      const lightInfo = await page.evaluate(() => {
        const light = document.getElementById('ai-status-light');
        return {
          className: light.className,
          title: light.title,
          innerHTML: light.innerHTML,
          isVisible: light.offsetWidth > 0 && light.offsetHeight > 0
        };
      });
      
      console.log('Status Light:');
      console.log(`  Class: ${lightInfo.className}`);
      console.log(`  Title: ${lightInfo.title}`);
      console.log(`  Content: ${lightInfo.innerHTML}`);
      console.log(`  Visible: ${lightInfo.isVisible}`);
    } else {
      console.log('❌ AI status light not found');
    }
    
    // Check center panel border
    const centerPanel = await page.$('#center-panel');
    if (centerPanel) {
      console.log('\n✅ Center panel found');
      
      const panelInfo = await page.evaluate(() => {
        const panel = document.getElementById('center-panel');
        const computedStyle = window.getComputedStyle(panel);
        return {
          className: panel.className,
          borderColor: computedStyle.borderColor,
          borderWidth: computedStyle.borderWidth,
          boxShadow: computedStyle.boxShadow,
          hasAnimation: computedStyle.animation !== 'none'
        };
      });
      
      console.log('Center Panel Border:');
      console.log(`  Class: ${panelInfo.className}`);
      console.log(`  Border Color: ${panelInfo.borderColor}`);
      console.log(`  Border Width: ${panelInfo.borderWidth}`);
      console.log(`  Box Shadow: ${panelInfo.boxShadow}`);
      console.log(`  Has Animation: ${panelInfo.hasAnimation}`);
      
      // Check if AI status classes are applied
      const hasAIStatus = panelInfo.className.includes('ai-status-');
      console.log(`  Has AI Status Class: ${hasAIStatus}`);
      
      if (hasAIStatus) {
        if (panelInfo.className.includes('ai-status-online')) {
          console.log('  🟢 Status: Online (Cyan border expected)');
        } else if (panelInfo.className.includes('ai-status-offline')) {
          console.log('  🔴 Status: Offline (Red border expected)');
        } else if (panelInfo.className.includes('ai-status-checking')) {
          console.log('  🟡 Status: Checking (Orange border expected)');
        }
      }
    } else {
      console.log('❌ Center panel not found');
    }
    
    // Test theme toggle to see if border changes
    console.log('\n🌙 Testing theme toggle...');
    const themeButton = await page.$('#theme-toggle');
    if (themeButton) {
      await themeButton.click();
      await page.waitForTimeout(2000);
      console.log('✅ Theme toggled');
      
      // Check if border still works in light theme
      const lightThemeInfo = await page.evaluate(() => {
        const panel = document.getElementById('center-panel');
        const computedStyle = window.getComputedStyle(panel);
        return {
          className: panel.className,
          borderColor: computedStyle.borderColor,
          hasAnimation: computedStyle.animation !== 'none'
        };
      });
      
      console.log('Light Theme Panel:');
      console.log(`  Class: ${lightThemeInfo.className}`);
      console.log(`  Border Color: ${lightThemeInfo.borderColor}`);
      console.log(`  Has Animation: ${lightThemeInfo.hasAnimation}`);
    }
    
    // Test AI status check
    console.log('\n🧪 Testing AI status check...');
    const aiStatus = await page.evaluate(() => {
      if (window.syzyChat && window.syzyChat.checkAIStatus) {
        return window.syzyChat.checkAIStatus();
      }
      return null;
    });
    
    if (aiStatus !== null) {
      console.log(`✅ AI status check completed: ${aiStatus}`);
    } else {
      console.log('❌ AI status check failed');
    }
    
    // Wait for any status changes
    console.log('\n⏳ Waiting for status updates...');
    await page.waitForTimeout(3000);
    
    // Final status check
    const finalStatus = await page.evaluate(() => {
      const light = document.getElementById('ai-status-light');
      const panel = document.getElementById('center-panel');
      const computedStyle = window.getComputedStyle(panel);
      
      return {
        light: {
          className: light ? light.className : 'not found',
          title: light ? light.title : 'not found',
          innerHTML: light ? light.innerHTML : 'not found'
        },
        panel: {
          className: panel ? panel.className : 'not found',
          borderColor: panel ? computedStyle.borderColor : 'not found',
          hasAnimation: panel ? computedStyle.animation !== 'none' : false
        }
      };
    });
    
    console.log('\n📊 Final Status:');
    console.log('Status Light:');
    console.log(`  Class: ${finalStatus.light.className}`);
    console.log(`  Title: ${finalStatus.light.title}`);
    console.log(`  Content: ${finalStatus.light.innerHTML}`);
    console.log('Center Panel:');
    console.log(`  Class: ${finalStatus.panel.className}`);
    console.log(`  Border Color: ${finalStatus.panel.borderColor}`);
    console.log(`  Has Animation: ${finalStatus.panel.hasAnimation}`);
    
    // Take final screenshot
    await page.screenshot({ path: 'ai-visual-effects-test.png' });
    console.log('\n📸 Screenshot saved as ai-visual-effects-test.png');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await browser.close();
  }
  
  console.log('\n✅ AI Visual Effects test completed!');
}

testAIVisualEffects();