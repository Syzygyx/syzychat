/**
 * Example Custom Provider
 * 
 * This is an example implementation showing how to create a custom chat provider.
 * You can use this as a template to integrate your own AI services.
 */

import { ChatProvider } from '../types/provider';
import { Message, ChatResponse, ModelInfo } from '../types/chat';

export class ExampleCustomProvider implements ChatProvider {
  name = 'ExampleCustomProvider';

  // Define the models your provider supports
  private models: ModelInfo[] = [
    {
      id: 'custom-model-1',
      name: 'Custom Model 1',
      provider: 'ExampleCustomProvider',
      description: 'Example custom model - replace with your actual model'
    },
    {
      id: 'custom-model-2',
      name: 'Custom Model 2',
      provider: 'ExampleCustomProvider',
      description: 'Another example custom model'
    }
  ];

  constructor() {
    // Initialize your provider here
    // e.g., load API keys, configure endpoints, etc.
  }

  /**
   * Main chat method - implement your chat logic here
   */
  async chat(messages: Message[], model: string): Promise<ChatResponse> {
    try {
      // Example: Call your custom AI service API
      // const response = await yourAPIClient.chat({
      //   messages,
      //   model,
      //   // other parameters
      // });

      // For demonstration purposes, return a mock response
      const mockResponse: Message = {
        role: 'assistant',
        content: `This is a response from ${this.name} using model ${model}. Replace this with actual API calls to your service.`
      };

      return {
        message: mockResponse,
        model
      };
    } catch (error: any) {
      throw new Error(`${this.name} error: ${error.message}`);
    }
  }

  /**
   * Return the list of models your provider supports
   */
  async getAvailableModels(): Promise<ModelInfo[]> {
    return this.models;
  }

  /**
   * Check if a given model ID is supported by this provider
   */
  supportsModel(modelId: string): boolean {
    return this.models.some(m => m.id === modelId);
  }
}

/**
 * To use this custom provider:
 * 
 * 1. Implement the chat() method with your actual API integration
 * 2. Update getAvailableModels() with your actual models
 * 3. Register the provider in src/server.ts:
 * 
 *    import { ExampleCustomProvider } from './providers/example-custom-provider';
 *    
 *    const customProvider = new ExampleCustomProvider();
 *    providerManager.registerProvider(customProvider);
 * 
 * 4. Your models will automatically appear in the UI model selector!
 */
