# Adding Custom Chat Providers to Syzychat

This guide explains how to integrate your own chat providers into Syzychat.

## Overview

Syzychat uses a provider-based architecture that makes it easy to add support for any chat API. Whether you want to integrate with Claude, local LLMs, or your own custom AI service, you just need to implement the `ChatProvider` interface.

## Quick Start

### Step 1: Create Your Provider Class

Create a new file in `src/providers/` directory (e.g., `src/providers/my-provider.ts`):

```typescript
import { ChatProvider } from '../types/provider';
import { Message, ChatResponse, ModelInfo } from '../types/chat';

export class MyCustomProvider implements ChatProvider {
  name = 'MyProvider';
  
  constructor(apiKey: string) {
    // Initialize with your API key or configuration
  }

  async chat(messages: Message[], model: string): Promise<ChatResponse> {
    // Implement your chat logic here
  }

  async getAvailableModels(): Promise<ModelInfo[]> {
    // Return your available models
  }

  supportsModel(modelId: string): boolean {
    // Check if model is supported
  }
}
```

### Step 2: Register Your Provider

Edit `src/server.ts` and register your provider:

```typescript
import { MyCustomProvider } from './providers/my-provider';

// After creating providerManager
const myProvider = new MyCustomProvider(process.env.MY_API_KEY || '');
providerManager.registerProvider(myProvider);
```

### Step 3: Build and Run

```bash
npm run build
npm start
```

Your models will automatically appear in the UI!

## Detailed Implementation Guide

### The ChatProvider Interface

```typescript
interface ChatProvider {
  name: string;
  chat(messages: Message[], model: string): Promise<ChatResponse>;
  getAvailableModels(): Promise<ModelInfo[]>;
  supportsModel(modelId: string): boolean;
}
```

### Method Details

#### `name: string`

A unique name for your provider (e.g., "OpenAI", "Anthropic", "LocalLLM").

#### `chat(messages: Message[], model: string): Promise<ChatResponse>`

The main method that processes chat requests.

**Parameters:**
- `messages`: Array of conversation messages with roles ('user', 'assistant', 'system') and content
- `model`: The model ID to use

**Returns:**
- Promise resolving to `ChatResponse` containing the assistant's message and the model used

**Example implementation:**

```typescript
async chat(messages: Message[], model: string): Promise<ChatResponse> {
  try {
    // Call your API
    const response = await fetch('https://your-api.com/chat', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages,
        model,
      }),
    });

    const data = await response.json();

    // Transform to ChatResponse format
    return {
      message: {
        role: 'assistant',
        content: data.response,
      },
      model,
    };
  } catch (error: any) {
    throw new Error(`API error: ${error.message}`);
  }
}
```

#### `getAvailableModels(): Promise<ModelInfo[]>`

Returns the list of models your provider supports.

**Example:**

```typescript
async getAvailableModels(): Promise<ModelInfo[]> {
  return [
    {
      id: 'my-model-v1',
      name: 'My Model v1',
      provider: this.name,
      description: 'Fast and efficient model'
    },
    {
      id: 'my-model-v2',
      name: 'My Model v2',
      provider: this.name,
      description: 'Advanced model with better accuracy'
    }
  ];
}
```

#### `supportsModel(modelId: string): boolean`

Checks if a given model ID is supported by this provider.

**Example:**

```typescript
supportsModel(modelId: string): boolean {
  const supportedIds = ['my-model-v1', 'my-model-v2'];
  return supportedIds.includes(modelId);
}
```

## Complete Example: Anthropic Provider

Here's a complete example implementing a provider for Anthropic's Claude:

```typescript
import axios from 'axios';
import { ChatProvider } from '../types/provider';
import { Message, ChatResponse, ModelInfo } from '../types/chat';

export class AnthropicProvider implements ChatProvider {
  name = 'Anthropic';
  private apiKey: string;
  private baseUrl = 'https://api.anthropic.com/v1';

  private models: ModelInfo[] = [
    {
      id: 'claude-3-opus-20240229',
      name: 'Claude 3 Opus',
      provider: 'Anthropic',
      description: 'Most powerful Claude model'
    },
    {
      id: 'claude-3-sonnet-20240229',
      name: 'Claude 3 Sonnet',
      provider: 'Anthropic',
      description: 'Balanced performance and speed'
    }
  ];

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async chat(messages: Message[], model: string): Promise<ChatResponse> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/messages`,
        {
          model,
          max_tokens: 1024,
          messages: messages.map(m => ({
            role: m.role === 'system' ? 'user' : m.role,
            content: m.content
          }))
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01',
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        message: {
          role: 'assistant',
          content: response.data.content[0].text
        },
        model
      };
    } catch (error: any) {
      throw new Error(`Anthropic API error: ${error.message}`);
    }
  }

  async getAvailableModels(): Promise<ModelInfo[]> {
    return this.models;
  }

  supportsModel(modelId: string): boolean {
    return this.models.some(m => m.id === modelId);
  }
}
```

Then in `src/server.ts`:

```typescript
import { AnthropicProvider } from './providers/anthropic';

