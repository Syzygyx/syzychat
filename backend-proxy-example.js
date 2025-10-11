// SyzyChat Backend Proxy for AWS App Runner
// Secure API key handling with rate limiting and monitoring

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 3000;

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
app.use(express.json({ limit: '10mb' }));

// Your actual API key stored securely on the server
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// Proxy endpoint for chat completions
app.post('/api/chat', async (req, res) => {
  try {
    const { message, model = 'openai/gpt-3.5-turbo', maxTokens = 1000 } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Add rate limiting, user authentication, etc. here
    // const user = authenticateUser(req);
    // await checkRateLimit(user);

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': req.get('origin') || 'https://syzygyx.github.io',
        'X-Title': 'SyzyChat'
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: message }],
        max_tokens: maxTokens,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return res.status(response.status).json({ 
        error: errorData.error?.message || 'API request failed' 
      });
    }

    const data = await response.json();
    
    if (data.choices && data.choices.length > 0) {
      res.json({
        message: data.choices[0].message.content,
        model: data.model,
        usage: data.usage
      });
    } else {
      res.status(500).json({ error: 'No response from AI model' });
    }

  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Secure proxy server running on port ${PORT}`);
});

// Usage in frontend:
// Instead of calling OpenRouter directly:
// fetch('/api/chat', { method: 'POST', body: JSON.stringify({ message: 'Hello' }) })