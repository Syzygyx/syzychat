const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Create Express app
const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['https://syzygyx.github.io'],
    credentials: true
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});
app.use(limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));

// Get API key from environment
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        service: 'syzychat-lambda'
    });
});

// Chat endpoint
app.post('/api/chat', async (req, res) => {
    try {
        // Validate API key
        if (!OPENROUTER_API_KEY) {
            return res.status(500).json({ 
                error: 'OpenRouter API key not configured' 
            });
        }

        // Validate request
        const { message, model = 'openai/gpt-3.5-turbo' } = req.body;
        if (!message) {
            return res.status(400).json({ 
                error: 'Message is required' 
            });
        }

        // Call OpenRouter API
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'https://syzygyx.github.io/syzychat',
                'X-Title': 'SyzyChat'
            },
            body: JSON.stringify({
                model: model,
                messages: [
                    {
                        role: 'user',
                        content: message
                    }
                ],
                max_tokens: 1000,
                temperature: 0.7
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('OpenRouter API Error:', { 
                status: response.status, 
                statusText: response.statusText, 
                error: errorData 
            });
            
            if (response.status === 401) {
                return res.status(401).json({ 
                    error: 'Invalid API key. Please check your OpenRouter API key.' 
                });
            } else if (response.status === 429) {
                return res.status(429).json({ 
                    error: 'Rate limit exceeded. Please try again later.' 
                });
            } else if (response.status === 402) {
                return res.status(402).json({ 
                    error: 'Insufficient credits. Please add credits to your OpenRouter account.' 
                });
            } else {
                return res.status(500).json({ 
                    error: `API Error: ${response.status} - ${errorData.error?.message || response.statusText}` 
                });
            }
        }

        const data = await response.json();
        
        // Extract response
        const reply = data.choices?.[0]?.message?.content || 'No response generated';
        
        res.json({
            reply: reply,
            model: data.model,
            usage: data.usage
        });

    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ 
            error: 'Internal server error: ' + error.message 
        });
    }
});

