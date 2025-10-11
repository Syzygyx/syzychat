/**
 * Syzychat Application - Client-side JavaScript
 */

// Initialize Mermaid
if (typeof mermaid !== 'undefined') {
  mermaid.initialize({ startOnLoad: true, theme: 'default' });
}

class SyzychatApp {
  constructor() {
    this.messages = [];
    this.currentSchematic = null;
    this.goldenLayout = null;
    this.init();
  }

  init() {
    console.log('Initializing Syzychat...');
    
    // Initialize Golden Layout
    this.initGoldenLayout();
    
    // Wait for layout to be ready, then set up event listeners
    setTimeout(() => {
      this.setupEventListeners();
      this.showWelcomeMessage();
    }, 500);
  }

  initGoldenLayout() {
    const config = {
      content: [{
        type: 'row',
        content: [{
          type: 'column',
          width: 60,
          content: [{
            type: 'component',
            componentName: 'chat',
            componentState: { label: 'Chat' },
            title: '💬 Chat'
          }]
        }, {
          type: 'column',
          width: 40,
          content: [{
            type: 'component',
            componentName: 'help',
            componentState: { label: 'Help' },
            title: '❓ Help',
            height: 40
          }, {
            type: 'component',
            componentName: 'schematic',
            componentState: { label: 'Schematic' },
            title: '🔌 Schematic View',
            height: 60
          }]
        }]
      }]
    };

    try {
      // Use the simple initialization approach
      const container = document.getElementById('golden-layout-container');
      
      // Create a simple layout without Golden Layout for now
      this.createSimpleLayout(container);
      
    } catch (error) {
      console.error('Golden Layout initialization failed:', error);
      console.log('Using fallback layout...');
      this.createSimpleLayout(document.getElementById('golden-layout-container'));
    }
  }

  createSimpleLayout(container) {
    container.innerHTML = `
      <div style="display: flex; height: 100%; gap: 10px; padding: 10px;">
        <div style="flex: 60%; display: flex; flex-direction: column; background: white; border-radius: 8px; overflow: hidden;">
          <div style="padding: 10px; background: #f5f5f5; border-bottom: 1px solid #e0e0e0; font-weight: 600; color: #667eea;">
            💬 Chat
          </div>
          <div id="chat-component" style="flex: 1; display: flex; flex-direction: column;">
            ${document.getElementById('chat-template').innerHTML}
          </div>
        </div>
        <div style="flex: 40%; display: flex; flex-direction: column; gap: 10px;">
          <div style="flex: 40%; background: white; border-radius: 8px; overflow: auto;">
            <div style="padding: 10px; background: #f5f5f5; border-bottom: 1px solid #e0e0e0; font-weight: 600; color: #667eea;">
              ❓ Help
            </div>
            <div id="help-component">
              ${document.getElementById('help-template').innerHTML}
            </div>
          </div>
          <div style="flex: 60%; background: white; border-radius: 8px; overflow: hidden;">
            <div style="padding: 10px; background: #f5f5f5; border-bottom: 1px solid #e0e0e0; font-weight: 600; color: #667eea;">
              🔌 Schematic View
            </div>
            <div id="schematic-component" style="flex: 1; overflow: auto;">
              ${document.getElementById('schematic-template').innerHTML}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  setupEventListeners() {
    const sendButton = document.getElementById('send-button');
    const messageInput = document.getElementById('message-input');
    
    if (sendButton) {
      sendButton.addEventListener('click', () => this.sendMessage());
    }
    
    if (messageInput) {
      messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.sendMessage();
        }
      });
    }

    // Schematic toolbar buttons
    const zoomInBtn = document.getElementById('zoom-in');
    const zoomOutBtn = document.getElementById('zoom-out');
    const resetZoomBtn = document.getElementById('reset-zoom');
    
    if (zoomInBtn) zoomInBtn.addEventListener('click', () => this.zoomSchematic(1.2));
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => this.zoomSchematic(0.8));
    if (resetZoomBtn) resetZoomBtn.addEventListener('click', () => this.resetZoom());
  }

  showWelcomeMessage() {
    const welcomeMessage = {
      id: 'welcome',
      html: `
        <div class="message message-system message-text" data-id="welcome">
          <div class="message-content">
            <strong>Welcome to Syzychat! 🔌</strong><br><br>
            I can help you generate electronic schematics. Try these commands:<br>
            • "Generate a schematic to connect ESP32 to ELM327"<br>
            • "Show me an LED circuit"<br>
            • "Create an Arduino sensor circuit"<br>
            • Type "help" for more information
          </div>
          <div class="message-time">${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
        </div>
      `
    };
    
    this.appendMessage(welcomeMessage);
  }

  async sendMessage() {
    const input = document.getElementById('message-input');
    const content = input.value.trim();
    
    if (!content) return;
    
    // Clear input
    input.value = '';
    
    try {
      const response = await fetch('/api/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ content })
      });
      
      if (!response.ok) {
        throw new Error('Failed to send message');
      }
      
      const data = await response.json();
      
      // Append messages to chat
      data.messages.forEach(msg => this.appendMessage(msg));
      
      // If any message contains a schematic, update schematic view
      const schematicMessage = data.messages.find(msg => 
        msg.html.includes('message-schematic')
      );
      
      if (schematicMessage) {
        this.updateSchematicView(schematicMessage);
      }
      
      // Reinitialize Mermaid for any new diagrams
      if (typeof mermaid !== 'undefined') {
        mermaid.init(undefined, document.querySelectorAll('.mermaid:not([data-processed])'));
      }
      
    } catch (error) {
      console.error('Error sending message:', error);
      this.showError('Failed to send message. Please try again.');
    }
  }

  appendMessage(message) {
    const container = document.getElementById('messages-container');
    if (!container) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.innerHTML = message.html;
    container.appendChild(messageDiv.firstElementChild);
    
    // Scroll to bottom
    container.scrollTop = container.scrollHeight;
  }

  updateSchematicView(message) {
    const schematicView = document.getElementById('schematic-view');
    if (!schematicView) return;
    
    // Extract SVG from message HTML
    const parser = new DOMParser();
    const doc = parser.parseFromString(message.html, 'text/html');
    const svg = doc.querySelector('svg');
    
    if (svg) {
      schematicView.innerHTML = svg.outerHTML;
      this.currentSchematic = svg.outerHTML;
    }
  }

  zoomSchematic(factor) {
    const schematicView = document.getElementById('schematic-view');
    if (!schematicView) return;
    
    const svg = schematicView.querySelector('svg');
    if (!svg) return;
    
    const currentWidth = svg.getAttribute('width') || 800;
    const currentHeight = svg.getAttribute('height') || 600;
    
    const newWidth = parseFloat(currentWidth) * factor;
    const newHeight = parseFloat(currentHeight) * factor;
    
    svg.setAttribute('width', newWidth);
    svg.setAttribute('height', newHeight);
  }

  resetZoom() {
    const schematicView = document.getElementById('schematic-view');
    if (!schematicView || !this.currentSchematic) return;
    
    schematicView.innerHTML = this.currentSchematic;
  }

  showError(message) {
    const errorMessage = {
      id: `error-${Date.now()}`,
      html: `
        <div class="message message-system message-text" data-id="error">
          <div class="message-content" style="color: #d32f2f;">
            <strong>Error:</strong> ${message}
          </div>
          <div class="message-time">${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
        </div>
      `
    };
    
    this.appendMessage(errorMessage);
  }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new SyzychatApp());
} else {
  new SyzychatApp();
}
