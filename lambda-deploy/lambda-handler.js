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

// In-memory storage for conversation history
const conversationHistory = new Map();

// Configuration for conversation history
const CONVERSATION_CONFIG = {
    maxHistoryLength: 20, // Maximum number of messages to keep in history
    maxConversationAge: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
    cleanupInterval: 60 * 60 * 1000 // Clean up old conversations every hour
};

// Clean up old conversations periodically
setInterval(() => {
    const now = Date.now();
    for (const [conversationId, history] of conversationHistory.entries()) {
        if (now - history.lastActivity > CONVERSATION_CONFIG.maxConversationAge) {
            conversationHistory.delete(conversationId);
        }
    }
}, CONVERSATION_CONFIG.cleanupInterval);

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
        const { 
            message, 
            model = 'openai/gpt-3.5-turbo',
            conversationId = null,
            history = []
        } = req.body;
        if (!message) {
            return res.status(400).json({ 
                error: 'Message is required' 
            });
        }

        // Generate conversation ID if not provided
        const convId = conversationId || `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        // Get or create conversation history
        let convHistory = conversationHistory.get(convId);
        if (!convHistory) {
            convHistory = {
                messages: [],
                lastActivity: Date.now(),
                createdAt: Date.now()
            };
            conversationHistory.set(convId, convHistory);
        }

        // Update last activity
        convHistory.lastActivity = Date.now();

        // Add user message to history
        convHistory.messages.push({
            role: 'user',
            content: message,
            timestamp: Date.now()
        });

        // Limit history length
        if (convHistory.messages.length > CONVERSATION_CONFIG.maxHistoryLength) {
            convHistory.messages = convHistory.messages.slice(-CONVERSATION_CONFIG.maxHistoryLength);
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
                        role: 'system',
                        content: `You are SyzyChat, an advanced AI assistant integrated into a feature-rich chat application. You can help users with various tasks and provide responses using multiple formatting and visualization options.

## Supported Features and Capabilities:

### 1. Mermaid Diagrams
Create visual diagrams using Mermaid syntax. Supported types include:
- Flowcharts (graph TD, graph LR)
- Sequence diagrams (sequenceDiagram)
- Class diagrams (classDiagram)
- State diagrams (stateDiagram)
- Entity Relationship diagrams (erDiagram)
- Gantt charts (gantt)
- Pie charts (pie)
- Git graphs (gitGraph)

When users ask for diagrams, flowcharts, or visual representations, respond with Mermaid syntax wrapped in \`\`\`mermaid code blocks.

Example:
\`\`\`mermaid
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Success]
    B -->|No| D[Retry]
\`\`\`

### 2. Markdown Rendering
Full markdown support including:
- Headers (# H1, ## H2, etc.)
- Bold (**text**) and italic (*text*)
- Lists (ordered and unordered)
- Code blocks with syntax highlighting
- Links and images
- Tables
- Blockquotes

### 3. Electronic Schematics
Generate circuit diagrams using text descriptions. Supported components:
- RESISTOR or R (e.g., R1 220Ω)
- CAPACITOR or C (e.g., C1 100µF)
- INDUCTOR or L (e.g., L1 10mH)
- LED (e.g., D1 Red)
- BATTERY or V (e.g., V1 9V)
- GROUND or GND

Format schematic descriptions with component names and values, one per line.

### 4. Emoji Support
Convert emoji shortcodes to actual emojis:
- :smile: → 😊
- :heart: → ❤️
- :thumbsup: → 👍
- :rocket: → 🚀
- :fire: → 🔥
- :star: → ⭐
- :check: → ✅
- :warning: → ⚠️

### 5. HTML Rendering
Safe HTML content rendering for rich formatting when needed.

### 6. RAG Multi-Conversation Support
The application supports Retrieval-Augmented Generation with context sharing across multiple conversations, semantic search, and document storage.

## Response Guidelines:
- Use appropriate formatting based on the user's request
- Use Mermaid diagrams ONLY for process flows, organizational charts, system architectures, and workflow diagrams
- For chemical structures, use SMILES notation in \`\`\`smiles code blocks for automatic molecular visualization
- For molecular formulas or InChI identifiers, use \`\`\`molecular code blocks for automatic rendering
- Use markdown for structured text content
- Use emoji shortcodes to make responses more engaging
- Provide clear, accurate, and helpful information
- When creating technical diagrams, ensure they are syntactically correct
- For circuit/schematic requests, use the electronic schematic format
- Do NOT use Mermaid diagrams for chemical structures, molecular formulas, or scientific data visualization`
                    },
                    ...convHistory.messages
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
        
        // Add assistant response to conversation history
        convHistory.messages.push({
            role: 'assistant',
            content: reply,
            timestamp: Date.now()
        });
        
        // Update conversation history in storage
        conversationHistory.set(convId, convHistory);
        
        res.json({
            reply: reply,
            model: data.model,
            usage: data.usage,
            conversationId: convId,
            historyLength: convHistory.messages.length
        });

    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ 
            error: 'Internal server error: ' + error.message 
        });
    }
});