const anthropicApiKey = process.env.ANTHROPIC_API_KEY || '';
if (anthropicApiKey) {
  const anthropicProvider = new AnthropicProvider(anthropicApiKey);
  providerManager.registerProvider(anthropicProvider);
}
```

## Testing Your Provider

1. **Build the project:**
   ```bash
   npm run build
   ```

2. **Start the server:**
   ```bash
   npm start
   ```

3. **Check the models endpoint:**
   ```bash
   curl http://localhost:3000/api/models
   ```
   
   Your models should appear in the response.

4. **Test in the UI:**
   - Open http://localhost:3000
   - Your models should appear in the dropdown
   - Select your model and send a test message

## Best Practices

### 1. Error Handling

Always wrap API calls in try-catch blocks and provide clear error messages:

```typescript
async chat(messages: Message[], model: string): Promise<ChatResponse> {
  try {
    // API call
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error('Invalid API key');
    }
    throw new Error(`${this.name} error: ${error.message}`);
  }
}
```

### 2. Environment Variables

Store API keys and configuration in environment variables:

```typescript
const provider = new MyProvider(process.env.MY_API_KEY || '');
```

Add to `.env`:
```
MY_API_KEY=your_api_key_here
```

### 3. Rate Limiting

Consider implementing rate limiting or retry logic:

```typescript
async chat(messages: Message[], model: string): Promise<ChatResponse> {
  let retries = 3;
  while (retries > 0) {
    try {
      return await this.callAPI(messages, model);
    } catch (error: any) {
      if (error.response?.status === 429 && retries > 0) {
        retries--;
        await this.delay(1000);
        continue;
      }
      throw error;
    }
  }
}
```

### 4. Model Validation

Validate that the requested model is supported:

```typescript
async chat(messages: Message[], model: string): Promise<ChatResponse> {
  if (!this.supportsModel(model)) {
    throw new Error(`Model ${model} is not supported by ${this.name}`);
  }
  // Continue with API call
}
```

## Advanced Features

### Dynamic Model Loading

Load models dynamically from your API:

```typescript
async getAvailableModels(): Promise<ModelInfo[]> {
  try {
    const response = await fetch('https://your-api.com/models');
    const models = await response.json();
    
    return models.map(m => ({
      id: m.id,
      name: m.name,
      provider: this.name,
      description: m.description
    }));
  } catch (error) {
    // Fall back to static list
    return this.staticModels;
  }
}
```

### Streaming Responses

For real-time streaming responses, you can extend the interface:

```typescript
// Note: Base interface doesn't support streaming yet
// This is a future enhancement opportunity
async chatStream(messages: Message[], model: string): AsyncGenerator<string> {
  // Implementation for streaming
}
```

### Context Management

Handle system messages and context:

```typescript
async chat(messages: Message[], model: string): Promise<ChatResponse> {
  // Separate system messages from conversation
  const systemMessages = messages.filter(m => m.role === 'system');
  const conversationMessages = messages.filter(m => m.role !== 'system');
  
  // Format according to your API requirements
  const formatted = {
    system: systemMessages.map(m => m.content).join('\n'),
    messages: conversationMessages
  };
  
  // Make API call with formatted data
}
```

## Troubleshooting

### Provider not appearing in UI

1. Check that you registered the provider in `src/server.ts`
2. Verify the provider is constructed (check environment variables)
3. Check server logs for errors
4. Ensure `getAvailableModels()` returns at least one model

### API errors

1. Verify API key is correct in `.env`
2. Check API endpoint URLs
3. Review request/response format matches API requirements
4. Check rate limits and quotas

### Model selection not working

1. Ensure `supportsModel()` returns true for your model IDs
2. Verify model IDs match exactly between `getAvailableModels()` and API calls
3. Check browser console for JavaScript errors

## Examples Repository

See `src/providers/example-custom-provider.ts` for a complete template.

## Contributing

If you create a provider for a popular service, consider contributing it back to the project!

## Support

For questions or issues, please open a GitHub issue or discussion.
