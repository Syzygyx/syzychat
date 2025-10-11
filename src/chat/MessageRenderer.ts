/**
 * MessageRenderer - Renders different types of messages (text, markdown, mermaid, schematics)
 */

import { SchematicGenerator, SchematicRequest } from '../schematic/SchematicGenerator';

export enum MessageType {
  TEXT = 'text',
  MARKDOWN = 'markdown',
  MERMAID = 'mermaid',
  SCHEMATIC = 'schematic',
  HTML = 'html'
}

export interface Message {
  id: string;
  type: MessageType;
  content: string;
  timestamp: Date;
  sender: 'user' | 'system';
}

export class MessageRenderer {
  private schematicGenerator: SchematicGenerator;

  constructor() {
    this.schematicGenerator = new SchematicGenerator();
  }

  /**
   * Render a message based on its type
   */
  render(message: Message): string {
    switch (message.type) {
      case MessageType.TEXT:
        return this.renderText(message);
      case MessageType.MARKDOWN:
        return this.renderMarkdown(message);
      case MessageType.MERMAID:
        return this.renderMermaid(message);
      case MessageType.SCHEMATIC:
        return this.renderSchematic(message);
      case MessageType.HTML:
        return this.renderHTML(message);
      default:
        return this.renderText(message);
    }
  }

  /**
   * Detect message type from content
   */
  detectType(content: string): MessageType {
    const lowerContent = content.toLowerCase();
    
    if (lowerContent.includes('schematic') || 
        lowerContent.includes('circuit') ||
        lowerContent.includes('connect') && (lowerContent.includes('esp32') || lowerContent.includes('arduino'))) {
      return MessageType.SCHEMATIC;
    }
    
    if (content.startsWith('```mermaid')) {
      return MessageType.MERMAID;
    }
    
    if (content.includes('```') || content.includes('#') || content.includes('**')) {
      return MessageType.MARKDOWN;
    }
    
    if (content.startsWith('<') && content.includes('>')) {
      return MessageType.HTML;
    }
    
    return MessageType.TEXT;
  }

  /**
   * Render plain text
   */
  private renderText(message: Message): string {
    const escapedContent = this.escapeHtml(message.content);
    return `<div class="message message-${message.sender} message-text" data-id="${message.id}">
              <div class="message-content">${escapedContent}</div>
              <div class="message-time">${this.formatTime(message.timestamp)}</div>
            </div>`;
  }

  /**
   * Render markdown
   */
  private renderMarkdown(message: Message): string {
    // In a real implementation, this would use the marked library
    const htmlContent = this.simpleMarkdownToHTML(message.content);
    return `<div class="message message-${message.sender} message-markdown" data-id="${message.id}">
              <div class="message-content markdown-content">${htmlContent}</div>
              <div class="message-time">${this.formatTime(message.timestamp)}</div>
            </div>`;
  }

  /**
   * Render mermaid diagram
   */
  private renderMermaid(message: Message): string {
    const mermaidCode = message.content.replace(/```mermaid\n?/g, '').replace(/```/g, '');
    return `<div class="message message-${message.sender} message-mermaid" data-id="${message.id}">
              <div class="message-content mermaid-content">
                <div class="mermaid">${mermaidCode}</div>
              </div>
              <div class="message-time">${this.formatTime(message.timestamp)}</div>
            </div>`;
  }

  /**
   * Render schematic
   */
  private renderSchematic(message: Message): string {
    const request: SchematicRequest = {
      description: message.content
    };
    
    const svg = this.schematicGenerator.generateFromRequest(request);
    
    return `<div class="message message-${message.sender} message-schematic" data-id="${message.id}">
              <div class="message-content schematic-content">
                <div class="schematic-wrapper">${svg}</div>
              </div>
              <div class="message-time">${this.formatTime(message.timestamp)}</div>
            </div>`;
  }

  /**
   * Render HTML
   */
  private renderHTML(message: Message): string {
    return `<div class="message message-${message.sender} message-html" data-id="${message.id}">
              <div class="message-content html-content">${message.content}</div>
              <div class="message-time">${this.formatTime(message.timestamp)}</div>
            </div>`;
  }

  /**
   * Simple markdown to HTML converter
   */
  private simpleMarkdownToHTML(markdown: string): string {
    let html = markdown;
    
    // Headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Italic
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Code blocks
    html = html.replace(/```(.*?)```/gs, '<pre><code>$1</code></pre>');
    
    // Inline code
    html = html.replace(/`(.*?)`/g, '<code>$1</code>');
    
    // Links
    html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>');
    
    // Line breaks
    html = html.replace(/\n/g, '<br>');
    
    return html;
  }

  /**
   * Escape HTML special characters
   */
  private escapeHtml(text: string): string {
    const map: { [key: string]: string } = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }

  /**
   * Format timestamp
   */
  private formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
