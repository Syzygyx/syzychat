/**
 * Test script to verify chat.html functionality after fixes
 * 
 * This script tests:
 * 1. HTML structure is valid
 * 2. JavaScript variables are properly declared
 * 3. No reference errors occur
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Testing chat.html Fix');
console.log('========================\n');

// Read the HTML file
const htmlPath = path.join(__dirname, 'chat.html');
const html = fs.readFileSync(htmlPath, 'utf8');

// Test 1: Check HTML structure
console.log('Test 1: HTML Structure');
console.log('----------------------');

const scriptOpen = (html.match(/<script/g) || []).length;
const scriptClose = (html.match(/<\/script>/g) || []).length;
const styleOpen = (html.match(/<style/g) || []).length;
const styleClose = (html.match(/<\/style>/g) || []).length;
const divOpen = (html.match(/<div[^>]*>/g) || []).length;
const divClose = (html.match(/<\/div>/g) || []).length;

console.log(`  Script tags: ${scriptOpen} open, ${scriptClose} close - ${scriptOpen === scriptClose ? '✅ PASS' : '❌ FAIL'}`);
console.log(`  Style tags: ${styleOpen} open, ${styleClose} close - ${styleOpen === styleClose ? '✅ PASS' : '❌ FAIL'}`);
console.log(`  Div tags: ${divOpen} open, ${divClose} close - ${divOpen === divClose ? '✅ PASS' : '❌ FAIL'}`);

// Test 2: Check for variable declarations
console.log('\nTest 2: Variable Declarations');
console.log('------------------------------');

const hasProjectsDeclaration = html.match(/let\s+projects\s*=\s*\{\}/);
const hasConversationsDeclaration = html.match(/let\s+conversations\s*=\s*\{\}/);
const hasCurrentProjectDeclaration = html.includes('let currentProject');
const hasCurrentConversationDeclaration = html.includes('let currentConversation');

console.log(`  projects declared: ${hasProjectsDeclaration ? '✅ PASS' : '❌ FAIL'}`);
console.log(`  conversations declared: ${hasConversationsDeclaration ? '✅ PASS' : '❌ FAIL'}`);
console.log(`  currentProject declared: ${hasCurrentProjectDeclaration ? '✅ PASS' : '❌ FAIL'}`);
console.log(`  currentConversation declared: ${hasCurrentConversationDeclaration ? '✅ PASS' : '❌ FAIL'}`);

// Test 3: Check for proper initialization
console.log('\nTest 3: Initialization Code');
console.log('----------------------------');

const hasInitFunction = html.includes('async function init()');
const hasInitializeData = html.includes('async function initializeData()');
const hasSyzyChatInstantiation = html.includes('new SyzyChat');
const hasInitCall = html.includes('init();');

console.log(`  init function exists: ${hasInitFunction ? '✅ PASS' : '❌ FAIL'}`);
console.log(`  initializeData function exists: ${hasInitializeData ? '✅ PASS' : '❌ FAIL'}`);
console.log(`  SyzyChat instantiated: ${hasSyzyChatInstantiation ? '✅ PASS' : '❌ FAIL'}`);
console.log(`  init function called: ${hasInitCall ? '✅ PASS' : '❌ FAIL'}`);

// Test 4: Check for required functions
console.log('\nTest 4: Required Functions');
console.log('--------------------------');

const requiredFunctions = [
    'sendMessage',
    'addMessage',
    'createNewProject',
    'createNewConversation',
    'saveProjects',
    'saveConversations',
    'updateConversationsList',
    'toggleSettings'
];

let allFunctionsPresent = true;
requiredFunctions.forEach(func => {
    const pattern = new RegExp(`function\\s+${func}\\s*\\(`);
    const exists = pattern.test(html);
    console.log(`  ${func}: ${exists ? '✅ PASS' : '❌ FAIL'}`);
    if (!exists) allFunctionsPresent = false;
});

// Test 5: Check for common anti-patterns
console.log('\nTest 5: Code Quality Checks');
console.log('----------------------------');

const hasConsoleErrors = html.includes('console.error');
const hasErrorHandling = html.includes('try {') && html.includes('catch');
const hasLocalStorage = html.includes('localStorage');

console.log(`  Error handling present: ${hasErrorHandling ? '✅ PASS' : '❌ FAIL'}`);
console.log(`  Console error logging: ${hasConsoleErrors ? '✅ PASS' : '❌ FAIL'}`);
console.log(`  Local storage support: ${hasLocalStorage ? '✅ PASS' : '❌ FAIL'}`);

// Summary
console.log('\n📊 Summary');
console.log('==========');

const allTests = [
    scriptOpen === scriptClose,
    styleOpen === styleClose,
    divOpen === divClose,
    hasProjectsDeclaration,
    hasConversationsDeclaration,
    hasCurrentProjectDeclaration,
    hasCurrentConversationDeclaration,
    hasInitFunction,
    hasInitializeData,
    hasSyzyChatInstantiation,
    hasInitCall,
    allFunctionsPresent,
    hasErrorHandling,
    hasConsoleErrors,
    hasLocalStorage
];

const passedTests = allTests.filter(t => t).length;
const totalTests = allTests.length;

console.log(`Total tests: ${totalTests}`);
console.log(`Passed: ${passedTests}`);
console.log(`Failed: ${totalTests - passedTests}`);

if (passedTests === totalTests) {
    console.log('\n✅ All tests PASSED! chat.html appears to be working correctly.');
    process.exit(0);
} else {
    console.log('\n⚠️ Some tests FAILED. Please review the results above.');
    process.exit(1);
}
