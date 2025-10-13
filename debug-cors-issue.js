const { chromium } = require('playwright');

async function debugCorsIssue() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log('🔍 Debugging CORS Issue...');
  console.log('==========================');
  
  try {
    console.log('\n🌐 Loading SyzyChat...');
    await page.goto('https://syzygyx.github.io/syzychat/chat.html', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    await page.waitForTimeout(3000);
    
    // Monitor network requests
    const networkRequests = [];
    page.on('request', request => {
      if (request.url().includes('lambda-url.us-east-1.on.aws')) {
        networkRequests.push({
          type: 'request',
          url: request.url(),
          method: request.method(),
          headers: request.headers()
        });
      }
    });
    
    page.on('response', response => {
      if (response.url().includes('lambda-url.us-east-1.on.aws')) {
        networkRequests.push({
          type: 'response',
          url: response.url(),
          status: response.status(),
          headers: response.headers()
        });
      }
    });
    
    page.on('requestfailed', request => {
      if (request.url().includes('lambda-url.us-east-1.on.aws')) {
        networkRequests.push({
          type: 'failed',
          url: request.url(),
          error: request.failure()?.errorText
        });
      }
    });
    
    // Test with a simple fetch to see the exact error
    console.log('\n🧪 Testing direct fetch...');
    const fetchTest = await page.evaluate(async () => {
      try {
        const response = await fetch('https://2lurvblan5n56lvcltmojtzp4a0qvphu.lambda-url.us-east-1.on.aws', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messages: [{ role: 'user', content: 'Hello test' }]
          })
        });
        
        return {
          success: true,
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries()),
          body: await response.text()
        };
      } catch (error) {
        return {
          success: false,
          error: error.message,
          name: error.name,
          stack: error.stack
        };
      }
    });
    
    console.log('Direct Fetch Test:');
    console.log(JSON.stringify(fetchTest, null, 2));
    
    // Test with OPTIONS request (CORS preflight)
    console.log('\n🔄 Testing CORS preflight...');
    const corsTest = await page.evaluate(async () => {
      try {
        const response = await fetch('https://2lurvblan5n56lvcltmojtzp4a0qvphu.lambda-url.us-east-1.on.aws', {
          method: 'OPTIONS',
          headers: {
            'Access-Control-Request-Method': 'POST',
            'Access-Control-Request-Headers': 'Content-Type',
            'Origin': 'https://syzygyx.github.io'
          }
        });
        
        return {
          success: true,
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries())
        };
      } catch (error) {
        return {
          success: false,
          error: error.message,
          name: error.name
        };
      }
    });
    
    console.log('CORS Preflight Test:');
    console.log(JSON.stringify(corsTest, null, 2));
    
    // Test with a different approach - using XMLHttpRequest
    console.log('\n📡 Testing with XMLHttpRequest...');
    const xhrTest = await page.evaluate(() => {
      return new Promise((resolve) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', 'https://2lurvblan5n56lvcltmojtzp4a0qvphu.lambda-url.us-east-1.on.aws');
        xhr.setRequestHeader('Content-Type', 'application/json');
        
        xhr.onload = () => {
          resolve({
            success: true,
            status: xhr.status,
            statusText: xhr.statusText,
            responseText: xhr.responseText,
            headers: xhr.getAllResponseHeaders()
          });
        };
        
        xhr.onerror = () => {
          resolve({
            success: false,
            error: 'XHR error',
            status: xhr.status,
            statusText: xhr.statusText
          });
        };
        
        xhr.ontimeout = () => {
          resolve({
            success: false,
            error: 'XHR timeout'
          });
        };
        
        xhr.timeout = 10000;
        
        try {
          xhr.send(JSON.stringify({
            messages: [{ role: 'user', content: 'Hello test' }]
          }));
        } catch (error) {
          resolve({
            success: false,
            error: error.message
          });
        }
      });
    });
    
    console.log('XMLHttpRequest Test:');
    console.log(JSON.stringify(xhrTest, null, 2));
    
    // Check network requests
    console.log('\n🌐 Network Requests:');
    networkRequests.forEach((req, index) => {
      console.log(`${index + 1}. ${req.type.toUpperCase()}:`);
      console.log(`   URL: ${req.url}`);
      if (req.method) console.log(`   Method: ${req.method}`);
      if (req.status) console.log(`   Status: ${req.status}`);
      if (req.error) console.log(`   Error: ${req.error}`);
      if (req.headers) {
        console.log(`   Headers:`);
        Object.entries(req.headers).forEach(([key, value]) => {
          console.log(`     ${key}: ${value}`);
        });
      }
    });
    
    // Take screenshot
    await page.screenshot({ path: 'cors-debug.png' });
    console.log('\n📸 Screenshot saved as cors-debug.png');
    
  } catch (error) {
    console.error('❌ Debug failed:', error);
  } finally {
    await browser.close();
  }
  
  console.log('\n✅ CORS debugging completed!');
}

debugCorsIssue();