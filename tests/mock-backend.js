/**
 * Mock AI Backend Server for Local Testing
 * This server simulates the Lambda backend for development and testing
 * Run with: node tests/mock-backend.js
 */

const http = require('http');
const port = 3000;

// Simulate AI responses
const mockResponses = [
    "Hello! I'm the mock AI backend. I'm here to help you test the SyzyChat integration.",
    "This is a simulated response from the AI backend. In production, this would be an actual AI response.",
    "I received your message! This mock backend is working correctly.",
    "Testing the AI backend integration... Everything looks good!",
    "The frontend is successfully communicating with the backend."
];

// Request counter for tracking
let requestCount = 0;

const server = http.createServer((req, res) => {
    requestCount++;
    
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} (Request #${requestCount})`);
    
    // CORS headers - MUST be included in all responses
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'POST, OPTIONS, GET',
        'Content-Type': 'application/json'
    };
    
    // Handle OPTIONS preflight request
    if (req.method === 'OPTIONS') {
        console.log('  → Handling CORS preflight');
        res.writeHead(200, corsHeaders);
        res.end(JSON.stringify({ message: 'CORS preflight successful' }));
        return;
    }
    
    // Handle GET requests (health check)
    if (req.method === 'GET') {
        console.log('  → Health check');
        res.writeHead(200, corsHeaders);
        res.end(JSON.stringify({ 
            status: 'ok',
            service: 'syzychat-mock-backend',
            timestamp: new Date().toISOString(),
            requests: requestCount
        }));
        return;
    }
    
    // Handle POST requests
    if (req.method === 'POST') {
        let body = '';
        
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                console.log(`  → Message: "${data.message?.substring(0, 50)}${data.message?.length > 50 ? '...' : ''}"`);
                
                // Validate message
                if (!data.message) {
                    console.log('  ← Error: Message required');
                    res.writeHead(400, corsHeaders);
                    res.end(JSON.stringify({ 
                        error: 'Message is required'
                    }));
                    return;
                }
                
                // Simulate processing delay
                setTimeout(() => {
                    // Select a random response
                    const response = mockResponses[Math.floor(Math.random() * mockResponses.length)];
                    
                    // If message is about title generation, provide appropriate response
                    let finalResponse = response;
                    if (data.message.includes('Generate a short, descriptive title')) {
                        const match = data.message.match(/message: "([^"]+)"/);
                        if (match) {
                            const originalMessage = match[1];
                            finalResponse = originalMessage.substring(0, 50)
                                .replace(/^(hello|hi|hey|test|can you|please|help|how|what)\s*/i, '')
                                .trim() || 'Conversation';
                        }
                    }
                    
                    console.log(`  ← Response: "${finalResponse.substring(0, 50)}${finalResponse.length > 50 ? '...' : ''}"`);
                    
                    res.writeHead(200, corsHeaders);
                    res.end(JSON.stringify({
                        success: true,
                        response: finalResponse,
                        agent: 'syzychat_mock_agent',
                        timestamp: new Date().toISOString(),
                        model: 'mock-model',
                        usage: {
                            prompt_tokens: data.message.length,
                            completion_tokens: finalResponse.length,
                            total_tokens: data.message.length + finalResponse.length,
                            cost: 0
                        }
                    }));
                }, 500); // 500ms delay to simulate network latency
                
            } catch (error) {
                console.log(`  ← Error: ${error.message}`);
                res.writeHead(400, corsHeaders);
                res.end(JSON.stringify({ 
                    error: 'Invalid JSON in request body',
                    details: error.message
                }));
            }
        });
        
        return;
    }
    
    // Handle unsupported methods
    console.log('  ← Error: Method not allowed');
    res.writeHead(405, corsHeaders);
    res.end(JSON.stringify({ 
        error: 'Method not allowed'
    }));
});

server.listen(port, () => {
    console.log('=================================');
    console.log('Mock AI Backend Server');
    console.log('=================================');
    console.log(`Server running at http://localhost:${port}/`);
    console.log('\nTo use this backend with SyzyChat:');
    console.log(`1. Update config.js to set backendUrl: 'http://localhost:${port}'`);
    console.log('2. Open chat.html in your browser');
    console.log('3. Send messages to test the integration\n');
    console.log('Press Ctrl+C to stop the server\n');
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\nShutting down mock backend...');
    console.log(`Total requests handled: ${requestCount}`);
    server.close(() => {
        console.log('Server stopped');
        process.exit(0);
    });
});
