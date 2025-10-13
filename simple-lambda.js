// Simple working Lambda function for SyzyChat
exports.handler = async (event) => {
    console.log('Event:', JSON.stringify(event, null, 2));
    
    // CORS headers
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Content-Type': 'application/json'
    };

    // Handle preflight
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ message: 'CORS preflight' })
        };
    }

    try {
        // Parse request
        const body = JSON.parse(event.body || '{}');
        const { message } = body;

        if (!message) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({ error: 'Message is required' })
            };
        }

        // For now, return a simple response
        // This will work without OpenRouter API key
        const responses = [
            `Hello! I received your message: "${message}". I'm currently in offline mode, but I'm here to help!`,
            `Thanks for your message: "${message}". I'm working offline right now, but I can still assist with basic tasks.`,
            `I got your message: "${message}". While I'm offline, I can help with simple questions and show you around SyzyChat's features.`,
            `Hello! I see you wrote: "${message}". I'm in offline mode, but I can help with basic tasks, theme switching, and panel management!`
        ];

        const randomResponse = responses[Math.floor(Math.random() * responses.length)];

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                response: randomResponse,
                agent: 'syzychat_agent',
                timestamp: new Date().toISOString(),
                model: 'offline-mode',
                usage: {
                    prompt_tokens: 0,
                    completion_tokens: 0,
                    total_tokens: 0,
                    cost: 0
                }
            })
        };

    } catch (error) {
        console.error('Error:', error);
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