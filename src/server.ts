import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import rateLimit from 'express-rate-limit';
import { ProviderManager } from './providers/manager';
import { OpenRouterProvider } from './providers/openrouter';
import { ChatRequest } from './types/chat';

// Load environment variables
dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Rate limiting for API endpoints
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/api/', apiLimiter);
app.use(express.static(path.join(__dirname, '../public')));

// Initialize provider manager
const defaultModel = process.env.DEFAULT_MODEL || 'gpt-oss-120b:free';
const providerManager = new ProviderManager(defaultModel);

// Register OpenRouter provider
const openRouterApiKey = process.env.OPENROUTER_API_KEY || '';
if (openRouterApiKey) {
  const openRouterProvider = new OpenRouterProvider(openRouterApiKey);
  providerManager.registerProvider(openRouterProvider);
} else {
  console.warn('Warning: OPENROUTER_API_KEY not set. OpenRouter provider will not be available.');
}

// Routes

/**
 * GET /api/models
 * Get all available models
 */
app.get('/api/models', async (req: Request, res: Response) => {
  try {
    const models = await providerManager.getAllModels();
    res.json({ 
      models,
      defaultModel: providerManager.getDefaultModel()
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/chat
 * Send a chat message
 */
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { messages, model }: ChatRequest = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const response = await providerManager.chat(messages, model);
    res.json(response);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/health
 * Health check endpoint
 */
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Serve the frontend index for root
app.get('/', (req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Start server
app.listen(port, () => {
  console.log(`Syzychat server running on http://localhost:${port}`);
  console.log(`Default model: ${defaultModel}`);
});

export default app;
