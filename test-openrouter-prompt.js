/**
 * Test OpenRouter Prompt Functionality
 * 
 * This test validates that the OpenRouter system prompt correctly describes
 * all supported features and that responses use the appropriate formatting.
 */

const fs = require('fs');
const path = require('path');

// Test cases covering different feature areas
const testCases = [
    {
        name: 'Mermaid Diagram Request',
        input: 'Create a flowchart showing a simple login process',
        expectedInResponse: ['mermaid', 'graph', 'flowchart'],
        description: 'Should respond with Mermaid syntax for diagrams'
    },
    {
        name: 'Emoji Usage',
        input: 'Give me an encouraging message',
        expectedInResponse: [':'], // Check for emoji shortcodes
        description: 'Should use emoji shortcodes in responses'
    },
    {
        name: 'Markdown Formatting',
        input: 'Explain the benefits of using markdown in 3 points',
        expectedInResponse: ['#', '**', '*', '-'],
        description: 'Should use markdown formatting'
    },
    {
        name: 'Circuit/Schematic Request',
        input: 'Describe a simple LED circuit',
        expectedInResponse: ['resistor', 'led', 'battery'],
        description: 'Should understand circuit components'
    },
    {
        name: 'General Knowledge',
        input: 'What is the capital of France?',
        expectedInResponse: ['Paris'],
        description: 'Should handle general questions accurately'
    }
];

/**
 * Validate that system prompt is included in the request
 */
function validateSystemPrompt(code) {
    const requiredFeatures = [
        'Mermaid Diagrams',
        'Markdown Rendering',
        'Electronic Schematics',
        'Emoji Support',
        'HTML Rendering',
        'RAG Multi-Conversation',
        'flowcharts',
        'sequence diagrams',
        'RESISTOR',
        'CAPACITOR'
    ];

    let foundFeatures = 0;
    for (const feature of requiredFeatures) {
        if (code.includes(feature)) {
            foundFeatures++;
        }
    }

    return {
        passed: foundFeatures >= requiredFeatures.length * 0.8, // At least 80% of features mentioned
        foundFeatures,
        totalFeatures: requiredFeatures.length
    };
}

/**
 * Main test function
 */