// Export for Lambda
module.exports.handler = async (event, context) => {
    try {
        // Handle both API Gateway and Lambda URL events
        let httpMethod, path, headers, body, queryStringParameters;
        
        if (event.requestContext) {
            // API Gateway v2 event
            httpMethod = event.requestContext.http?.method || event.httpMethod;
            path = event.requestContext.http?.path || event.path;
            headers = event.headers || {};
            body = event.body;
            queryStringParameters = event.queryStringParameters;
        } else if (event.rawPath) {
            // Lambda Function URL event (new format)
            httpMethod = event.requestContext?.http?.method || 'GET';
            path = event.rawPath;
            headers = event.headers || {};
            body = event.body;
            queryStringParameters = event.queryStringParameters;
        } else {
            // Legacy Lambda URL event
            httpMethod = event.httpMethod;
            path = event.path;
            headers = event.headers || {};
            body = event.body;
            queryStringParameters = event.queryStringParameters;
        }
        
        // Health check
        if (path === '/health' && httpMethod === 'GET') {
                return {
                    statusCode: 200,
                    headers: {
                        'Content-Type': 'application/json'
                    },
                body: JSON.stringify({ 
                    status: 'ok', 
                    timestamp: new Date().toISOString(),
                    service: 'syzychat-lambda'
                })
            };
        }
        
        // Chat endpoint
        if (path === '/api/chat' && httpMethod === 'POST') {
            // Validate API key
            if (!OPENROUTER_API_KEY) {
                return {
                    statusCode: 500,
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ error: 'OpenRouter API key not configured' })
                };
            }

            // Parse request body
            const requestBody = JSON.parse(body || '{}');
            const { message, model = 'openai/gpt-3.5-turbo' } = requestBody;
            
            if (!message) {
                return {
                    statusCode: 400,
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ error: 'Message is required' })
                };
            }

            try {
                // Call OpenRouter API
                const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
                        'Content-Type': 'application/json',
                        'HTTP-Referer': 'https://syzygyx.github.io/syzychat',
                        'X-Title': 'SyzyChat'
                    },
                    body: JSON.stringify({
                        model: model,
                        messages: [
                            {
                                role: 'system',
                                content: 'You are SyzyChat, an AI assistant integrated into a chat application. You can help users with various tasks including creating diagrams, flowcharts, visual representations, and chemical structure visualization. When users ask for diagrams, flowcharts, or visual content, you should respond with Mermaid syntax that will be automatically rendered. The chat interface supports Mermaid diagrams, so you can create flowcharts, sequence diagrams, class diagrams, and other visual content using Mermaid syntax. Always use proper Mermaid syntax and wrap diagrams in ```mermaid code blocks.\n\nYou also have access to RDKit.js for chemical informatics. When users ask to render molecules or calculate molecular properties, you can use the following commands:\n- `/render-molecule <SMILES>` - Render a molecule from SMILES notation\n- `/calculate-properties <SMILES>` - Calculate molecular properties\n\nExample: "/render-molecule CCO" will render ethanol.\nExample: "/calculate-properties c1ccccc1" will calculate properties for benzene.'
                            },
                            {
                                role: 'user',
                                content: message
                            }
                        ],
                        max_tokens: 1000,
                        temperature: 0.7
                    })
                });

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    console.error('OpenRouter API Error:', { 
                        status: response.status, 
                        statusText: response.statusText, 
                        error: errorData 
                    });
                    
                    let statusCode = 500;
                    let errorMessage = `API Error: ${response.status} - ${errorData.error?.message || response.statusText}`;
                    
                    if (response.status === 401) {
                        statusCode = 401;
                        errorMessage = 'Invalid API key. Please check your OpenRouter API key.';
                    } else if (response.status === 429) {
                        statusCode = 429;
                        errorMessage = 'Rate limit exceeded. Please try again later.';
                    } else if (response.status === 402) {
                        statusCode = 402;
                        errorMessage = 'Insufficient credits. Please add credits to your OpenRouter account.';
                    }
                    
                    return {
                        statusCode: statusCode,
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ error: errorMessage })
                    };
                }

                const data = await response.json();
                const reply = data.choices?.[0]?.message?.content || 'No response generated';
                
                return {
                    statusCode: 200,
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        reply: reply,
                        model: data.model,
                        usage: data.usage
                    })
                };

            } catch (error) {
                console.error('Chat error:', error);
                return {
                    statusCode: 500,
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ error: 'Internal server error: ' + error.message })
                };
            }
        }
        
        // Render molecule endpoint
        if (path === '/api/render-molecule' && httpMethod === 'POST') {
            try {
                const requestBody = JSON.parse(body || '{}');
                const { smiles, options = {} } = requestBody;
                
                if (!smiles) {
                    return {
                        statusCode: 400,
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ error: 'SMILES notation is required' })
                    };
                }
                
                // Return rendering instructions for the client
                return {
                    statusCode: 200,
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        action: 'render-molecule',
                        smiles: smiles,
                        options: options,
                        message: `Rendering molecule: ${smiles}`
                    })
                };
            } catch (error) {
                console.error('Render molecule error:', error);
                return {
                    statusCode: 500,
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ error: 'Internal server error: ' + error.message })
                };
            }
        }

        // Calculate properties endpoint
        if (path === '/api/calculate-properties' && httpMethod === 'POST') {
            try {
                const requestBody = JSON.parse(body || '{}');
                const { smiles, properties = ['all'] } = requestBody;
                
                if (!smiles) {
                    return {
                        statusCode: 400,
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ error: 'SMILES notation is required' })
                    };
                }
                
                // Return calculation instructions for the client
                return {
                    statusCode: 200,
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        action: 'calculate-properties',
                        smiles: smiles,
                        properties: properties,
                        message: `Calculating properties for: ${smiles}`
                    })
                };
            } catch (error) {
                console.error('Calculate properties error:', error);
                return {
                    statusCode: 500,
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ error: 'Internal server error: ' + error.message })
                };
            }
        }

        // Handle OPTIONS requests for CORS
        if (httpMethod === 'OPTIONS') {
            return {
                statusCode: 200,
                headers: {
                },
                body: ''
            };
        }
        
        // Default response
        return {
            statusCode: 404,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ error: 'Not found' })
        };
        
    } catch (error) {
        console.error('Lambda error:', error);
        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ error: 'Internal server error: ' + error.message })
        };
    }
};