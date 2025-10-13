/**
 * EasyEDA Integration Tool Simple Test Suite (Node.js)
 * 
 * Tests that can run without a browser
 */

// Load modules
const EasyEDATool = require('./easyeda-tool.js');

// Test results
const results = {
  total: 0,
  passed: 0,
  failed: 0,
  tests: []
};

/**
 * Test runner
 */
async function runTests() {
  console.log('🧪 EasyEDA Integration Tool Simple Test Suite');
  console.log('==============================================\n');

  // Run tests
  await testToolInitialization();
  await testSchematicCreation();
  await testComponentOperations();
  await testTextParsing();
  await testValidation();
  await testExport();
  await testErrorHandling();

  // Print results
  printResults();
  
  return results;
}

/**
 * Test 1: Tool Initialization
 */
async function testToolInitialization() {
  console.log('📋 Test 1: Tool Initialization');
  console.log('--------------------------------');

  // Test 1.1: EasyEDATool class exists
  runTest('EasyEDATool class exists', () => {
    return typeof EasyEDATool !== 'undefined';
  });

  // Test 1.2: Tool can be instantiated
  runTest('Tool can be instantiated', () => {
    const tool = new EasyEDATool({
      openRouterApiKey: 'test-key',
      enableAIAssistance: true
    });
    return tool !== null;
  });

  // Test 1.3: Tool can initialize
  runTest('Tool initializes successfully', async () => {
    const tool = new EasyEDATool({ openRouterApiKey: 'test-key' });
    const result = await tool.initialize();
    return result === true && tool.initialized === true;
  });

  console.log('');
}

/**
 * Test 2: Schematic Creation
 */
async function testSchematicCreation() {
  console.log('📋 Test 2: Schematic Creation');
  console.log('------------------------------');

  const tool = new EasyEDATool();
  await tool.initialize();

  // Test 2.1: Create empty schematic
  runTest('Create empty schematic', () => {
    const schematic = tool.createSchematic('Test Circuit', 'Test description');
    return schematic && 
           schematic.name === 'Test Circuit' && 
           schematic.components.length === 0;
  });

  // Test 2.2: Schematic has unique ID
  runTest('Schematic has unique ID', () => {
    const s1 = tool.createSchematic('Circuit 1');
    const s2 = tool.createSchematic('Circuit 2');
    return s1.id !== s2.id;
  });

  // Test 2.3: Schematic has metadata
  runTest('Schematic has metadata', () => {
    const schematic = tool.createSchematic('Test');
    return schematic.metadata && 
           schematic.metadata.created && 
           schematic.metadata.version;
  });

  console.log('');
}

/**
 * Test 3: Component Operations
 */
async function testComponentOperations() {
  console.log('📋 Test 3: Component Operations');
  console.log('--------------------------------');

  const tool = new EasyEDATool();
  await tool.initialize();

  // Test 3.1: Add component
  runTest('Add component to schematic', () => {
    const schematic = tool.createSchematic('Component Test');
    tool.addComponent(schematic.id, {
      type: 'RESISTOR',
      value: '220Ω'
    });
    const updated = tool.getSchematic(schematic.id);
    return updated.components.length === 1 && 
           updated.components[0].type === 'RESISTOR';
  });

  // Test 3.2: Add multiple components
  runTest('Add multiple components', () => {
    const schematic = tool.createSchematic('Multi Component');
    tool.addComponent(schematic.id, { type: 'RESISTOR', value: '1kΩ' });
    tool.addComponent(schematic.id, { type: 'LED', value: 'Red' });
    tool.addComponent(schematic.id, { type: 'BATTERY', value: '9V' });
    const updated = tool.getSchematic(schematic.id);
    return updated.components.length === 3;
  });

  // Test 3.3: Remove component
  runTest('Remove component', () => {
    const schematic = tool.createSchematic('Remove Test');
    tool.addComponent(schematic.id, { type: 'RESISTOR', value: '1kΩ' });
    const s1 = tool.getSchematic(schematic.id);
    const componentId = s1.components[0].id;
    tool.removeComponent(schematic.id, componentId);
    const s2 = tool.getSchematic(schematic.id);
    return s2.components.length === 0;
  });

  // Test 3.4: Component auto-symbol assignment
  runTest('Component gets auto symbol', () => {
    const schematic = tool.createSchematic('Symbol Test');
    tool.addComponent(schematic.id, { type: 'RESISTOR', value: '1kΩ' });
    const updated = tool.getSchematic(schematic.id);
    return updated.components[0].symbol.startsWith('R');
  });

  // Test 3.5: Connect components
  runTest('Connect components', () => {
    const schematic = tool.createSchematic('Connection Test');
    tool.addComponent(schematic.id, { type: 'RESISTOR', value: '1kΩ' });
    tool.addComponent(schematic.id, { type: 'LED', value: 'Red' });
    const s = tool.getSchematic(schematic.id);
    tool.connectComponents(schematic.id, s.components[0].id, s.components[1].id);
    const updated = tool.getSchematic(schematic.id);
    return updated.connections.length === 1;
  });

  console.log('');
}

/**
 * Test 4: Text Parsing
 */
