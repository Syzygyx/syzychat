// Vercel serverless function for SyzyChat
// This file should be placed in /api/chat.js in your Vercel project

const https = require('https');

export default async function handler(req, res) {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', 'https://syzygyx.github.io');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    // Only allow POST requests
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }
    
    try {
        const { message } = req.body;
        
        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }
        
        // Get API key from environment variable
        const apiKey = process.env.OPENROUTER_API_KEY;
        
        if (!apiKey) {
            return res.status(500).json({ error: 'API key not configured' });
        }
        
        // Call OpenRouter API
        const openRouterResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'https://syzygyx.github.io/syzychat',
                'X-Title': 'SyzyChat'
            },
            body: JSON.stringify({
                model: 'openai/gpt-3.5-turbo',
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
        
        if (!openRouterResponse.ok) {
            const errorData = await openRouterResponse.json();
            console.error('OpenRouter API Error:', {
                status: openRouterResponse.status,
                statusText: openRouterResponse.statusText,
                error: errorData
            });
            
            return res.status(openRouterResponse.status).json({
                error: `OpenRouter API Error: ${openRouterResponse.status} - ${errorData.error?.message || openRouterResponse.statusText}`
            });
        }
        
        const data = await openRouterResponse.json();
        
        // Extract the response content
        const responseText = data.choices?.[0]?.message?.content || 'No response generated';
        
        return res.status(200).json({
            response: responseText,
            usage: data.usage
        });
        
    } catch (error) {
        console.error('Server error:', error);
        return res.status(500).json({
            error: 'Internal server error: ' + error.message
        });
    }
}