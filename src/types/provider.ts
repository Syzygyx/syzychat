import { Message, ChatResponse, ModelInfo } from './chat';

/**
 * Interface for chat providers
 * Implement this interface to add custom chat providers to syzychat
 */
export interface ChatProvider {
  /**
   * The name of the provider
   */
  name: string;

  /**
   * Send a chat request to the provider
   * @param messages - Array of messages in the conversation
   * @param model - The model to use (provider-specific)
   * @returns Promise resolving to the chat response
   */
  chat(messages: Message[], model: string): Promise<ChatResponse>;

  /**
   * Get available models from this provider
   * @returns Promise resolving to an array of available models
   */
  getAvailableModels(): Promise<ModelInfo[]>;

  /**
   * Validate if a model ID is supported by this provider
   * @param modelId - The model ID to validate
   * @returns true if the model is supported
   */
  supportsModel(modelId: string): boolean;
}
