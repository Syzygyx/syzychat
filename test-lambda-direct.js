const https = require('https');

// Test the Lambda function directly
async function testLambda() {
    const lambdaUrl = 'https://2lurvblan5n56lvcltmojtzp4a0qvphu.lambda-url.us-east-1.on.aws';
    
    console.log('🧪 Testing Lambda function directly...');
    console.log('URL:', lambdaUrl);
    
    const testMessage = 'Hello! This is a test message from the test script.';
    
    try {
        const response = await fetch(lambdaUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: testMessage
            })
        });
        
        console.log('Response status:', response.status);
        console.log('Response headers:', Object.fromEntries(response.headers.entries()));
        
        const data = await response.text();
        console.log('Response body:', data);
        
        if (response.ok) {
            try {
                const jsonData = JSON.parse(data);
                if (jsonData.success && jsonData.response) {
                    console.log('✅ Lambda function is working!');
                    console.log('AI Response:', jsonData.response);
                } else {
                    console.log('❌ Lambda function returned unsuccessful response');
                    console.log('Error:', jsonData.error || 'Unknown error');
                }
            } catch (parseError) {
                console.log('❌ Failed to parse response as JSON');
                console.log('Raw response:', data);
            }
        } else {
            console.log('❌ Lambda function returned error status:', response.status);
        }
        
    } catch (error) {
        console.error('❌ Request failed:', error.message);
    }
}

// Test with different messages
async function runTests() {
    console.log('🚀 Starting Lambda function tests...');
    console.log('=====================================');
    
    const tests = [
        'Hello, how are you?',
        'What is 2+2?',
        'Tell me a joke',
        'Help me with coding'
    ];
    
    for (let i = 0; i < tests.length; i++) {
        console.log(`\n📝 Test ${i + 1}/${tests.length}: "${tests[i]}"`);
        console.log('-'.repeat(50));
        
        const lambdaUrl = 'https://2lurvblan5n56lvcltmojtzp4a0qvphu.lambda-url.us-east-1.on.aws';
        
        try {
            const response = await fetch(lambdaUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: tests[i]
                })
            });
            
            const data = await response.text();
            console.log('Status:', response.status);
            
            if (response.ok) {
                try {
                    const jsonData = JSON.parse(data);
                    if (jsonData.success && jsonData.response) {
                        console.log('✅ SUCCESS');
                        console.log('Response:', jsonData.response.substring(0, 100) + '...');
                    } else {
                        console.log('❌ FAILED - No valid response');
                        console.log('Error:', jsonData.error || 'Unknown error');
                    }
                } catch (parseError) {
                    console.log('❌ FAILED - Invalid JSON');
                    console.log('Raw:', data);
                }
            } else {
                console.log('❌ FAILED - HTTP Error');
                console.log('Response:', data);
            }
            
        } catch (error) {
            console.log('❌ FAILED - Network Error');
            console.log('Error:', error.message);
        }
        
        // Wait between tests
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    console.log('\n🏁 Tests completed!');
}

// Run the tests
runTests();