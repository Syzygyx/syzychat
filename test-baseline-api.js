const fs = require('fs');
const https = require('https');

/**
 * Test Baseline API - Automated testing against deployed /api/chat endpoint
 * This script runs baseline.json questions against the API and grades responses
 */

// Configuration
const API_ENDPOINT = process.env.API_ENDPOINT || 'https://f8.syzygyx.com/api/chat';
const TIMEOUT_MS = 30000; // 30 seconds timeout per request

/**
 * Send a POST request to the API endpoint
 */
async function sendChatRequest(message, model = 'openai/gpt-3.5-turbo') {
  return new Promise((resolve, reject) => {
    const url = new URL(API_ENDPOINT);
    const postData = JSON.stringify({ message, model });

    const options = {
      hostname: url.hostname,
      port: url.port || 443,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      },
      timeout: TIMEOUT_MS
    };

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: parsed
          });
        } catch (error) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data,
            parseError: error.message
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.write(postData);
    req.end();
  });
}

/**
 * Grade a response based on expected answer
 * Returns a score from 0 to 100
 */
function gradeResponse(response, expectedAnswer, expectedFeatures) {
  let score = 0;
  const feedback = [];

  // If we have an expected answer, check for keyword matches
  if (expectedAnswer) {
    const keywords = expectedAnswer.toLowerCase().split(/\s+/);
    const responseText = (response || '').toLowerCase();
    
    const matchedKeywords = keywords.filter(keyword => 
      responseText.includes(keyword)
    );
    
    if (keywords.length > 0) {
      const keywordScore = (matchedKeywords.length / keywords.length) * 100;
      score = keywordScore;
      feedback.push(`Matched ${matchedKeywords.length}/${keywords.length} keywords`);
    }
  }

  // Check for expected features in the response
  if (expectedFeatures && Array.isArray(expectedFeatures)) {
    const featureChecks = {
      'basic_response': () => response && response.length > 10,
      'emoji_rendering': () => /[\u{1F300}-\u{1F9FF}]|[:][a-z_]+[:]/u.test(response),
      'markdown_rendering': () => /[*_`#\[\]]/g.test(response),
      'html_rendering': () => /<[^>]+>/g.test(response),
      'mermaid_rendering': () => /```mermaid/i.test(response) || /flowchart|sequenceDiagram|classDiagram/i.test(response),
      'code_blocks': () => /```[\s\S]*?```/g.test(response),
      'ai_responses': () => response && response.length > 20
    };

    const detectedFeatures = expectedFeatures.filter(feature => {
      const checker = featureChecks[feature];
      return checker && checker();
    });

    if (expectedFeatures.length > 0) {
      const featureScore = (detectedFeatures.length / expectedFeatures.length) * 100;
      score = Math.max(score, featureScore);
      feedback.push(`Detected ${detectedFeatures.length}/${expectedFeatures.length} expected features`);
    }
  }

  // If no specific criteria, give a basic score based on response quality
  if (!expectedAnswer && (!expectedFeatures || expectedFeatures.length === 0)) {
    if (response && response.length > 50) {
      score = 80;
      feedback.push('Response received with good length');
    } else if (response && response.length > 10) {
      score = 60;
      feedback.push('Response received but short');
    } else {
      score = 20;
      feedback.push('Response received but very brief');
    }
  }

  return {
    score: Math.round(score),
    feedback: feedback.join('; ')
  };
}

/**
 * Run baseline tests
 */
async function runBaselineTests() {
  console.log('🧪 Testing SyzyChat API with Baseline Questions...');
  console.log('=================================================');
  console.log(`API Endpoint: ${API_ENDPOINT}`);
  console.log('');

  // Load baseline questions
  const baseline = JSON.parse(fs.readFileSync('baseline.json', 'utf8'));
  
  const results = {
    test_suite: baseline.test_suite,
    version: baseline.version,
    api_endpoint: API_ENDPOINT,
    timestamp: new Date().toISOString(),
    total_tests: baseline.tests.length,
    passed: 0,
    failed: 0,
    skipped: 0,
    total_score: 0,
    results: []
  };

  // Test each question
  for (let i = 0; i < baseline.tests.length; i++) {
    const test = baseline.tests[i];
    console.log(`\n📝 Test ${i + 1}/${baseline.tests.length}: ${test.category} - ${test.id}`);
    console.log(`  Question: ${test.question.substring(0, 100)}${test.question.length > 100 ? '...' : ''}`);

    const testResult = {
      id: test.id,
      category: test.category,
      question: test.question,
      priority: test.priority,
      expected_features: test.expected_features || [],
      status: 'pending',
      score: 0,
      response: null,
      response_time: 0,
      error: null,
      feedback: ''
    };

    try {
      const startTime = Date.now();
      
      // Send request to API
      console.log('  ⏳ Sending request to API...');
      const apiResponse = await sendChatRequest(test.question);
      
      const responseTime = Date.now() - startTime;
      testResult.response_time = responseTime;

      console.log(`  ⏱️  Response time: ${responseTime}ms`);
      console.log(`  📊 Status code: ${apiResponse.statusCode}`);

      // Check if request was successful
      if (apiResponse.statusCode === 200 && apiResponse.body) {
        // Extract the actual response text
        const responseText = apiResponse.body.response || apiResponse.body.message || JSON.stringify(apiResponse.body);
        testResult.response = responseText;

        console.log(`  💬 Response: ${responseText.substring(0, 150)}${responseText.length > 150 ? '...' : ''}`);

        // Grade the response
        const grading = gradeResponse(
          responseText,
          test.expected_answer,
          test.expected_features
        );

        testResult.score = grading.score;
        testResult.feedback = grading.feedback;

        // Determine pass/fail (passing score is 50 or above)
        if (grading.score >= 50) {
          testResult.status = 'passed';
          results.passed++;
          console.log(`  ✅ PASSED - Score: ${grading.score}/100`);
        } else {
          testResult.status = 'failed';
          results.failed++;
          console.log(`  ❌ FAILED - Score: ${grading.score}/100`);
        }

        if (grading.feedback) {
          console.log(`  📋 Feedback: ${grading.feedback}`);
        }

        results.total_score += grading.score;

      } else {
        // Request failed
        testResult.status = 'failed';
        testResult.error = `API returned status ${apiResponse.statusCode}`;
        testResult.response = JSON.stringify(apiResponse.body);
        results.failed++;
        console.log(`  ❌ FAILED - ${testResult.error}`);
      }

    } catch (error) {
      // Exception occurred
      testResult.status = 'failed';
      testResult.error = error.message;
      results.failed++;
      console.log(`  ❌ ERROR - ${error.message}`);
    }

    results.results.push(testResult);

    // Small delay between requests to avoid overwhelming the API
    if (i < baseline.tests.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  // Calculate average score
  const averageScore = results.total_tests > 0 
    ? Math.round(results.total_score / results.total_tests) 
    : 0;

  // Generate summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 Baseline Test Summary');
  console.log('='.repeat(50));
  console.log(`Total Tests: ${results.total_tests}`);
  console.log(`Passed: ${results.passed} ✅`);
  console.log(`Failed: ${results.failed} ❌`);
  console.log(`Skipped: ${results.skipped} ⏭️`);
  console.log(`Success Rate: ${((results.passed / results.total_tests) * 100).toFixed(1)}%`);
  console.log(`Average Score: ${averageScore}/100`);
  console.log('');

  // Save results to file
  const outputFile = 'baseline-results.json';
  fs.writeFileSync(outputFile, JSON.stringify(results, null, 2));
  console.log(`📄 Results saved to: ${outputFile}`);

  // Exit with appropriate code
  if (results.failed > 0) {
    console.log('\n⚠️  Some tests failed. Review the results for details.');
    process.exit(1);
  } else {
    console.log('\n🎉 All tests passed!');
    process.exit(0);
  }
}

// Run the tests
runBaselineTests().catch(error => {
  console.error('❌ Fatal error running baseline tests:', error);
  process.exit(1);
});
