/**
 * EasyEDA Integration Tool Test Suite
 * 
 * Comprehensive tests for EasyEDA tool functionality
 */

const { chromium } = require('playwright');
const path = require('path');

// Test configuration
const TEST_CONFIG = {
  headless: false,
  timeout: 30000,
  screenshotPath: 'test-easyeda-'
};

/**
 * Test runner
 */
async function runTests() {
  console.log('🧪 EasyEDA Integration Tool Test Suite');
  console.log('======================================\n');

  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    tests: []
  };

  const browser = await chromium.launch({ headless: TEST_CONFIG.headless });
  const page = await browser.newPage();

  try {
    // Create test HTML page
    await createTestPage();

    // Navigate to test page
    const testPath = path.resolve(__dirname, 'test-easyeda-temp.html');
    await page.goto(`file://${testPath}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    // Run tests
    await testToolInitialization(page, results);
    await testSchematicCreation(page, results);
    await testComponentOperations(page, results);
    await testTextParsing(page, results);
    await testValidation(page, results);
    await testExport(page, results);
    await testSyzyChatIntegration(page, results);
    await testErrorHandling(page, results);

    // Take final screenshot
    await page.screenshot({ path: `${TEST_CONFIG.screenshotPath}final.png`, fullPage: true });

  } catch (error) {
    console.error('❌ Test suite error:', error);
  } finally {
    await browser.close();
    
    // Clean up test file
    const fs = require('fs');
    const testPath = path.resolve(__dirname, 'test-easyeda-temp.html');
    if (fs.existsSync(testPath)) {
      fs.unlinkSync(testPath);
    }
  }

  // Print results
  printResults(results);
  
  return results;
}

/**
 * Create test HTML page
 */
async function createTestPage() {
  const fs = require('fs');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>EasyEDA Tool Test</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            padding: 20px;
            background: #f5f5f5;
        }
        .test-section {
            background: white;
            padding: 20px;
            margin: 20px 0;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .test-result {
            margin: 10px 0;
            padding: 10px;
            border-radius: 4px;
        }
        .pass { background: #d4edda; color: #155724; }
        .fail { background: #f8d7da; color: #721c24; }
    </style>
</head>
<body>
    <h1>EasyEDA Integration Tool Test</h1>
    <div id="test-results"></div>

    <script src="easyeda-tool.js"></script>
    <script src="syzychat-v0.2.0.js"></script>
    
    <script>
        // Make objects available globally for tests
        window.testResults = [];
        window.testTool = null;
        window.testChat = null;
    </script>
</body>
</html>`;

  fs.writeFileSync(path.resolve(__dirname, 'test-easyeda-temp.html'), html);
}

/**
 * Test 1: Tool Initialization
 */
async function testToolInitialization(page, results) {
  console.log('📋 Test 1: Tool Initialization');
  console.log('--------------------------------');

  // Test 1.1: EasyEDATool class exists
  const test1 = await runTest(page, 'EasyEDATool class exists', async () => {
    return await page.evaluate(() => {
      return typeof EasyEDATool !== 'undefined';
    });
  });
  addResult(results, test1);

  // Test 1.2: Tool can be instantiated
  const test2 = await runTest(page, 'Tool can be instantiated', async () => {
    return await page.evaluate(() => {
      try {
        window.testTool = new EasyEDATool({
          openRouterApiKey: 'test-key',
          enableAIAssistance: true
        });
        return window.testTool !== null;
      } catch (error) {
        return false;
      }
    });
  });
  addResult(results, test2);

  // Test 1.3: Tool can initialize
  const test3 = await runTest(page, 'Tool initializes successfully', async () => {
    return await page.evaluate(async () => {
      const result = await window.testTool.initialize();
      return result === true && window.testTool.initialized === true;
    });
  });
  addResult(results, test3);

  console.log('');
}

/**
 * Test 2: Schematic Creation
 */
async function testSchematicCreation(page, results) {
  console.log('📋 Test 2: Schematic Creation');
  console.log('------------------------------');

  // Test 2.1: Create empty schematic
  const test1 = await runTest(page, 'Create empty schematic', async () => {
    return await page.evaluate(() => {
      const schematic = window.testTool.createSchematic('Test Circuit', 'Test description');
      return schematic && 
             schematic.name === 'Test Circuit' && 
             schematic.components.length === 0;
    });
  });
  addResult(results, test1);

  // Test 2.2: Schematic has unique ID
  const test2 = await runTest(page, 'Schematic has unique ID', async () => {
    return await page.evaluate(() => {
      const s1 = window.testTool.createSchematic('Circuit 1');
      const s2 = window.testTool.createSchematic('Circuit 2');
      return s1.id !== s2.id;
    });
  });
  addResult(results, test2);

  // Test 2.3: Schematic has metadata
  const test3 = await runTest(page, 'Schematic has metadata', async () => {
    return await page.evaluate(() => {
      const schematic = window.testTool.createSchematic('Test');
      return schematic.metadata && 
             schematic.metadata.created && 
             schematic.metadata.version;
    });
  });
  addResult(results, test3);

  console.log('');
}

/**
 * Test 3: Component Operations
 */
async function testComponentOperations(page, results) {
  console.log('📋 Test 3: Component Operations');
  console.log('--------------------------------');

  // Test 3.1: Add component
  const test1 = await runTest(page, 'Add component to schematic', async () => {
    return await page.evaluate(() => {
      const schematic = window.testTool.createSchematic('Component Test');
      window.testTool.addComponent(schematic.id, {
        type: 'RESISTOR',
        value: '220Ω'
      });
      const updated = window.testTool.getSchematic(schematic.id);
      return updated.components.length === 1 && 
             updated.components[0].type === 'RESISTOR';
    });
  });
  addResult(results, test1);

  // Test 3.2: Add multiple components
  const test2 = await runTest(page, 'Add multiple components', async () => {
    return await page.evaluate(() => {
      const schematic = window.testTool.createSchematic('Multi Component');
      window.testTool.addComponent(schematic.id, { type: 'RESISTOR', value: '1kΩ' });
      window.testTool.addComponent(schematic.id, { type: 'LED', value: 'Red' });
      window.testTool.addComponent(schematic.id, { type: 'BATTERY', value: '9V' });
      const updated = window.testTool.getSchematic(schematic.id);
      return updated.components.length === 3;
    });
  });
  addResult(results, test2);

  // Test 3.3: Remove component
  const test3 = await runTest(page, 'Remove component', async () => {
    return await page.evaluate(() => {
      const schematic = window.testTool.createSchematic('Remove Test');
      window.testTool.addComponent(schematic.id, { type: 'RESISTOR', value: '1kΩ' });
      const s1 = window.testTool.getSchematic(schematic.id);
      const componentId = s1.components[0].id;
      window.testTool.removeComponent(schematic.id, componentId);
      const s2 = window.testTool.getSchematic(schematic.id);
      return s2.components.length === 0;
    });
  });
  addResult(results, test3);

  // Test 3.4: Component auto-symbol assignment
  const test4 = await runTest(page, 'Component gets auto symbol', async () => {
    return await page.evaluate(() => {
      const schematic = window.testTool.createSchematic('Symbol Test');
      window.testTool.addComponent(schematic.id, { type: 'RESISTOR', value: '1kΩ' });
      const updated = window.testTool.getSchematic(schematic.id);
      return updated.components[0].symbol.startsWith('R');
    });
  });
  addResult(results, test4);

  console.log('');
}

/**
 * Test 4: Text Parsing
 */
async function testTextParsing(page, results) {
  console.log('📋 Test 4: Text Parsing');
  console.log('------------------------');

  // Test 4.1: Parse simple circuit
  const test1 = await runTest(page, 'Parse simple circuit description', async () => {
    return await page.evaluate(() => {
      const description = 'RESISTOR R1 220Ω\nLED D1 Red\nBATTERY V1 9V';
      const components = window.testTool.parseSchematicDescription(description);
      return components.length === 3 && 
             components[0].type === 'RESISTOR' &&
             components[1].type === 'LED' &&
             components[2].type === 'BATTERY';
    });
  });
  addResult(results, test1);

  // Test 4.2: Create from description
  const test2 = await runTest(page, 'Create schematic from description', async () => {
    return await page.evaluate(() => {
      const description = 'RESISTOR R1 220Ω\nLED D1 Red\nGROUND GND';
      const schematic = window.testTool.createSchematicFromDescription('LED Circuit', description);
      return schematic.components.length === 3;
    });
  });
  addResult(results, test2);

  // Test 4.3: Ignore comments and empty lines
  const test3 = await runTest(page, 'Ignore comments in description', async () => {
    return await page.evaluate(() => {
      const description = '# Comment\nRESISTOR R1 220Ω\n\n# Another comment\nLED D1 Red';
      const components = window.testTool.parseSchematicDescription(description);
      return components.length === 2;
    });
  });
  addResult(results, test3);

  console.log('');
}

/**
 * Test 5: Validation
 */
async function testValidation(page, results) {
  console.log('📋 Test 5: Validation');
  console.log('----------------------');

  // Test 5.1: Empty schematic validation
  const test1 = await runTest(page, 'Empty schematic is invalid', async () => {
    return await page.evaluate(() => {
      const schematic = window.testTool.createSchematic('Empty');
      const validation = window.testTool.validateSchematic(schematic.id);
      return validation.valid === false && validation.issues.length > 0;
    });
  });
  addResult(results, test1);

  // Test 5.2: Warn about missing ground
  const test2 = await runTest(page, 'Warn about missing ground', async () => {
    return await page.evaluate(() => {
      const schematic = window.testTool.createSchematic('No Ground');
      window.testTool.addComponent(schematic.id, { type: 'RESISTOR', value: '1kΩ' });
      const validation = window.testTool.validateSchematic(schematic.id);
      return validation.warnings.some(w => w.includes('ground'));
    });
  });
  addResult(results, test2);

  // Test 5.3: Warn about missing power
  const test3 = await runTest(page, 'Warn about missing power source', async () => {
    return await page.evaluate(() => {
      const schematic = window.testTool.createSchematic('No Power');
      window.testTool.addComponent(schematic.id, { type: 'RESISTOR', value: '1kΩ' });
      const validation = window.testTool.validateSchematic(schematic.id);
      return validation.warnings.some(w => w.includes('power'));
    });
  });
  addResult(results, test3);

  // Test 5.4: Valid schematic
  const test4 = await runTest(page, 'Complete schematic is valid', async () => {
    return await page.evaluate(() => {
      const description = 'BATTERY V1 9V\nRESISTOR R1 220Ω\nLED D1 Red\nGROUND GND';
      const schematic = window.testTool.createSchematicFromDescription('Valid', description);
      const validation = window.testTool.validateSchematic(schematic.id);
      return validation.valid === true && validation.issues.length === 0;
    });
  });
  addResult(results, test4);

  console.log('');
}

/**
 * Test 6: Export
 */
async function testExport(page, results) {
  console.log('📋 Test 6: Export');
  console.log('------------------');

  // Test 6.1: Export to EasyEDA format
  const test1 = await runTest(page, 'Export to EasyEDA JSON', async () => {
    return await page.evaluate(() => {
      const description = 'RESISTOR R1 220Ω\nLED D1 Red';
      const schematic = window.testTool.createSchematicFromDescription('Export Test', description);
      const exported = window.testTool.exportToEasyEDA(schematic.id);
      return exported && 
             exported.docType && 
             exported.components && 
             exported.components.length === 2;
    });
  });
  addResult(results, test1);

  // Test 6.2: Export to text
  const test2 = await runTest(page, 'Export to text format', async () => {
    return await page.evaluate(() => {
      const description = 'RESISTOR R1 220Ω\nLED D1 Red';
      const schematic = window.testTool.createSchematicFromDescription('Text Export', description);
      const text = window.testTool.exportToText(schematic.id);
      return text.includes('RESISTOR') && text.includes('LED');
    });
  });
  addResult(results, test2);

  // Test 6.3: List schematics
  const test3 = await runTest(page, 'List all schematics', async () => {
    return await page.evaluate(() => {
      const list = window.testTool.listSchematics();
      return Array.isArray(list) && list.length > 0;
    });
  });
  addResult(results, test3);

  console.log('');
}

/**
 * Test 7: SyzyChat Integration
 */
async function testSyzyChatIntegration(page, results) {
  console.log('📋 Test 7: SyzyChat Integration');
  console.log('--------------------------------');

  // Test 7.1: SyzyChat class exists
  const test1 = await runTest(page, 'SyzyChat class exists', async () => {
    return await page.evaluate(() => {
      return typeof SyzyChat !== 'undefined';
    });
  });
  addResult(results, test1);

  // Test 7.2: SyzyChat can be instantiated with EasyEDA
  const test2 = await runTest(page, 'SyzyChat instantiates with EasyEDA', async () => {
    return await page.evaluate(() => {
      try {
        window.testChat = new SyzyChat({
          enableEasyEDA: true,
          openRouterApiKey: 'test-key'
        });
        return window.testChat !== null && window.testChat.options.enableEasyEDA === true;
      } catch (error) {
        console.error(error);
        return false;
      }
    });
  });
  addResult(results, test2);

  // Test 7.3: SyzyChat initializes EasyEDA tool
  const test3 = await runTest(page, 'SyzyChat initializes EasyEDA tool', async () => {
    return await page.evaluate(async () => {
      try {
        await window.testChat.init();
        return window.testChat.easyedaTool !== null;
      } catch (error) {
        console.error(error);
        return false;
      }
    });
  });
  addResult(results, test3);

  // Test 7.4: Create schematic via SyzyChat
  const test4 = await runTest(page, 'Create schematic via SyzyChat', async () => {
    return await page.evaluate(() => {
      try {
        const schematic = window.testChat.createEasyEDASchematic('Integration Test');
        return schematic && schematic.name === 'Integration Test';
      } catch (error) {
        console.error(error);
        return false;
      }
    });
  });
  addResult(results, test4);

  // Test 7.5: Create from text via SyzyChat
  const test5 = await runTest(page, 'Create from text via SyzyChat', async () => {
    return await page.evaluate(() => {
      try {
        const description = 'RESISTOR R1 1kΩ\nLED D1 Green';
        const schematic = window.testChat.createEasyEDASchematicFromText('Chat Test', description);
        return schematic && schematic.components.length === 2;
      } catch (error) {
        console.error(error);
        return false;
      }
    });
  });
  addResult(results, test5);

  console.log('');
}

/**
 * Test 8: Error Handling
 */
async function testErrorHandling(page, results) {
  console.log('📋 Test 8: Error Handling');
  console.log('--------------------------');

  // Test 8.1: Handle invalid schematic ID
  const test1 = await runTest(page, 'Handle invalid schematic ID', async () => {
    return await page.evaluate(() => {
      try {
        window.testTool.getSchematic('invalid-id');
        return window.testTool.getSchematic('invalid-id') === null;
      } catch (error) {
        return false;
      }
    });
  });
  addResult(results, test1);

  // Test 8.2: Throw error for operations on missing schematic
  const test2 = await runTest(page, 'Throw error for missing schematic', async () => {
    return await page.evaluate(() => {
      try {
        window.testTool.addComponent('nonexistent', { type: 'RESISTOR' });
        return false;
      } catch (error) {
        return error.message.includes('not found');
      }
    });
  });
  addResult(results, test2);

  // Test 8.3: SyzyChat methods throw when not initialized
  const test3 = await runTest(page, 'SyzyChat throws when EasyEDA not initialized', async () => {
    return await page.evaluate(() => {
      try {
        const chat = new SyzyChat({ enableEasyEDA: false });
        chat.createEasyEDASchematic('Test');
        return false;
      } catch (error) {
        return error.message.includes('not initialized');
      }
    });
  });
  addResult(results, test3);

  console.log('');
}

/**
 * Run a single test
 */
async function runTest(page, name, testFn) {
  try {
    const passed = await testFn();
    const result = passed ? '✅' : '❌';
    console.log(`  ${result} ${name}`);
    return { name, passed, error: null };
  } catch (error) {
    console.log(`  ❌ ${name}`);
    console.log(`     Error: ${error.message}`);
    return { name, passed: false, error: error.message };
  }
}

/**
 * Add result to results object
 */
function addResult(results, test) {
  results.total++;
  if (test.passed) {
    results.passed++;
  } else {
    results.failed++;
  }
  results.tests.push(test);
}

/**
 * Print final results
 */
function printResults(results) {
  console.log('\n====================================');
  console.log('📊 Test Results Summary');
  console.log('====================================');
  console.log(`Total Tests: ${results.total}`);
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`Success Rate: ${((results.passed / results.total) * 100).toFixed(1)}%`);
  
  if (results.failed > 0) {
    console.log('\n❌ Failed Tests:');
    results.tests.filter(t => !t.passed).forEach(t => {
      console.log(`  - ${t.name}`);
      if (t.error) {
        console.log(`    Error: ${t.error}`);
      }
    });
  }
  
  console.log('\n====================================');
  
  if (results.failed === 0) {
    console.log('🎉 All tests passed!');
  } else {
    console.log('⚠️  Some tests failed. Please review.');
  }
}

// Run tests
if (require.main === module) {
  runTests()
    .then(results => {
      process.exit(results.failed === 0 ? 0 : 1);
    })
    .catch(error => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

module.exports = { runTests };
