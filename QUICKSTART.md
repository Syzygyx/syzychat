# Syzychat Quick Start Guide

Get up and running with Syzychat in 5 minutes!

## Prerequisites

- Node.js 14 or higher
- An OpenRouter API key (get one free at https://openrouter.ai/)

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Edit `.env` and add your OpenRouter API key:

```env
OPENROUTER_API_KEY=sk-or-v1-your-actual-key-here
PORT=3000
DEFAULT_MODEL=gpt-oss-120b:free
```

### 3. Build the Application

```bash
npm run build
```

### 4. Start the Server

```bash
npm start
```

### 5. Open Your Browser

Navigate to:
```
http://localhost:3000
```

## Usage

### Selecting a Model

1. Click the dropdown in the top-right corner
2. Choose from available models:
   - **gpt-oss-120b:free** (default, free tier)
   - GPT-3.5 Turbo
   - GPT-4
   - Claude 2
   - Llama 3 70B Instruct

### Chatting

1. Type your message in the input box at the bottom
2. Press Enter or click "Send"
3. The AI will respond using your selected model
4. The conversation continues with context maintained

### Changing Models Mid-Chat

You can change models at any time using the dropdown. Note that:
- The conversation history is cleared when you change models
- Each model has different capabilities and pricing
- The current model is always displayed in the header

## Development Mode

For development with auto-reload:

```bash
npm run dev
```

This will watch for file changes and automatically rebuild and restart the server.

## API Endpoints

### Get Available Models
```bash
curl http://localhost:3000/api/models
```

### Send a Chat Message
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{"role": "user", "content": "Hello!"}],
    "model": "gpt-oss-120b:free"
  }'
```

### Health Check
```bash
curl http://localhost:3000/api/health
```

## Troubleshooting

### Server won't start

**Problem:** `OPENROUTER_API_KEY not set` warning

**Solution:** Make sure you've created a `.env` file and added your API key

### Build errors

**Problem:** TypeScript compilation errors

**Solution:** 
```bash
rm -rf dist node_modules
npm install
npm run build
```

### API errors

**Problem:** "OpenRouter API error" messages

**Solution:** 
- Verify your API key is correct
- Check you have credits/quota on OpenRouter
- Try the free model: `gpt-oss-120b:free`

### Port already in use

**Problem:** `Port 3000 is already in use`

**Solution:** Change the port in `.env`:
```env
PORT=3001
```

## Next Steps

- **Add Custom Providers:** See [CUSTOM_PROVIDERS.md](CUSTOM_PROVIDERS.md)
- **Read Full Documentation:** See [README.md](README.md)
- **Explore the Code:** Check out `src/` directory

## Project Structure

```
syzychat/
├── public/           # Frontend files
│   ├── index.html   # Chat UI
│   └── app.js       # Frontend JavaScript
├── src/             # Backend source
│   ├── providers/   # Chat provider implementations
│   ├── types/       # TypeScript types
│   └── server.ts    # Main server
├── dist/            # Compiled JavaScript (generated)
├── .env             # Your environment variables
└── package.json     # Dependencies and scripts
```

## Common Commands

| Command | Description |
|---------|-------------|
| `npm install` | Install dependencies |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm start` | Start the production server |
| `npm run dev` | Start development mode with auto-reload |
| `npm test` | Run tests |

## Getting Help

- **Documentation:** See README.md
- **Custom Providers:** See CUSTOM_PROVIDERS.md
- **Issues:** Open a GitHub issue

Happy chatting! 💬
