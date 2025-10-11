const { chromium } = require('playwright');

async function runTests() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('Testing SyzyChat Example Page...');
  
  try {
    // Test 1: Load example page
    await page.goto('http://localhost:8000/example.html');
    console.log('✅ Example page loaded successfully');
    
    // Test 2: Check if SyzyChat is available
    const syzyChatAvailable = await page.evaluate(() => {
      return typeof window.SyzyChat !== 'undefined';
    });
    console.log('✅ SyzyChat library loaded:', syzyChatAvailable);
    
    // Test 3: Test emoji rendering
    await page.click('button:has-text("Demo Emoji")');
    await page.waitForTimeout(1000);
    const emojiOutput = await page.locator('#emojiOutput').textContent();
    console.log('✅ Emoji demo result:', emojiOutput.includes('😊') ? 'PASS' : 'FAIL');
    
    // Test 4: Test markdown rendering
    await page.click('button:has-text("Demo Markdown")');
    await page.waitForTimeout(1000);
    const markdownOutput = await page.locator('#markdownOutput').textContent();
    console.log('✅ Markdown demo result:', markdownOutput.includes('Bold') ? 'PASS' : 'FAIL');
    
    // Test 5: Test dark mode toggle
    await page.click('button:has-text("Toggle Dark Mode")');
    await page.waitForTimeout(1000);
    const darkModeClass = await page.locator('body').getAttribute('class');
    console.log('✅ Dark mode toggle:', darkModeClass.includes('syzychat-dark-mode') ? 'PASS' : 'FAIL');
    
    // Test 6: Test Mermaid rendering
    await page.click('button:has-text("Demo Mermaid")');
    await page.waitForTimeout(3000); // Wait longer for Mermaid to render
    const mermaidOutput = await page.locator('#mermaidOutput');
    const hasSvg = await mermaidOutput.locator('svg').count() > 0;
    console.log('✅ Mermaid demo result:', hasSvg ? 'PASS' : 'FAIL');
    
    console.log('\n🎉 All tests completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await browser.close();
  }
}

runTests();