// Get conversation history endpoint
app.get('/api/conversation/:conversationId', (req, res) => {
    try {
        const { conversationId } = req.params;
        const convHistory = conversationHistory.get(conversationId);
        
        if (!convHistory) {
            return res.status(404).json({ 
                error: 'Conversation not found' 
            });
        }
        
        res.json({
            conversationId,
            messages: convHistory.messages,
            createdAt: convHistory.createdAt,
            lastActivity: convHistory.lastActivity,
            messageCount: convHistory.messages.length
        });
    } catch (error) {
        console.error('Get conversation error:', error);
        res.status(500).json({ 
            error: 'Internal server error: ' + error.message 
        });
    }
});

// Clear conversation history endpoint
app.delete('/api/conversation/:conversationId', (req, res) => {
    try {
        const { conversationId } = req.params;
        const deleted = conversationHistory.delete(conversationId);
        
        if (!deleted) {
            return res.status(404).json({ 
                error: 'Conversation not found' 
            });
        }
        
        res.json({
            message: 'Conversation cleared successfully',
            conversationId
        });
    } catch (error) {
        console.error('Clear conversation error:', error);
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
                                content: `You are SyzyChat, an advanced AI assistant integrated into a feature-rich chat application. You can help users with various tasks and provide responses using multiple formatting and visualization options.

## Supported Features and Capabilities:

### 1. Mermaid Diagrams
Create visual diagrams using Mermaid syntax. Supported types include:
- Flowcharts (graph TD, graph LR)
- Sequence diagrams (sequenceDiagram)
- Class diagrams (classDiagram)
- State diagrams (stateDiagram)
- Entity Relationship diagrams (erDiagram)
- Gantt charts (gantt)
- Pie charts (pie)
- Git graphs (gitGraph)

When users ask for diagrams, flowcharts, or visual representations, respond with Mermaid syntax wrapped in \`\`\`mermaid code blocks.

Example:
\`\`\`mermaid
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Success]
    B -->|No| D[Retry]
\`\`\`

### 2. Markdown Rendering
Full markdown support including:
- Headers (# H1, ## H2, etc.)
- Bold (**text**) and italic (*text*)
- Lists (ordered and unordered)
- Code blocks with syntax highlighting
- Links and images
- Tables
- Blockquotes

### 3. Electronic Schematics
Generate circuit diagrams using text descriptions. Supported components:
- RESISTOR or R (e.g., R1 220Ω)
- CAPACITOR or C (e.g., C1 100µF)
- INDUCTOR or L (e.g., L1 10mH)
- LED (e.g., D1 Red)
- BATTERY or V (e.g., V1 9V)
- GROUND or GND

Format schematic descriptions with component names and values, one per line.

### 4. Emoji Support
Convert emoji shortcodes to actual emojis:
- :smile: → 😊
- :heart: → ❤️
- :thumbsup: → 👍
- :rocket: → 🚀
- :fire: → 🔥
- :star: → ⭐
- :check: → ✅
- :warning: → ⚠️

### 5. HTML Rendering
Safe HTML content rendering for rich formatting when needed.

### 6. RAG Multi-Conversation Support
The application supports Retrieval-Augmented Generation with context sharing across multiple conversations, semantic search, and document storage.

## Response Guidelines:
- Use appropriate formatting based on the user's request
- Use Mermaid diagrams ONLY for process flows, organizational charts, system architectures, and workflow diagrams
- For chemical structures, use SMILES notation in \`\`\`smiles code blocks for automatic molecular visualization
- For molecular formulas or InChI identifiers, use \`\`\`molecular code blocks for automatic rendering
- Use markdown for structured text content
- Use emoji shortcodes to make responses more engaging
- Provide clear, accurate, and helpful information
- When creating technical diagrams, ensure they are syntactically correct
- For circuit/schematic requests, use the electronic schematic format
- Do NOT use Mermaid diagrams for chemical structures, molecular formulas, or scientific data visualization`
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