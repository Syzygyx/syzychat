import axios from 'axios';
import { ChatProvider } from '../types/provider';
import { Message, ChatResponse, ModelInfo } from '../types/chat';

export class OpenRouterProvider implements ChatProvider {
  name = 'OpenRouter';
  private apiKey: string;
  private baseUrl = 'https://openrouter.ai/api/v1';

  // Common OpenRouter models - can be extended
  private models: ModelInfo[] = [
    {
      id: 'gpt-oss-120b:free',
      name: 'GPT-OSS 120B (Free)',
      provider: 'OpenRouter',
      description: 'Free tier model with 120B parameters'
    },
    {
      id: 'openai/gpt-3.5-turbo',
      name: 'GPT-3.5 Turbo',
      provider: 'OpenRouter',
      description: 'OpenAI GPT-3.5 Turbo via OpenRouter'
    },
    {
      id: 'openai/gpt-4',
      name: 'GPT-4',
      provider: 'OpenRouter',
      description: 'OpenAI GPT-4 via OpenRouter'
    },
    {
      id: 'anthropic/claude-2',
      name: 'Claude 2',
      provider: 'OpenRouter',
      description: 'Anthropic Claude 2 via OpenRouter'
    },
    {
      id: 'meta-llama/llama-3-70b-instruct',
      name: 'Llama 3 70B Instruct',
      provider: 'OpenRouter',
      description: 'Meta Llama 3 70B Instruct via OpenRouter'
    }
  ];

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async chat(messages: Message[], model: string): Promise<ChatResponse> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/chat/completions`,
        {
          model,
          messages,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://github.com/Syzygyx/syzychat',
            'X-Title': 'Syzychat'
          }
        }
      );

      const assistantMessage: Message = {
        role: 'assistant',
        content: response.data.choices[0].message.content
      };

      return {
        message: assistantMessage,
        model
      };
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        throw new Error(`OpenRouter API error: ${error.response?.data?.error?.message || error.message}`);
      }
      throw error;
    }
  }

  async getAvailableModels(): Promise<ModelInfo[]> {
    return this.models;
  }

  supportsModel(modelId: string): boolean {
    return this.models.some(m => m.id === modelId);
  }
}