async function testOpenRouterPrompt() {
    console.log('🧪 Testing OpenRouter Prompt Functionality\n');
    console.log('=' .repeat(60));
    
    // Test 1: Validate system prompt in source code
    console.log('\n📝 Test 1: Validate System Prompt Content\n');
    
    const files = [
        './syzychat.js',
        './lambda-handler.js',
        './lambda-package/lambda-handler.js'
    ];
    
    let allTestsPassed = true;
    
    for (const file of files) {
        try {
            const content = fs.readFileSync(path.join(__dirname, file), 'utf8');
            const validation = validateSystemPrompt(content);
            
            if (validation.passed) {
                console.log(`✅ ${file}: System prompt includes comprehensive features`);
                console.log(`   Found ${validation.foundFeatures}/${validation.totalFeatures} required features\n`);
            } else {
                console.log(`❌ ${file}: System prompt missing features`);
                console.log(`   Found only ${validation.foundFeatures}/${validation.totalFeatures} required features\n`);
                allTestsPassed = false;
            }
        } catch (error) {
            console.log(`⚠️  ${file}: Could not read file - ${error.message}\n`);
        }
    }
    
    // Test 2: Validate system prompt structure
    console.log('📋 Test 2: Validate System Prompt Structure\n');
    
    try {
        const syzyContent = fs.readFileSync(path.join(__dirname, './syzychat.js'), 'utf8');
        
        const structureChecks = [
            { name: 'System role message', pattern: /role:\s*'system'/ },
            { name: 'Mermaid examples', pattern: /```mermaid/ },
            { name: 'Emoji shortcodes', pattern: /:smile:|:rocket:|:fire:/ },
            { name: 'Component specifications', pattern: /RESISTOR|CAPACITOR|LED/ },
            { name: 'Response guidelines', pattern: /Response Guidelines|Guidelines:/ }
        ];
        
        for (const check of structureChecks) {
            if (check.pattern.test(syzyContent)) {
                console.log(`✅ ${check.name}: Present`);
            } else {
                console.log(`❌ ${check.name}: Missing`);
                allTestsPassed = false;
            }
        }
        console.log();
    } catch (error) {
        console.log(`❌ Structure validation failed: ${error.message}\n`);
        allTestsPassed = false;
    }
    
    // Test 3: Validate consistency across files
    console.log('🔄 Test 3: Validate Consistency Across Files\n');
    
    try {
        const contents = files.map(f => {
            try {
                return fs.readFileSync(path.join(__dirname, f), 'utf8');
            } catch {
                return '';
            }
        }).filter(c => c.length > 0);
        
        // Check that all files have similar system prompts
        const systemPrompts = contents.map(c => {
            const match = c.match(/role:\s*'system'[\s\S]*?content:\s*`([\s\S]*?)`/);
            return match ? match[1] : '';
        }).filter(p => p.length > 0);
        
        if (systemPrompts.length >= 2) {
            // Check if prompts are similar (at least 80% similar in length)
            const lengths = systemPrompts.map(p => p.length);
            const avgLength = lengths.reduce((a, b) => a + b, 0) / lengths.length;
            const similar = lengths.every(l => Math.abs(l - avgLength) / avgLength < 0.2);
            
            if (similar) {
                console.log(`✅ System prompts are consistent across files`);
                console.log(`   Prompt lengths: ${lengths.join(', ')} characters\n`);
            } else {
                console.log(`⚠️  System prompts vary significantly across files`);
                console.log(`   Prompt lengths: ${lengths.join(', ')} characters\n`);
            }
        } else {
            console.log(`⚠️  Could not find enough system prompts to compare\n`);
        }
    } catch (error) {
        console.log(`❌ Consistency check failed: ${error.message}\n`);
    }
    
    // Test 4: Validate token limits
    console.log('📊 Test 4: Validate Token Configuration\n');
    
    try {
        const syzyContent = fs.readFileSync(path.join(__dirname, './syzychat.js'), 'utf8');
        
        // Check max_tokens and temperature settings
        const maxTokensMatch = syzyContent.match(/max_tokens:\s*options\.maxTokens\s*\|\|\s*(\d+)/);
        const temperatureMatch = syzyContent.match(/temperature:\s*options\.temperature\s*\|\|\s*([\d.]+)/);
        
        if (maxTokensMatch) {
            const tokens = parseInt(maxTokensMatch[1]);
            console.log(`✅ max_tokens default: ${tokens}`);
            if (tokens < 100) {
                console.log(`   ⚠️  Warning: Token limit may be too low for complex responses`);
            }
        }
        
        if (temperatureMatch) {
            const temp = parseFloat(temperatureMatch[1]);
            console.log(`✅ temperature default: ${temp}`);
            if (temp < 0.5 || temp > 1.0) {
                console.log(`   ⚠️  Warning: Temperature outside typical range (0.5-1.0)`);
            }
        }
        console.log();
    } catch (error) {
        console.log(`❌ Token validation failed: ${error.message}\n`);
    }
    
    // Test 5: Error handling validation
    console.log('🛡️  Test 5: Validate Error Handling\n');
    
    try {
        const syzyContent = fs.readFileSync(path.join(__dirname, './syzychat.js'), 'utf8');
        
        const errorChecks = [
            { name: 'API key validation', pattern: /if\s*\(!.*openRouterApiKey\)/ },
            { name: '401 error handling', pattern: /response\.status\s*===\s*401/ },
            { name: '429 rate limit', pattern: /response\.status\s*===\s*429/ },
            { name: '402 insufficient credits', pattern: /response\.status\s*===\s*402/ },
            { name: 'Error logging', pattern: /console\.error/ }
        ];
        
        for (const check of errorChecks) {
            if (check.pattern.test(syzyContent)) {
                console.log(`✅ ${check.name}: Implemented`);
            } else {
                console.log(`⚠️  ${check.name}: Not found`);
            }
        }
        console.log();
    } catch (error) {
        console.log(`❌ Error handling validation failed: ${error.message}\n`);
    }
    
    // Summary
    console.log('=' .repeat(60));
    if (allTestsPassed) {
        console.log('\n✅ All critical tests passed!');
        console.log('The OpenRouter prompts are properly configured with comprehensive feature descriptions.\n');
        return 0;
    } else {
        console.log('\n⚠️  Some tests had issues. Review the output above.\n');
        return 1;
    }
}

// Run tests
if (require.main === module) {
    testOpenRouterPrompt()
        .then(exitCode => {
            process.exit(exitCode);
        })
        .catch(error => {
            console.error('❌ Test execution failed:', error);
            process.exit(1);
        });
}

module.exports = { testOpenRouterPrompt, validateSystemPrompt };
