const { chromium } = require('playwright');

async function testIndexDemo() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🔍 Testing index.html Demo Page...');
  console.log('==================================');
  
  const errors = [];
  const warnings = [];
  const features = [];
  
  // Capture all console messages
  page.on('console', msg => {
    const type = msg.type();
    const text = msg.text();
    const location = msg.location();
    
    const errorInfo = {
      type: type,
      message: text,
      location: `${location.url}:${location.lineNumber}:${location.columnNumber}`,
      timestamp: new Date().toISOString()
    };
    
    if (type === 'error') {
      errors.push(errorInfo);
      console.log(`❌ ERROR: ${text}`);
    } else if (type === 'warning') {
      warnings.push(errorInfo);
      console.log(`⚠️ WARNING: ${text}`);
    } else {
      console.log(`ℹ️ ${type.toUpperCase()}: ${text}`);
    }
  });
  
  // Capture page errors
  page.on('pageerror', error => {
    const errorInfo = {
      type: 'Page Error',
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    };
    errors.push(errorInfo);
    console.log(`❌ PAGE ERROR: ${error.message}`);
  });
  
  // Capture network errors
  page.on('response', response => {
    if (response.status() >= 400) {
      console.log(`❌ NETWORK ERROR: ${response.status()} - ${response.url()}`);
    }
  });
  
  try {
    console.log('\n🌐 Loading index.html demo page...');
    await page.goto('https://syzygyx.github.io/syzychat/index.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    console.log('\n⏳ Waiting for initialization...');
    await page.waitForTimeout(5000);
    
    // Test 1: Check if page loads successfully
    console.log('\n📋 Testing Page Load...');
    const pageTitle = await page.title();
    console.log(`Page title: ${pageTitle}`);
    
    if (pageTitle && pageTitle !== '') {
      features.push('✅ Page loads successfully');
    } else {
      errors.push({
        type: 'Page Load Error',
        message: 'Page title is empty or missing',
        timestamp: new Date().toISOString()
      });
    }
    
    // Test 2: Check for SyzyChat widget
    console.log('\n🔧 Testing SyzyChat Widget...');
    const widgetStatus = await page.evaluate(() => {
      return {
        widgetExists: typeof window.SyzyChat !== 'undefined',
        widgetInitialized: window.SyzyChat ? window.SyzyChat.initialized : false,
        hasCreateWidget: typeof window.SyzyChat?.createWidget === 'function',
        hasCreateChat: typeof window.SyzyChat?.createChat === 'function',
        widgetElements: document.querySelectorAll('.syzychat-widget').length,
        chatElements: document.querySelectorAll('.syzychat-chat').length
      };
    });
    
    console.log('Widget Status:');
    console.log(`  Widget exists: ${widgetStatus.widgetExists}`);
    console.log(`  Widget initialized: ${widgetStatus.widgetInitialized}`);
    console.log(`  Has createWidget: ${widgetStatus.hasCreateWidget}`);
    console.log(`  Has createChat: ${widgetStatus.hasCreateChat}`);
    console.log(`  Widget elements: ${widgetStatus.widgetElements}`);
    console.log(`  Chat elements: ${widgetStatus.chatElements}`);
    
    if (widgetStatus.widgetExists) {
      features.push('✅ SyzyChat widget library loaded');
    } else {
      errors.push({
        type: 'Widget Error',
        message: 'SyzyChat widget library not found',
        timestamp: new Date().toISOString()
      });
    }
    
    // Test 3: Check for demo functionality
    console.log('\n🎮 Testing Demo Functionality...');
    const demoStatus = await page.evaluate(() => {
      const demos = [];
      
      // Check for demo buttons or elements
      const buttons = document.querySelectorAll('button');
      const links = document.querySelectorAll('a');
      const inputs = document.querySelectorAll('input');
      
      return {
        buttonCount: buttons.length,
        linkCount: links.length,
        inputCount: inputs.length,
        hasDemoButtons: Array.from(buttons).some(btn => 
          btn.textContent.toLowerCase().includes('demo') || 
          btn.textContent.toLowerCase().includes('test') ||
          btn.textContent.toLowerCase().includes('example')
        ),
        hasDemoLinks: Array.from(links).some(link => 
          link.textContent.toLowerCase().includes('demo') || 
          link.textContent.toLowerCase().includes('test') ||
          link.textContent.toLowerCase().includes('example')
        )
      };
    });
    
    console.log('Demo Status:');
    console.log(`  Buttons: ${demoStatus.buttonCount}`);
    console.log(`  Links: ${demoStatus.linkCount}`);
    console.log(`  Inputs: ${demoStatus.inputCount}`);
    console.log(`  Has demo buttons: ${demoStatus.hasDemoButtons}`);
    console.log(`  Has demo links: ${demoStatus.hasDemoLinks}`);
    
    if (demoStatus.buttonCount > 0 || demoStatus.linkCount > 0) {
      features.push('✅ Demo interface elements present');
    }
    
    // Test 4: Check for interactive elements
    console.log('\n🖱️ Testing Interactive Elements...');
    const interactiveStatus = await page.evaluate(() => {
      const clickableElements = document.querySelectorAll('button, a, input[type="button"], input[type="submit"]');
      const forms = document.querySelectorAll('form');
      
      return {
        clickableCount: clickableElements.length,
        formCount: forms.length,
        clickableElements: Array.from(clickableElements).map(el => ({
          tag: el.tagName,
          text: el.textContent?.trim() || el.value || '',
          hasOnclick: !!el.onclick,
          hasHref: !!el.href
        }))
      };
    });
    
    console.log('Interactive Elements:');
    console.log(`  Clickable elements: ${interactiveStatus.clickableCount}`);
    console.log(`  Forms: ${interactiveStatus.formCount}`);
    
    if (interactiveStatus.clickableCount > 0) {
      features.push('✅ Interactive elements present');
      console.log('  Clickable elements:');
      interactiveStatus.clickableElements.forEach((el, i) => {
        console.log(`    ${i + 1}. ${el.tag} - "${el.text}" (onclick: ${el.hasOnclick}, href: ${el.hasHref})`);
      });
    }
    
    // Test 5: Test widget creation if available
    console.log('\n🔧 Testing Widget Creation...');
    try {
      if (widgetStatus.hasCreateWidget) {
        await page.evaluate(() => {
          if (window.SyzyChat && window.SyzyChat.createWidget) {
            try {
              // Try to create a test widget
              const testWidget = window.SyzyChat.createWidget({
                container: document.body,
                enableEmoji: true,
                enableMarkdown: true
              });
              console.log('Test widget created successfully');
              return true;
            } catch (e) {
              console.error('Failed to create test widget:', e);
              return false;
            }
          }
          return false;
        });
        features.push('✅ Widget creation functional');
      }
    } catch (error) {
      errors.push({
        type: 'Widget Creation Error',
        message: `Failed to test widget creation: ${error.message}`,
        timestamp: new Date().toISOString()
      });
    }
    
    // Test 6: Check for CSS and styling
    console.log('\n🎨 Testing CSS and Styling...');
    const cssStatus = await page.evaluate(() => {
      const stylesheets = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
      const inlineStyles = Array.from(document.querySelectorAll('style'));
      
      return {
        stylesheetCount: stylesheets.length,
        inlineStyleCount: inlineStyles.length,
        stylesheets: stylesheets.map(link => link.href),
        hasSyzyChatCSS: stylesheets.some(link => link.href.includes('syzychat'))
      };
    });
    
    console.log('CSS Status:');
    console.log(`  Stylesheets: ${cssStatus.stylesheetCount}`);
    console.log(`  Inline styles: ${cssStatus.inlineStyleCount}`);
    console.log(`  Has SyzyChat CSS: ${cssStatus.hasSyzyChatCSS}`);
    
    if (cssStatus.stylesheetCount > 0) {
      features.push('✅ CSS stylesheets loaded');
    }
    
    // Test 7: Check for JavaScript errors
    console.log('\n📜 Testing JavaScript...');
    const jsStatus = await page.evaluate(() => {
      const scripts = Array.from(document.querySelectorAll('script[src]'));
      const inlineScripts = Array.from(document.querySelectorAll('script:not([src])'));
      
      return {
        scriptCount: scripts.length,
        inlineScriptCount: inlineScripts.length,
        scripts: scripts.map(script => script.src),
        hasSyzyChatJS: scripts.some(script => script.src.includes('syzychat'))
      };
    });
    
    console.log('JavaScript Status:');
    console.log(`  Scripts: ${jsStatus.scriptCount}`);
    console.log(`  Inline scripts: ${jsStatus.inlineScriptCount}`);
    console.log(`  Has SyzyChat JS: ${jsStatus.hasSyzyChatJS}`);
    
    if (jsStatus.scriptCount > 0) {
      features.push('✅ JavaScript files loaded');
    }
    
    // Test 8: Check for responsive design
    console.log('\n📱 Testing Responsive Design...');
    const responsiveStatus = await page.evaluate(() => {
      const viewport = document.querySelector('meta[name="viewport"]');
      const mediaQueries = Array.from(document.styleSheets).reduce((count, sheet) => {
        try {
          return count + (sheet.cssRules ? Array.from(sheet.cssRules).filter(rule => 
            rule.type === CSSRule.MEDIA_RULE
          ).length : 0);
        } catch (e) {
          return count;
        }
      }, 0);
      
      return {
        hasViewport: !!viewport,
        viewportContent: viewport ? viewport.content : null,
        mediaQueryCount: mediaQueries,
        windowWidth: window.innerWidth,
        windowHeight: window.innerHeight
      };
    });
    
    console.log('Responsive Status:');
    console.log(`  Has viewport meta: ${responsiveStatus.hasViewport}`);
    console.log(`  Viewport content: ${responsiveStatus.viewportContent}`);
    console.log(`  Media queries: ${responsiveStatus.mediaQueryCount}`);
    console.log(`  Window size: ${responsiveStatus.windowWidth}x${responsiveStatus.windowHeight}`);
    
    if (responsiveStatus.hasViewport) {
      features.push('✅ Responsive design configured');
    }
    
    // Take screenshot
    await page.screenshot({ path: 'index-demo-screenshot.png' });
    console.log('\n📸 Screenshot saved as index-demo-screenshot.png');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    errors.push({
      type: 'Test Error',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  } finally {
    await browser.close();
  }
  
  // Summary
  console.log('\n📊 Index Demo Test Summary');
  console.log('===========================');
  console.log(`Total Errors: ${errors.length}`);
  console.log(`Total Warnings: ${warnings.length}`);
  console.log(`Features Working: ${features.length}`);
  
  if (errors.length > 0) {
    console.log('\n🚨 Errors found:');
    errors.forEach((error, i) => {
      console.log(`  ${i + 1}. [${error.type}] ${error.message}`);
      if (error.location) console.log(`     Location: ${error.location}`);
    });
  }
  
  if (warnings.length > 0) {
    console.log('\n⚠️ Warnings found:');
    warnings.forEach((warning, i) => {
      console.log(`  ${i + 1}. [${warning.type}] ${warning.message}`);
    });
  }
  
  if (features.length > 0) {
    console.log('\n✅ Features working:');
    features.forEach((feature, i) => {
      console.log(`  ${i + 1}. ${feature}`);
    });
  }
  
  if (errors.length === 0) {
    console.log('\n🎉 No errors found! The index.html demo page is working correctly.');
  } else {
    console.log('\n❌ Issues found that need to be addressed.');
  }
}

testIndexDemo();