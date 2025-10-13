const fs = require('fs');

/**
 * Mock test for baseline API testing - demonstrates the expected output format
 * This creates a sample baseline-results.json showing what the real test produces
 */

console.log('🧪 Creating Mock Baseline API Test Results...');
console.log('================================================');

// Load baseline questions
const baseline = JSON.parse(fs.readFileSync('baseline.json', 'utf8'));

// Create mock results
const results = {
  test_suite: baseline.test_suite,
  version: baseline.version,
  api_endpoint: 'https://f8.syzygyx.com/api/chat (MOCK)',
  timestamp: new Date().toISOString(),
  total_tests: Math.min(baseline.tests.length, 5), // Just test first 5 for demo
  passed: 0,
  failed: 0,
  skipped: 0,
  total_score: 0,
  results: []
};

// Mock some test results
const mockTests = baseline.tests.slice(0, 5);

mockTests.forEach((test, i) => {
  // Simulate different outcomes
  const mockScore = i === 0 ? 85 : i === 1 ? 92 : i === 2 ? 45 : i === 3 ? 78 : 60;
  const passed = mockScore >= 50;
  
  const testResult = {
    id: test.id,
    category: test.category,
    question: test.question,
    priority: test.priority,
    expected_features: test.expected_features || [],
    status: passed ? 'passed' : 'failed',
    score: mockScore,
    response: passed 
      ? `Mock response for "${test.question.substring(0, 30)}..." - This is a simulated successful response from the API that demonstrates the expected behavior.`
      : `Mock response with issues for "${test.question.substring(0, 30)}..."`,
    response_time: Math.floor(Math.random() * 2000) + 500,
    error: passed ? null : 'Low score - response did not meet expectations',
    feedback: passed 
      ? `Detected ${test.expected_features.length}/${test.expected_features.length} expected features`
      : `Only detected ${Math.floor(test.expected_features.length / 2)}/${test.expected_features.length} expected features`
  };

  if (passed) {
    results.passed++;
  } else {
    results.failed++;
  }
  
  results.total_score += mockScore;
  results.results.push(testResult);
  
  console.log(`\n📝 Test ${i + 1}/${mockTests.length}: ${test.category} - ${test.id}`);
  console.log(`  Status: ${passed ? '✅ PASSED' : '❌ FAILED'}`);
  console.log(`  Score: ${mockScore}/100`);
  console.log(`  Response time: ${testResult.response_time}ms`);
});

// Calculate average score
const averageScore = results.total_tests > 0 
  ? Math.round(results.total_score / results.total_tests) 
  : 0;

// Summary
console.log('\n' + '='.repeat(50));
console.log('📊 Mock Baseline Test Summary');
console.log('='.repeat(50));
console.log(`Total Tests: ${results.total_tests}`);
console.log(`Passed: ${results.passed} ✅`);
console.log(`Failed: ${results.failed} ❌`);
console.log(`Success Rate: ${((results.passed / results.total_tests) * 100).toFixed(1)}%`);
console.log(`Average Score: ${averageScore}/100`);
console.log('');

// Save results to file
const outputFile = 'baseline-results-mock.json';
fs.writeFileSync(outputFile, JSON.stringify(results, null, 2));
console.log(`📄 Mock results saved to: ${outputFile}`);
console.log('\n✨ This demonstrates the expected output format of the real baseline API test.');
console.log('   Run the actual test with: node test-baseline-api.js');
