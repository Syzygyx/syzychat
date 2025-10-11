export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatRequest {
  messages: Message[];
  model?: string;
}

export interface ChatResponse {
  message: Message;
  model: string;
}

export interface ModelInfo {
  id: string;
  name: string;
  provider: string;
  description?: string;
}
