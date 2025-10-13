// AWS Lambda function for SyzyChat AI backend
// This function provides the same API as f8.syzygyx.com/api/chat but uses OpenRouter

const https = require('https');

exports.handler = async (event) => {
    // Set CORS headers
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Content-Type': 'application/json'
    };

    // Handle preflight requests
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ message: 'CORS preflight' })
        };
    }

    try {
        // Parse the request body
        const body = JSON.parse(event.body || '{}');
        const { message } = body;

        if (!message) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({ error: 'Message is required' })
            };
        }

        // Get OpenRouter API key from environment variables (secure)
        const openRouterApiKey = process.env.OPENROUTER_API_KEY;
        if (!openRouterApiKey) {
            console.error('OPENROUTER_API_KEY not configured in Lambda environment');
            return {
                statusCode: 500,
                headers,
                body: JSON.stringify({ error: 'AI service configuration error' })
            };
        }

        // Call OpenRouter API
        const openRouterResponse = await callOpenRouter(openRouterApiKey, message);

        if (openRouterResponse.success) {
            return {
                statusCode: 200,
                headers,
                body: JSON.stringify({
                    success: true,
                    response: openRouterResponse.response,
                    agent: 'syzychat_agent',
                    timestamp: new Date().toISOString(),
                    model: openRouterResponse.model,
                    usage: openRouterResponse.usage
                })
            };
        } else {
            return {
                statusCode: 500,
                headers,
                body: JSON.stringify({ error: 'AI service error' })
            };
        }

    } catch (error) {
        console.error('Lambda function error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ error: 'Internal server error' })
        };
    }
};

async function callOpenRouter(apiKey, message) {
    return new Promise((resolve) => {
        const postData = JSON.stringify({
            model: 'openai/gpt-3.5-turbo',
            messages: [
                {
                    role: 'system',
                    content: 'You are a helpful AI assistant integrated into SyzyChat. Provide helpful, concise responses. You can help with coding, general questions, and creative tasks.'
                },
                {
                    role: 'user',
                    content: message
                }
            ],
            max_tokens: 1000
        });

        const options = {
            hostname: 'openrouter.ai',
            port: 443,
            path: '/api/v1/chat/completions',
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'https://syzygyx.github.io',
                'X-Title': 'SyzyChat'
            }
        };

        const req = https.request(options, (res) => {
            let data = '';

            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const response = JSON.parse(data);
                    if (res.statusCode === 200 && response.choices && response.choices[0]) {
                        resolve({
                            success: true,
                            response: response.choices[0].message.content,
                            model: response.model || 'openai/gpt-3.5-turbo',
                            usage: response.usage || {}
                        });
                    } else {
                        console.error('OpenRouter API error:', response);
                        resolve({ success: false, error: response.error || 'Unknown error' });
                    }
                } catch (parseError) {
                    console.error('Failed to parse OpenRouter response:', parseError);
                    resolve({ success: false, error: 'Invalid response format' });
                }
            });
        });

        req.on('error', (error) => {
            console.error('OpenRouter request error:', error);
            resolve({ success: false, error: error.message });
        });

        req.write(postData);
        req.end();
    });
}