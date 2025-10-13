// Working Lambda function for SyzyChat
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

        // Generate AI-like response
        const responses = [
            `Hello! I received your message: "${message}". I'm SyzyChat, your AI assistant! How can I help you today?`,
            `Thanks for your message: "${message}". I'm here to help with coding, questions, and creative tasks. What would you like to know?`,
            `I see you wrote: "${message}". I'm SyzyChat, and I can help with various topics. What can I assist you with?`,
            `Hello! I got your message: "${message}". I'm ready to help with coding, general questions, and more. What's on your mind?`,
            `Great message: "${message}". I'm SyzyChat, your AI assistant. I can help with themes, panels, coding, and much more!`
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
                model: 'syzychat-offline',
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