import { ChatProvider } from '../types/provider';
import { Message, ChatResponse, ModelInfo } from '../types/chat';

export class ProviderManager {
  private providers: Map<string, ChatProvider> = new Map();
  private defaultModel: string;

  constructor(defaultModel: string) {
    this.defaultModel = defaultModel;
  }

  /**
   * Register a chat provider
   * @param provider - The provider to register
   */
  registerProvider(provider: ChatProvider): void {
    this.providers.set(provider.name, provider);
  }

  /**
   * Get all available models from all registered providers
   * @returns Promise resolving to an array of all available models
   */
  async getAllModels(): Promise<ModelInfo[]> {
    const allModels: ModelInfo[] = [];
    
    for (const provider of this.providers.values()) {
      const models = await provider.getAvailableModels();
      allModels.push(...models);
    }

    return allModels;
  }

  /**
   * Send a chat request using the appropriate provider
   * @param messages - Array of messages in the conversation
   * @param model - The model to use (defaults to defaultModel if not specified)
   * @returns Promise resolving to the chat response
   */
  async chat(messages: Message[], model?: string): Promise<ChatResponse> {
    const targetModel = model || this.defaultModel;

    // Find the provider that supports this model
    for (const provider of this.providers.values()) {
      if (provider.supportsModel(targetModel)) {
        return await provider.chat(messages, targetModel);
      }
    }

    throw new Error(`No provider found for model: ${targetModel}`);
  }

  /**
   * Get the default model
   * @returns The default model ID
   */
  getDefaultModel(): string {
    return this.defaultModel;
  }

  /**
   * Set the default model
   * @param model - The new default model ID
   */
  setDefaultModel(model: string): void {
    this.defaultModel = model;
  }
}
