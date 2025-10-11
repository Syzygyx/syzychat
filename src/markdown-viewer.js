import { marked } from 'marked';

export class MarkdownViewer {
  constructor(container, state) {
    this.container = container;
    this.state = state;
    
    // Configure marked options for better rendering
    marked.setOptions({
      breaks: true,
      gfm: true,
      headerIds: true,
      mangle: false
    });
    
    this.render();
  }

  render() {
    try {
      const htmlContent = marked.parse(this.state.content || '');
      
      this.container.innerHTML = `
        <div class="markdown-viewer">
          <div class="markdown-content">
            ${htmlContent}
          </div>
        </div>
      `;
    } catch (error) {
      console.error('Error rendering markdown:', error);
      this.container.innerHTML = `
        <div class="markdown-viewer">
          <div class="error">Error rendering markdown: ${error.message}</div>
        </div>
      `;
    }
  }
}
