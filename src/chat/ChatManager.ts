/**
 * ChatManager - Manages chat messages and interactions
 */

import { Message, MessageType, MessageRenderer } from './MessageRenderer';

export class ChatManager {
  private messages: Message[];
  private renderer: MessageRenderer;
  private messageIdCounter: number;

  constructor() {
    this.messages = [];
    this.renderer = new MessageRenderer();
    this.messageIdCounter = 0;
  }

  /**
   * Add a new message
   */
  addMessage(content: string, sender: 'user' | 'system' = 'user', type?: MessageType): Message {
    const detectedType = type || this.renderer.detectType(content);
    
    const message: Message = {
      id: `msg-${this.messageIdCounter++}`,
      type: detectedType,
      content: content,
      timestamp: new Date(),
      sender: sender
    };
    
    this.messages.push(message);
    return message;
  }

  /**
   * Get all messages
   */
  getMessages(): Message[] {
    return [...this.messages];
  }

  /**
   * Get message by ID
   */
  getMessage(id: string): Message | undefined {
    return this.messages.find(m => m.id === id);
  }

  /**
   * Render a message
   */
  renderMessage(message: Message): string {
    return this.renderer.render(message);
  }

  /**
   * Render all messages
   */
  renderAllMessages(): string {
    return this.messages.map(m => this.renderMessage(m)).join('');
  }

  /**
   * Clear all messages
   */
  clear(): void {
    this.messages = [];
    this.messageIdCounter = 0;
  }

  /**
   * Process user input and generate appropriate response
   */
  processInput(input: string): Message[] {
    const userMessage = this.addMessage(input, 'user');
    const responses: Message[] = [userMessage];
    
    const lowerInput = input.toLowerCase();
    
    // Check if it's a schematic request
    if (lowerInput.includes('schematic') || lowerInput.includes('circuit') || lowerInput.includes('generate')) {
      const systemMessage = this.addMessage(input, 'system', MessageType.SCHEMATIC);
      responses.push(systemMessage);
    } else if (lowerInput.includes('help')) {
      const helpText = `**Available Commands:**
      
- Generate schematics by asking "Generate a schematic to connect ESP32 to ELM327"
- Create LED circuits: "Show me an LED circuit"
- Arduino projects: "Create an Arduino sensor circuit"
- Markdown support: Use **bold**, *italic*, \`code\`
- Mermaid diagrams: Start with \`\`\`mermaid`;
      
      const systemMessage = this.addMessage(helpText, 'system', MessageType.MARKDOWN);
      responses.push(systemMessage);
    } else {
      const systemMessage = this.addMessage(
        `I received your message: "${input}". Try asking me to generate a schematic or type "help" for more options.`,
        'system'
      );
      responses.push(systemMessage);
    }
    
    return responses;
  }
}
