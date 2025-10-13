/**
 * Unit tests for Lambda function
 * Tests the Lambda function logic without needing AWS deployment
 */

// Mock the improved Lambda function
const path = require('path');

// Test cases
const tests = [
    {
        name: 'OPTIONS preflight request',
        event: {
            httpMethod: 'OPTIONS',
            body: null
        },
        expected: {
            statusCode: 200,
            hasHeaders: true,
            hasCorsHeaders: true
        }
    },
    {
        name: 'GET health check',
        event: {
            httpMethod: 'GET',
            body: null
        },
        expected: {
            statusCode: 200,
            hasHeaders: true,
            bodyContains: 'status'
        }
    },
    {
        name: 'POST with valid message',
        event: {
            httpMethod: 'POST',
            body: JSON.stringify({ message: 'Hello, test!' })
        },
        env: {
            OPENROUTER_API_KEY: 'test-key-12345'
        },
        expected: {
            statusCode: [200, 500], // May fail without real API key
            hasHeaders: true,
            hasCorsHeaders: true
        }
    },
    {
        name: 'POST with missing message',
        event: {
            httpMethod: 'POST',
            body: JSON.stringify({})
        },
        env: {
            OPENROUTER_API_KEY: 'test-key-12345'
        },
        expected: {
            statusCode: 400,
            hasHeaders: true,
            bodyContains: 'Message is required'
        }
    },
    {
        name: 'POST with invalid JSON',
        event: {
            httpMethod: 'POST',
            body: 'invalid json{'
        },
        env: {
            OPENROUTER_API_KEY: 'test-key-12345'
        },
        expected: {
            statusCode: 400,
            hasHeaders: true,
            bodyContains: 'Invalid JSON'
        }
    },
    {
        name: 'POST without API key',
        event: {
            httpMethod: 'POST',
            body: JSON.stringify({ message: 'Hello!' })
        },
        env: {},
        expected: {
            statusCode: 500,
            hasHeaders: true,
            bodyContains: 'API key not configured'
        }
    }
];

// Test runner
async function runTests() {
    console.log('=================================');
    console.log('Lambda Function Unit Tests');
    console.log('=================================\n');

    let passed = 0;
    let failed = 0;

    for (const test of tests) {
        console.log(`Test: ${test.name}`);
        
        try {
            // Set environment variables
            if (test.env) {
                for (const [key, value] of Object.entries(test.env)) {
                    process.env[key] = value;
                }
            }
            
            // Load the Lambda function (fresh require each time)
            delete require.cache[require.resolve('../lambda-function-improved.js')];
            const { handler } = require('../lambda-function-improved.js');
            
            // Execute handler
            const result = await handler(test.event, {});
            
            // Validate status code
            let statusOk = false;
            if (Array.isArray(test.expected.statusCode)) {
                statusOk = test.expected.statusCode.includes(result.statusCode);
            } else {
                statusOk = result.statusCode === test.expected.statusCode;
            }
            
            if (!statusOk) {
                throw new Error(`Expected status ${test.expected.statusCode}, got ${result.statusCode}`);
            }
            
            // Validate headers
            if (test.expected.hasHeaders && !result.headers) {
                throw new Error('Expected headers, but none found');
            }
            
            // Validate CORS headers
            if (test.expected.hasCorsHeaders) {
                if (!result.headers['Access-Control-Allow-Origin']) {
                    throw new Error('Missing Access-Control-Allow-Origin header');
                }
                if (!result.headers['Access-Control-Allow-Methods']) {
                    throw new Error('Missing Access-Control-Allow-Methods header');
                }
            }
            
            // Validate body content
            if (test.expected.bodyContains) {
                if (!result.body || !result.body.includes(test.expected.bodyContains)) {
                    throw new Error(`Expected body to contain "${test.expected.bodyContains}"`);
                }
            }
            
            console.log('  ✓ PASSED\n');
            passed++;
            
        } catch (error) {
            console.log(`  ✗ FAILED: ${error.message}\n`);
            failed++;
        } finally {
            // Clean up environment variables
            if (test.env) {
                for (const key of Object.keys(test.env)) {
                    delete process.env[key];
                }
            }
        }
    }

    console.log('=================================');
    console.log('Test Summary');
    console.log('=================================');
    console.log(`Total: ${tests.length}`);
    console.log(`Passed: ${passed} ✓`);
    console.log(`Failed: ${failed} ✗`);
    console.log(`Success Rate: ${((passed / tests.length) * 100).toFixed(1)}%\n`);

    return failed === 0 ? 0 : 1;
}

// Run if called directly
if (require.main === module) {
    runTests().then(exitCode => {
        process.exit(exitCode);
    }).catch(error => {
        console.error('Test error:', error);
        process.exit(1);
    });
}

module.exports = { runTests };
