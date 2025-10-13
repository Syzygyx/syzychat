// Improved AWS Lambda function for SyzyChat AI backend
// This function provides AI chat functionality using OpenRouter API
// Features:
// - Proper CORS handling for all HTTP methods
// - Better error handling and logging
// - Request validation
// - Timeout handling

const https = require('https');

exports.handler = async (event) => {
    console.log('Received event:', JSON.stringify(event, null, 2));
    
    // Set CORS headers - CRITICAL: Must include these for all responses
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'POST, OPTIONS, GET',
        'Content-Type': 'application/json'
    };

    // Handle preflight OPTIONS requests
    if (event.httpMethod === 'OPTIONS' || event.requestContext?.http?.method === 'OPTIONS') {
        console.log('Handling OPTIONS preflight request');
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ message: 'CORS preflight successful' })
        };
    }

    // Handle GET requests (health check)
    if (event.httpMethod === 'GET' || event.requestContext?.http?.method === 'GET') {
        console.log('Handling GET health check');
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ 
                status: 'ok',
                service: 'syzychat-ai-backend',
                timestamp: new Date().toISOString()
            })
        };
    }

    try {
        // Parse the request body
        let body;
        try {
            body = JSON.parse(event.body || '{}');
        } catch (parseError) {
            console.error('Failed to parse request body:', parseError);
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({ 
                    error: 'Invalid JSON in request body',
                    details: parseError.message
                })
            };
        }

        const { message } = body;

        console.log('Received message:', message);

        // Validate message
        if (!message || typeof message !== 'string') {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({ 
                    error: 'Message is required and must be a string'
                })
            };
        }

        // Validate message length
        if (message.length > 10000) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({ 
                    error: 'Message is too long (max 10000 characters)'
                })
            };
        }

        // Get OpenRouter API key from environment variables
        const openRouterApiKey = process.env.OPENROUTER_API_KEY;
        console.log('API key available:', !!openRouterApiKey);
        
        if (!openRouterApiKey) {
            console.error('OPENROUTER_API_KEY not configured in Lambda environment');
            return {
                statusCode: 500,
                headers,
                body: JSON.stringify({ 
                    error: 'AI service configuration error',
                    details: 'OpenRouter API key not configured'
                })
            };
        }

        // Call OpenRouter API
        console.log('Calling OpenRouter API...');
        const openRouterResponse = await callOpenRouter(openRouterApiKey, message);

        if (openRouterResponse.success) {
            console.log('OpenRouter response successful');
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
            console.error('OpenRouter API failed:', openRouterResponse.error);
            return {
                statusCode: 500,
                headers,
                body: JSON.stringify({ 
                    error: 'AI service error',
                    details: openRouterResponse.error
                })
            };
        }

    } catch (error) {
        console.error('Lambda function error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ 
                error: 'Internal server error',
                details: error.message
            })
        };
    }
};

/**
 * Call OpenRouter API with proper error handling
 */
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
            max_tokens: 1000,
            temperature: 0.7
        });

        console.log('OpenRouter request payload size:', postData.length, 'bytes');

        const options = {
            hostname: 'openrouter.ai',
            port: 443,
            path: '/api/v1/chat/completions',
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData),
                'HTTP-Referer': 'https://syzygyx.github.io',
                'X-Title': 'SyzyChat'
            },
            timeout: 25000 // 25 second timeout
        };

        const req = https.request(options, (res) => {
            let data = '';

            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                console.log('OpenRouter response status:', res.statusCode);
                console.log('OpenRouter response size:', data.length, 'bytes');
                
                try {
                    const response = JSON.parse(data);
                    if (res.statusCode === 200 && response.choices && response.choices[0]) {
                        resolve({
                            success: true,
                            response: response.choices[0].message.content,
                            model: response.model || 'openai/gpt-3.5-turbo',
                            usage: response.usage || {
                                prompt_tokens: 0,
                                completion_tokens: 0,
                                total_tokens: 0
                            }
                        });
                    } else {
                        console.error('OpenRouter API error response:', response);
                        resolve({ 
                            success: false, 
                            error: response.error?.message || `HTTP ${res.statusCode}: ${res.statusMessage}`,
                            statusCode: res.statusCode
                        });
                    }
                } catch (parseError) {
                    console.error('Failed to parse OpenRouter response:', parseError);
                    console.error('Raw response:', data.substring(0, 500));
                    resolve({ 
                        success: false, 
                        error: 'Invalid response format from AI service',
                        rawResponse: data.substring(0, 200)
                    });
                }
            });
        });

        req.on('error', (error) => {
            console.error('OpenRouter request error:', error);
            resolve({ 
                success: false, 
                error: `Network error: ${error.message}`
            });
        });

        req.on('timeout', () => {
            console.error('OpenRouter request timed out');
            req.destroy();
            resolve({ 
                success: false, 
                error: 'Request to AI service timed out'
            });
        });

        req.write(postData);
        req.end();
    });
}
