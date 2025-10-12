#!/usr/bin/env node
/**
 * Simple test script for Mermaid .mmd file restriction
 * Tests the core logic without requiring a browser
 */

const fs = require('fs');
const path = require('path');

// Read and evaluate the syzychat.js file
const syzychatPath = path.join(__dirname, 'syzychat.js');
const syzychatCode = fs.readFileSync(syzychatPath, 'utf8');

// Mock DOM APIs for Node.js environment
global.document = {
    createElement: function(tag) {
        return {
            className: '',
            innerHTML: '',
            textContent: '',
            style: {},
            appendChild: function() {},
            querySelectorAll: function() { return []; }
        };
    },
    createElementNS: function(ns, tag) {
        return global.document.createElement(tag);
    }
};

global.Element = function() {};
global.console = console;

// Evaluate the SyzyChat code
eval(syzychatCode);

console.log('🧪 Testing Mermaid .mmd file restriction\n');
console.log('=' .repeat(60));

// Test cases
const testCases = [
    {
        name: 'Test 1: .mmd file with renderMarkdown',
        sourceFile: 'diagram.mmd',
        method: 'renderMarkdown',
        expectMermaid: true
    },
    {
        name: 'Test 2: .md file with renderMarkdown',
        sourceFile: 'document.md',
        method: 'renderMarkdown',
        expectMermaid: false
    },
    {
        name: 'Test 3: .txt file with renderMarkdown',
        sourceFile: 'notes.txt',
        method: 'renderMarkdown',
        expectMermaid: false
    },
    {
        name: 'Test 4: No source file with renderMarkdown',
        sourceFile: null,
        method: 'renderMarkdown',
        expectMermaid: false
    },
    {
        name: 'Test 5: .mmd file with renderMermaid',
        sourceFile: 'chart.mmd',
        method: 'renderMermaid',
        expectMermaid: true
    },
    {
        name: 'Test 6: .md file with renderMermaid',
        sourceFile: 'chart.md',
        method: 'renderMermaid',
        expectMermaid: false
    },
    {
        name: 'Test 7: Uppercase .MMD extension',
        sourceFile: 'DIAGRAM.MMD',
        method: 'renderMarkdown',
        expectMermaid: true
    },
    {
        name: 'Test 8: Mixed case .MmD extension',
        sourceFile: 'diagram.MmD',
        method: 'renderMarkdown',
        expectMermaid: true
    }
];

// Sample content
const markdownContent = `Here's a diagram:

\`\`\`mermaid
graph TD
    A[Start] --> B[End]
\`\`\`

Done.`;

const mermaidContent = `graph LR
    A --> B`;

// Initialize SyzyChat
const chat = new SyzyChat({
    enableMarkdown: true,
    enableMermaid: true
});

// Run tests
let passed = 0;
let failed = 0;

console.log('\n📝 Running tests...\n');

testCases.forEach((test, index) => {
    try {
        let result;
        
        if (test.method === 'renderMarkdown') {
            result = chat.renderMarkdown(markdownContent, test.sourceFile);
        } else {
            result = chat.renderMermaid(mermaidContent, test.sourceFile);
        }
        
        // Check if result contains error message or mermaid class
        const resultStr = JSON.stringify(result);
        const hasErrorMessage = resultStr.includes('only supported for .mmd files');
        const hasMermaidClass = resultStr.includes('class="mermaid"') || resultStr.includes('className') && result.className && result.className.includes('mermaid');
        
        const isCorrect = test.expectMermaid ? !hasErrorMessage : hasErrorMessage;
        
        if (isCorrect) {
            console.log(`✅ PASS: ${test.name}`);
            console.log(`   Source: ${test.sourceFile || 'null'}`);
            console.log(`   Expected: ${test.expectMermaid ? 'Mermaid rendering' : 'Warning message'}`);
            console.log(`   Got: ${test.expectMermaid ? 'Mermaid rendering' : 'Warning message'}`);
            passed++;
        } else {
            console.log(`❌ FAIL: ${test.name}`);
            console.log(`   Source: ${test.sourceFile || 'null'}`);
            console.log(`   Expected: ${test.expectMermaid ? 'Mermaid rendering' : 'Warning message'}`);
            console.log(`   Got: ${test.expectMermaid ? 'Warning message' : 'Mermaid rendering'}`);
            console.log(`   Has error: ${hasErrorMessage}`);
            failed++;
        }
        console.log();
    } catch (error) {
        console.log(`❌ ERROR: ${test.name}`);
        console.log(`   ${error.message}\n`);
        failed++;
    }
});

console.log('=' .repeat(60));
console.log(`\n📊 Results: ${passed}/${testCases.length} passed, ${failed}/${testCases.length} failed\n`);

if (failed === 0) {
    console.log('✅ All tests passed!\n');
    process.exit(0);
} else {
    console.log(`❌ ${failed} test(s) failed\n`);
    process.exit(1);
}
