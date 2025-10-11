# Syzychat 💬

A flexible and extensible chat application that allows users to chat with AI models from OpenRouter and custom providers.

## Features

- 🤖 **Multiple AI Models**: Choose from various OpenRouter models including GPT-3.5, GPT-4, Claude, Llama, and more
- 🎯 **Default Model**: Pre-configured with `gpt-oss-120b:free` as the default model
- 🔌 **Extensible Architecture**: Easy-to-implement interface for adding custom chat providers
- 💬 **Clean UI**: Modern, responsive chat interface with real-time model selection
- 🔄 **Conversation Management**: Maintains conversation context across messages

## Quick Start

### Prerequisites

- Node.js 14 or higher
- npm or yarn
- OpenRouter API key (get one at https://openrouter.ai/)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Syzygyx/syzychat.git
cd syzychat
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file from the example:
```bash
cp .env.example .env
```

4. Edit `.env` and add your OpenRouter API key:
```env
OPENROUTER_API_KEY=your_actual_api_key_here
PORT=3000
DEFAULT_MODEL=gpt-oss-120b:free
```

5. Build the application:
```bash
npm run build
```

6. Start the server:
```bash
npm start
```

7. Open your browser and navigate to:
```
http://localhost:3000
```

## Configuration

### Environment Variables

- `OPENROUTER_API_KEY`: Your OpenRouter API key (required)
- `PORT`: Server port (default: 3000)
- `DEFAULT_MODEL`: Default model to use (default: gpt-oss-120b:free)

### Available Models

The following OpenRouter models are pre-configured:

- `gpt-oss-120b:free` - Free tier model with 120B parameters (default)
- `openai/gpt-3.5-turbo` - OpenAI GPT-3.5 Turbo
- `openai/gpt-4` - OpenAI GPT-4
- `anthropic/claude-2` - Anthropic Claude 2
- `meta-llama/llama-3-70b-instruct` - Meta Llama 3 70B Instruct

### Changing the Default Model

You can change the default model in two ways:

1. **Via environment variable**: Edit `.env` file:
```env
DEFAULT_MODEL=openai/gpt-3.5-turbo
```

2. **Via UI**: Select a different model from the dropdown in the chat interface

## Adding Custom Chat Providers

Syzychat is designed to be extensible. You can easily add your own chat providers by implementing the `ChatProvider` interface.

### Step 1: Implement the ChatProvider Interface

Create a new file in `src/providers/`:

```typescript
// src/providers/custom-provider.ts
import { ChatProvider } from '../types/provider';
import { Message, ChatResponse, ModelInfo } from '../types/chat';

export class CustomProvider implements ChatProvider {
  name = 'MyCustomProvider';

  async chat(messages: Message[], model: string): Promise<ChatResponse> {
    // Implement your chat logic here
    // Call your custom API, process messages, etc.
    
    return {
      message: {
        role: 'assistant',
        content: 'Response from custom provider'
      },
      model
    };
  }

  async getAvailableModels(): Promise<ModelInfo[]> {
    // Return list of models your provider supports
    return [
      {
        id: 'my-model-1',
        name: 'My Custom Model',
        provider: 'MyCustomProvider',
        description: 'Description of the model'
      }
    ];
  }

  supportsModel(modelId: string): boolean {
    // Check if your provider supports the given model
    return modelId === 'my-model-1';
  }
}
```

### Step 2: Register Your Provider

Edit `src/server.ts` to register your custom provider:

```typescript
import { CustomProvider } from './providers/custom-provider';

// After initializing providerManager
const customProvider = new CustomProvider();
providerManager.registerProvider(customProvider);
```

### Step 3: Use Your Provider

Your custom models will automatically appear in the model selector dropdown in the UI!

## API Endpoints

### GET `/api/models`

Get all available models and the default model.

**Response:**
```json
{
  "models": [
    {
      "id": "gpt-oss-120b:free",
      "name": "GPT-OSS 120B (Free)",
      "provider": "OpenRouter",
      "description": "Free tier model with 120B parameters"
    }
  ],
  "defaultModel": "gpt-oss-120b:free"
}
```

### POST `/api/chat`

Send a chat message.

**Request Body:**
```json
{
  "messages": [
    {
      "role": "user",
      "content": "Hello!"
    }
  ],
  "model": "gpt-oss-120b:free"
}
```

**Response:**
```json
{
  "message": {
    "role": "assistant",
    "content": "Hi there! How can I help you today?"
  },
  "model": "gpt-oss-120b:free"
}
```

### GET `/api/health`

Health check endpoint.

**Response:**
```json
{
  "status": "ok"
}
```

## Development

### Running in Development Mode

```bash
npm run dev
```

This will watch for changes in the `src` directory and automatically rebuild and restart the server.

### Building for Production

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist` directory.

## Project Structure

```
syzychat/
├── src/
│   ├── providers/
│   │   ├── openrouter.ts      # OpenRouter provider implementation
│   │   └── manager.ts         # Provider manager
│   ├── types/
│   │   ├── chat.ts            # Chat-related types
│   │   └── provider.ts        # Provider interface
│   └── server.ts              # Main server file
├── public/
│   ├── index.html             # Chat UI
│   └── app.js                 # Frontend JavaScript
├── dist/                      # Compiled JavaScript (generated)
├── .env                       # Environment variables (create from .env.example)
├── .env.example               # Environment variables template
├── tsconfig.json              # TypeScript configuration
└── package.json               # Project dependencies
```

## Architecture

### Provider System

Syzychat uses a provider-based architecture:

1. **ChatProvider Interface**: Defines the contract that all providers must implement
2. **ProviderManager**: Manages multiple providers and routes requests to the appropriate one
3. **Built-in Providers**: OpenRouter provider is included out of the box
4. **Custom Providers**: Easily add your own providers by implementing the interface

### Request Flow

1. User selects a model and sends a message from the UI
2. Frontend sends POST request to `/api/chat` with messages and model
3. ProviderManager finds the appropriate provider for the model
4. Provider processes the request and returns a response
5. Response is sent back to the frontend and displayed

## License

ISC

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