async function testTextParsing() {
  console.log('📋 Test 4: Text Parsing');
  console.log('------------------------');

  const tool = new EasyEDATool();
  await tool.initialize();

  // Test 4.1: Parse simple circuit
  runTest('Parse simple circuit description', () => {
    const description = 'RESISTOR R1 220Ω\nLED D1 Red\nBATTERY V1 9V';
    const components = tool.parseSchematicDescription(description);
    return components.length === 3 && 
           components[0].type === 'RESISTOR' &&
           components[1].type === 'LED' &&
           components[2].type === 'BATTERY';
  });

  // Test 4.2: Create from description
  runTest('Create schematic from description', () => {
    const description = 'RESISTOR R1 220Ω\nLED D1 Red\nGROUND GND';
    const schematic = tool.createSchematicFromDescription('LED Circuit', description);
    return schematic.components.length === 3;
  });

  // Test 4.3: Ignore comments and empty lines
  runTest('Ignore comments in description', () => {
    const description = '# Comment\nRESISTOR R1 220Ω\n\n# Another comment\nLED D1 Red';
    const components = tool.parseSchematicDescription(description);
    return components.length === 2;
  });

  // Test 4.4: Parse component with value
  runTest('Parse component with value', () => {
    const description = 'RESISTOR R1 220Ω';
    const components = tool.parseSchematicDescription(description);
    return components[0].value === '220Ω';
  });

  console.log('');
}

/**
 * Test 5: Validation
 */
async function testValidation() {
  console.log('📋 Test 5: Validation');
  console.log('----------------------');

  const tool = new EasyEDATool();
  await tool.initialize();

  // Test 5.1: Empty schematic validation
  runTest('Empty schematic is invalid', () => {
    const schematic = tool.createSchematic('Empty');
    const validation = tool.validateSchematic(schematic.id);
    return validation.valid === false && validation.issues.length > 0;
  });

  // Test 5.2: Warn about missing ground
  runTest('Warn about missing ground', () => {
    const schematic = tool.createSchematic('No Ground');
    tool.addComponent(schematic.id, { type: 'RESISTOR', value: '1kΩ' });
    const validation = tool.validateSchematic(schematic.id);
    return validation.warnings.some(w => w.includes('ground'));
  });

  // Test 5.3: Warn about missing power
  runTest('Warn about missing power source', () => {
    const schematic = tool.createSchematic('No Power');
    tool.addComponent(schematic.id, { type: 'RESISTOR', value: '1kΩ' });
    const validation = tool.validateSchematic(schematic.id);
    return validation.warnings.some(w => w.includes('power'));
  });

  // Test 5.4: Valid schematic
  runTest('Complete schematic is valid', () => {
    const description = 'BATTERY V1 9V\nRESISTOR R1 220Ω\nLED D1 Red\nGROUND GND';
    const schematic = tool.createSchematicFromDescription('Valid', description);
    const validation = tool.validateSchematic(schematic.id);
    return validation.valid === true && validation.issues.length === 0;
  });

  console.log('');
}

/**
 * Test 6: Export
 */
async function testExport() {
  console.log('📋 Test 6: Export');
  console.log('------------------');

  const tool = new EasyEDATool();
  await tool.initialize();

  // Test 6.1: Export to EasyEDA format
  runTest('Export to EasyEDA JSON', () => {
    const description = 'RESISTOR R1 220Ω\nLED D1 Red';
    const schematic = tool.createSchematicFromDescription('Export Test', description);
    const exported = tool.exportToEasyEDA(schematic.id);
    return exported && 
           exported.docType && 
           exported.components && 
           exported.components.length === 2;
  });

  // Test 6.2: Export to text
  runTest('Export to text format', () => {
    const description = 'RESISTOR R1 220Ω\nLED D1 Red';
    const schematic = tool.createSchematicFromDescription('Text Export', description);
    const text = tool.exportToText(schematic.id);
    return text.includes('RESISTOR') && text.includes('LED');
  });

  // Test 6.3: List schematics
  runTest('List all schematics', () => {
    const list = tool.listSchematics();
    return Array.isArray(list) && list.length > 0;
  });

  // Test 6.4: Get component library
  runTest('Get component library', () => {
    const library = tool.getComponentLibrary();
    return library && 
           library.resistor && 
           library.led && 
           library.battery;
  });

  console.log('');
}

/**
 * Test 7: Error Handling
 */
async function testErrorHandling() {
  console.log('📋 Test 7: Error Handling');
  console.log('--------------------------');

  const tool = new EasyEDATool();
  await tool.initialize();

  // Test 7.1: Handle invalid schematic ID
  runTest('Handle invalid schematic ID', () => {
    const result = tool.getSchematic('invalid-id');
    return result === null;
  });

  // Test 7.2: Throw error for operations on missing schematic
  runTest('Throw error for missing schematic', () => {
    try {
      tool.addComponent('nonexistent', { type: 'RESISTOR' });
      return false;
    } catch (error) {
      return error.message.includes('not found');
    }
  });

  // Test 7.3: Delete schematic
  runTest('Delete schematic', () => {
    const schematic = tool.createSchematic('To Delete');
    const deleted = tool.deleteSchematic(schematic.id);
    const retrieved = tool.getSchematic(schematic.id);
    return deleted === true && retrieved === null;
  });

  // Test 7.4: Update schematic
  runTest('Update schematic metadata', () => {
    const schematic = tool.createSchematic('Update Test');
    tool.updateSchematic(schematic.id, { description: 'Updated description' });
    const updated = tool.getSchematic(schematic.id);
    return updated.description === 'Updated description';
  });

  console.log('');
}

/**
 * Run a single test
 */
function runTest(name, testFn) {
  try {
    const passed = testFn();
    const result = passed ? '✅' : '❌';
    console.log(`  ${result} ${name}`);
    addResult({ name, passed, error: null });
    return passed;
  } catch (error) {
    console.log(`  ❌ ${name}`);
    console.log(`     Error: ${error.message}`);
    addResult({ name, passed: false, error: error.message });
    return false;
  }
}

/**
 * Add result to results object
 */
function addResult(test) {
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
function printResults() {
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
