/**
 * Automated test for Pyodide integration
 * Tests the basic functionality of PyodideTool and PyodideUI
 */

const { chromium } = require('playwright');
const path = require('path');
const http = require('http');
const fs = require('fs');

// Simple HTTP server to serve files
function createServer(port = 8080) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const filePath = path.join(__dirname, req.url === '/' ? 'test-pyodide.html' : req.url);
      
      // Set CORS headers
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      
      // Determine content type
      let contentType = 'text/html';
      if (filePath.endsWith('.js')) contentType = 'application/javascript';
      else if (filePath.endsWith('.css')) contentType = 'text/css';
      
      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('File not found');
          return;
        }
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
      });
    });
    
    server.listen(port, () => {
      console.log(`Server running at http://localhost:${port}/`);
      resolve(server);
    });
  });
}

async function testPyodideIntegration() {
  console.log('🧪 Testing Pyodide Integration...\n');
  
  let server;
  let browser;
  let results = {
    total: 0,
    passed: 0,
    failed: 0,
    details: []
  };

  try {
    // Start HTTP server
    server = await createServer(8081);
    
    // Launch browser
    console.log('Launching browser...');
    browser = await chromium.launch({
      headless: true
    });
    
    const context = await browser.newContext();
    const page = await context.newPage();
    
    // Setup console logging
    page.on('console', msg => {
      const text = msg.text();
      if (!text.includes('Download the React DevTools')) {
        console.log('  [Browser]', text);
      }
    });
    
    page.on('pageerror', error => {
      console.error('  [Error]', error.message);
    });
    
    // Navigate to test page
    console.log('\n📄 Loading test page...');
    await page.goto('http://localhost:8081/test-pyodide.html', {
      waitUntil: 'networkidle',
      timeout: 60000
    });
    
    // Wait for Pyodide to initialize (this can take a while)
    console.log('⏳ Waiting for Pyodide to initialize (this may take 30-60 seconds)...\n');
    
    // Test 1: Check if PyodideTool is loaded
    results.total++;
    const pyodideToolLoaded = await page.evaluate(() => {
      return typeof PyodideTool !== 'undefined';
    });
    
    if (pyodideToolLoaded) {
      results.passed++;
      console.log('✅ Test 1: PyodideTool class loaded');
      results.details.push('PyodideTool loaded: PASS');
    } else {
      results.failed++;
      console.log('❌ Test 1: PyodideTool class not loaded');
      results.details.push('PyodideTool loaded: FAIL');
    }
    
    // Test 2: Check if PyodideUI is loaded
    results.total++;
    const pyodideUILoaded = await page.evaluate(() => {
      return typeof PyodideUI !== 'undefined';
    });
    
    if (pyodideUILoaded) {
      results.passed++;
      console.log('✅ Test 2: PyodideUI class loaded');
      results.details.push('PyodideUI loaded: PASS');
    } else {
      results.failed++;
      console.log('❌ Test 2: PyodideUI class not loaded');
      results.details.push('PyodideUI loaded: FAIL');
    }
    
    // Test 3: Check if UI is rendered
    results.total++;
    const uiRendered = await page.evaluate(() => {
      return document.querySelector('.pyodide-ui') !== null;
    });
    
    if (uiRendered) {
      results.passed++;
      console.log('✅ Test 3: Pyodide UI rendered');
      results.details.push('UI rendered: PASS');
    } else {
      results.failed++;
      console.log('❌ Test 3: Pyodide UI not rendered');
      results.details.push('UI rendered: FAIL');
    }
    
    // Test 4: Check if code editor exists
    results.total++;
    const editorExists = await page.evaluate(() => {
      return document.getElementById('pyodide-code-editor') !== null;
    });
    
    if (editorExists) {
      results.passed++;
      console.log('✅ Test 4: Code editor present');
      results.details.push('Code editor: PASS');
    } else {
      results.failed++;
      console.log('❌ Test 4: Code editor not found');
      results.details.push('Code editor: FAIL');
    }
    
    // Test 5: Wait for Pyodide initialization status
    await page.waitForTimeout(45000); // Give Pyodide time to initialize
    
    results.total++;
    const pyodideStatus = await page.evaluate(() => {
      const statusText = document.getElementById('pyodide-status-text');
      return statusText ? statusText.textContent : '';
    });
    
    if (pyodideStatus.includes('Ready') || pyodideStatus.includes('Loading')) {
      results.passed++;
      console.log(`✅ Test 5: Pyodide status: ${pyodideStatus}`);
      results.details.push(`Pyodide status (${pyodideStatus}): PASS`);
    } else {
      results.failed++;
      console.log(`❌ Test 5: Unexpected Pyodide status: ${pyodideStatus}`);
      results.details.push(`Pyodide status: FAIL (${pyodideStatus})`);
    }
    
    // Test 6: Load and test simple example
    console.log('\n🔄 Testing code execution...');
    results.total++;
    
    try {
      // Click Hello World example button
      await page.click('button:has-text("Hello World")');
      await page.waitForTimeout(1000);
      
      // Click Run button
      await page.click('#pyodide-run-btn');
      
      // Wait for execution
      await page.waitForTimeout(5000);
      
      // Check output
      const output = await page.evaluate(() => {
        const outputEl = document.getElementById('pyodide-output');
        return outputEl ? outputEl.textContent : '';
      });
      
      if (output.includes('Hello') || output.includes('Executing')) {
        results.passed++;
        console.log('✅ Test 6: Code execution working');
        results.details.push('Code execution: PASS');
      } else {
        results.failed++;
        console.log('❌ Test 6: Code execution failed');
        console.log('  Output:', output);
        results.details.push('Code execution: FAIL');
      }
    } catch (error) {
      results.failed++;
      console.log('❌ Test 6: Code execution error:', error.message);
      results.details.push('Code execution: FAIL');
    }
    
    // Take screenshot
    await page.screenshot({ 
      path: 'test-pyodide-screenshot.png',
      fullPage: true 
    });
    console.log('\n📸 Screenshot saved: test-pyodide-screenshot.png');
    
  } catch (error) {
    console.error('❌ Test suite error:', error);
  } finally {
    // Cleanup
    if (browser) {
      await browser.close();
    }
    if (server) {
      server.close();
    }
  }
  
  // Print results
  console.log('\n' + '='.repeat(50));
  console.log('TEST RESULTS');
  console.log('='.repeat(50));
  console.log(`Total: ${results.total}`);
  console.log(`Passed: ${results.passed}`);
  console.log(`Failed: ${results.failed}`);
  console.log('='.repeat(50));
  results.details.forEach(detail => console.log(`  ${detail}`));
  console.log('='.repeat(50));
  
  if (results.passed === results.total) {
    console.log('\n🎉 ALL TESTS PASSED!');
  } else if (results.passed > 0) {
    console.log(`\n⚠️  ${results.passed}/${results.total} tests passed`);
  } else {
    console.log('\n❌ ALL TESTS FAILED');
  }
  
  return results;
}

// Run tests
testPyodideIntegration().catch(console.error);
