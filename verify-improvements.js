/**
 * Verification script for AI backend improvements
 * This script verifies that all the improvements have been applied correctly
 */

const fs = require('fs');
const path = require('path');

console.log('=================================');
console.log('AI Backend Improvements Verification');
console.log('=================================\n');

const checks = {
    passed: 0,
    failed: 0,
    warnings: 0
};

/**
 * Check if a file exists
 */
function checkFile(filePath, description) {
    const fullPath = path.join(__dirname, filePath);
    if (fs.existsSync(fullPath)) {
        console.log(`✓ ${description}`);
        checks.passed++;
        return true;
    } else {
        console.log(`✗ ${description}`);
        checks.failed++;
        return false;
    }
}

/**
 * Check if file contains specific text
 */
function checkFileContains(filePath, searchText, description) {
    const fullPath = path.join(__dirname, filePath);
    try {
        const content = fs.readFileSync(fullPath, 'utf8');
        if (content.includes(searchText)) {
            console.log(`✓ ${description}`);
            checks.passed++;
            return true;
        } else {
            console.log(`✗ ${description}`);
            checks.failed++;
            return false;
        }
    } catch (error) {
        console.log(`✗ ${description} (file not found)`);
        checks.failed++;
        return false;
    }
}

console.log('Checking Files:');
console.log('---------------\n');

// Check main files exist
checkFile('syzychat.js', 'Main library file exists');
checkFile('lambda-function-improved.js', 'Improved Lambda function exists');
checkFile('AI_BACKEND_IMPROVEMENTS.md', 'Documentation exists');

console.log('\nChecking Frontend Improvements:');
console.log('-------------------------------\n');

// Check frontend improvements
checkFileContains(
    'syzychat.js',
    'AbortController',
    'Timeout handling implemented (AbortController)'
);

checkFileContains(
    'syzychat.js',
    'retryCount',
    'Retry logic implemented'
);

checkFileContains(
    'syzychat.js',
    'message: \'test\'',
    'Fixed payload format in checkAIStatus()'
);

checkFileContains(
    'syzychat.js',
    'AI request timed out',
    'User-friendly timeout error message'
);

checkFileContains(
    'syzychat.js',
    'Unable to connect to AI service',
    'User-friendly connection error message'
);

console.log('\nChecking Backend Improvements:');
console.log('------------------------------\n');

// Check backend improvements
checkFileContains(
    'lambda-function-improved.js',
    'Access-Control-Allow-Origin',
    'CORS headers implemented'
);

checkFileContains(
    'lambda-function-improved.js',
    'OPTIONS',
    'OPTIONS preflight handling'
);

checkFileContains(
    'lambda-function-improved.js',
    'message.length > 10000',
    'Message length validation'
);

checkFileContains(
    'lambda-function-improved.js',
    'timeout: 25000',
    'Timeout protection for API calls'
);

console.log('\nChecking Test Files:');
console.log('-------------------\n');

// Check test files
checkFile('tests/test-lambda-function.js', 'Lambda unit tests exist');
checkFile('tests/test-ai-backend.js', 'Integration tests exist');
checkFile('tests/mock-backend.js', 'Mock backend server exists');
checkFile('tests/TEST_GUIDE.md', 'Testing guide exists');

console.log('\nChecking Deployment Tools:');
console.log('-------------------------\n');

// Check deployment tools
checkFile('deploy-improved-lambda.sh', 'Deployment script exists');

// Check if deployment script is executable
const deployScriptPath = path.join(__dirname, 'deploy-improved-lambda.sh');
try {
    const stats = fs.statSync(deployScriptPath);
    const isExecutable = (stats.mode & fs.constants.S_IXUSR) !== 0;
    if (isExecutable) {
        console.log('✓ Deployment script is executable');
        checks.passed++;
    } else {
        console.log('⚠ Deployment script is not executable (run: chmod +x deploy-improved-lambda.sh)');
        checks.warnings++;
    }
} catch (error) {
    console.log('✗ Could not check deployment script permissions');
    checks.failed++;
}

console.log('\n=================================');
console.log('Verification Summary');
console.log('=================================');
console.log(`Passed: ${checks.passed} ✓`);
console.log(`Failed: ${checks.failed} ✗`);
console.log(`Warnings: ${checks.warnings} ⚠`);

const totalChecks = checks.passed + checks.failed + checks.warnings;
const successRate = ((checks.passed / totalChecks) * 100).toFixed(1);
console.log(`Success Rate: ${successRate}%\n`);

if (checks.failed === 0) {
    console.log('✅ All verifications passed!');
    console.log('\nNext steps:');
    console.log('1. Run unit tests: node tests/test-lambda-function.js');
    console.log('2. Start mock backend: node tests/mock-backend.js');
    console.log('3. Deploy improved Lambda: ./deploy-improved-lambda.sh YOUR_FUNCTION_NAME');
    console.log('4. Test with production frontend\n');
    process.exit(0);
} else {
    console.log('❌ Some verifications failed. Please review the issues above.\n');
    process.exit(1);
}
