/**
 * SyzyChat Widget - Popup Chat Widget
 * 
 * A lightweight, embeddable chat widget that can be added to any website.
 * Features:
 * - Popup chat interface
 * - OpenRouter AI integration
 * - Mermaid diagram support
 * - Molecular structure visualization (SMILES, InChI, formulas)
 * - Dark mode
 * - Responsive design
 */

(function() {
    'use strict';
    
    // Configuration
    const CONFIG = {
        apiKey: null, // Will be set by user
        backendUrl: 'https://2lurvblan5n56lvcltmojtzp4a0qvphu.lambda-url.us-east-1.on.aws',
        position: 'bottom-right', // bottom-right, bottom-left, top-right, top-left
        theme: 'dark', // dark, light
        title: 'SyzyChat',
        placeholder: 'Type your message here...',
        welcomeMessage: 'Hello! How can I help you today?',
        showWelcomeMessage: true,
        contextAware: true, // Enable context awareness
        includePageContent: true, // Include page content in context
        includeHighlightedText: true, // Include highlighted text in context
        maxContextLength: 2000 // Maximum characters of context to include
    };
    
    // Widget state
    let isOpen = false;
    let isInitialized = false;
    let widgetContainer = null;
    let chatContainer = null;
    let messagesContainer = null;
    let inputElement = null;
    let conversationHistory = [];
    let conversationId = null;
    let lastContextUpdate = 0;
    let cachedContext = null;
    let visualViewport = null;
    let isIOS = false;
    
    // Initialize the widget
    function init(options = {}) {
        if (isInitialized) return;
        
        // Detect iOS
        isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
        
        // Merge user options with default config
        Object.assign(CONFIG, options);
        
        // Create widget HTML
        createWidget();
        
        // Add event listeners
        setupEventListeners();
        
        // Setup viewport listeners for iOS
        setupViewportListeners();
        
        isInitialized = true;
        console.log('SyzyChat Widget initialized');
    }
    
    // Get highlighted text from the page
    function getHighlightedText() {
        const selection = window.getSelection();
        if (selection.rangeCount > 0) {
            const text = selection.toString().trim();
            if (text.length > 0) {
                return text;
            }
        }
        return null;
    }
    
    // Get page content for context
    function getPageContent() {
        // Get page title
        const title = document.title || '';
        
        // Get meta description
        const metaDesc = document.querySelector('meta[name="description"]');
        const description = metaDesc ? metaDesc.getAttribute('content') : '';
        
        // Get main content areas
        const mainContent = document.querySelector('main') || 
                           document.querySelector('article') || 
                           document.querySelector('.content') ||
                           document.querySelector('#content') ||
                           document.body;
        
        // Extract text content
        let content = '';
        if (mainContent) {
            // Remove script and style elements
            const clone = mainContent.cloneNode(true);
            const scripts = clone.querySelectorAll('script, style, nav, header, footer, .sidebar, .widget, #syzychat-widget');
            scripts.forEach(el => el.remove());
            
            content = clone.textContent || clone.innerText || '';
        }
        
        // Clean up content
        content = content
            .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
            .replace(/\n\s*\n/g, '\n') // Remove empty lines
            .trim();
        
        // Limit content length
        if (content.length > CONFIG.maxContextLength) {
            content = content.substring(0, CONFIG.maxContextLength) + '...';
        }
        
        return {
            title,
            description,
            content,
            url: window.location.href,
            timestamp: new Date().toISOString()
        };
    }
    
    // Get current page context
    function getPageContext() {
        const now = Date.now();
        
        // Return cached context if it's recent (less than 5 seconds old)
        if (cachedContext && (now - lastContextUpdate) < 5000) {
            return cachedContext;
        }
        
        const context = {
            page: CONFIG.includePageContent ? getPageContent() : null,
            highlighted: CONFIG.includeHighlightedText ? getHighlightedText() : null
        };
        
        // Cache the context
        cachedContext = context;
        lastContextUpdate = now;
        
        return context;
    }
    
    // Format context for AI
    function formatContextForAI(context) {
        let contextText = '';
        
        if (context.page) {
            contextText += `Current Page Context:\n`;
            contextText += `Title: ${context.page.title}\n`;
            if (context.page.description) {
                contextText += `Description: ${context.page.description}\n`;
            }
            contextText += `URL: ${context.page.url}\n`;
            if (context.page.content) {
                contextText += `Content: ${context.page.content}\n`;
            }
            contextText += '\n';
        }
        
        if (context.highlighted) {
            contextText += `Highlighted Text: "${context.highlighted}"\n\n`;
        }
        
        return contextText;
    }
    
    // Update context indicator in the UI
    function updateContextIndicator() {
        if (!CONFIG.contextAware) return;
        
        const indicator = document.getElementById('syzychat-context-indicator');
        if (!indicator) return;
        
        const context = getPageContext();
        const hasContext = context.page || context.highlighted;
        
        if (hasContext) {
            indicator.style.display = 'flex';
            
            // Update indicator text based on what context is available
            const contextText = indicator.querySelector('.syzychat-context-text');
            if (contextText) {
                if (context.highlighted) {
                    contextText.textContent = 'Highlighted text detected';
                    indicator.querySelector('.syzychat-context-icon').textContent = '✏️';
                } else if (context.page) {
                    contextText.textContent = 'Page context active';
                    indicator.querySelector('.syzychat-context-icon').textContent = '📄';
                }
            }
        } else {
            indicator.style.display = 'none';
        }
    }
    
    // Create the widget HTML structure
    function createWidget() {
        // Create main container
        widgetContainer = document.createElement('div');
        widgetContainer.id = 'syzychat-widget';
        widgetContainer.innerHTML = `
            <div class="syzychat-widget-container">
                <!-- Chat Toggle Button -->
                <div class="syzychat-toggle" id="syzychat-toggle">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                    <span class="syzychat-close" id="syzychat-close">×</span>
                </div>
                
                <!-- Chat Panel -->
                <div class="syzychat-panel" id="syzychat-panel">
                    <div class="syzychat-header" id="syzychat-header">
                        <div class="syzychat-header-content">
                            <h3>${CONFIG.title}</h3>
                            <div class="syzychat-context-indicator" id="syzychat-context-indicator" style="display: none;">
                                <span class="syzychat-context-icon">📄</span>
                                <span class="syzychat-context-text">Page context active</span>
                            </div>
                        </div>
                        <div class="syzychat-controls">
                            <button class="syzychat-minimize" id="syzychat-minimize">−</button>
                        </div>
                    </div>
                    <div class="syzychat-messages" id="syzychat-messages"></div>
                    <div class="syzychat-input-container">
                        <textarea 
                            class="syzychat-input" 
                            id="syzychat-input" 
                            placeholder="${CONFIG.contextAware ? 'Ask about this page or highlight text first...' : CONFIG.placeholder}"
                            rows="1"
                        ></textarea>
                        <button class="syzychat-send" id="syzychat-send">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="22" y1="2" x2="11" y2="13"></line>
                                <polygon points="22,2 15,22 11,13 2,9 22,2"></polygon>
                            </svg>
                        </button>
                    </div>
                    <!-- Resize handles -->
                    <div class="syzychat-resize-handle syzychat-resize-n" id="syzychat-resize-n"></div>
                    <div class="syzychat-resize-handle syzychat-resize-s" id="syzychat-resize-s"></div>
                    <div class="syzychat-resize-handle syzychat-resize-e" id="syzychat-resize-e"></div>
                    <div class="syzychat-resize-handle syzychat-resize-w" id="syzychat-resize-w"></div>
                    <div class="syzychat-resize-handle syzychat-resize-ne" id="syzychat-resize-ne"></div>
                    <div class="syzychat-resize-handle syzychat-resize-nw" id="syzychat-resize-nw"></div>
                    <div class="syzychat-resize-handle syzychat-resize-se" id="syzychat-resize-se"></div>
                    <div class="syzychat-resize-handle syzychat-resize-sw" id="syzychat-resize-sw"></div>
                </div>
            </div>
        `;
        
        // Add CSS
        addStyles();
        
        // Add to page
        document.body.appendChild(widgetContainer);
        
        // Get references to elements
        chatContainer = document.getElementById('syzychat-panel');
        messagesContainer = document.getElementById('syzychat-messages');
        inputElement = document.getElementById('syzychat-input');
        
        // Add welcome message
        if (CONFIG.showWelcomeMessage) {
            addMessage('assistant', CONFIG.welcomeMessage);
        }
    }
    
    // Add CSS styles
    function addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            #syzychat-widget {
                position: fixed;
                ${CONFIG.position.includes('right') ? 'right: 20px;' : 'left: 20px;'}
                ${CONFIG.position.includes('bottom') ? 'bottom: 20px;' : 'top: 20px;'}
                z-index: 10000;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                font-size: 14px;
            }
            
            .syzychat-widget-container {
                position: relative;
            }
            
            .syzychat-toggle {
                width: 60px;
                height: 60px;
                background: #4a9eff;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                transition: all 0.3s ease;
                color: white;
                position: relative;
            }
            
            .syzychat-toggle:hover {
                transform: scale(1.05);
                box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
            }
            
            .syzychat-close {
                position: absolute;
                top: -5px;
                right: -5px;
                width: 20px;
                height: 20px;
                background: #ff4757;
                border-radius: 50%;
                display: none;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                font-weight: bold;
                color: white;
                cursor: pointer;
            }
            
            .syzychat-panel {
                position: absolute;
                ${CONFIG.position.includes('right') ? 'right: 0;' : 'left: 0;'}
                ${CONFIG.position.includes('bottom') ? 'bottom: 70px;' : 'top: 70px;'}
                width: 350px;
                height: 500px;
                background: ${CONFIG.theme === 'dark' ? '#2d2d2d' : '#ffffff'};
                border-radius: 12px;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
                display: none;
                flex-direction: column;
                overflow: hidden;
                border: 1px solid ${CONFIG.theme === 'dark' ? '#444' : '#e0e0e0'};
            }
            
            .syzychat-panel.open {
                display: flex;
            }
            
            .syzychat-header {
                padding: 16px 20px;
                background: ${CONFIG.theme === 'dark' ? '#404040' : '#f8f9fa'};
                border-bottom: 1px solid ${CONFIG.theme === 'dark' ? '#555' : '#e0e0e0'};
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .syzychat-header-content {
                display: flex;
                flex-direction: column;
                gap: 4px;
            }
            
            .syzychat-context-indicator {
                display: flex;
                align-items: center;
                gap: 6px;
                font-size: 12px;
                color: ${CONFIG.theme === 'dark' ? '#888' : '#666'};
                background: ${CONFIG.theme === 'dark' ? '#333' : '#e8f4fd'};
                padding: 4px 8px;
                border-radius: 12px;
                border: 1px solid ${CONFIG.theme === 'dark' ? '#555' : '#b3d9ff'};
            }
            
            .syzychat-context-icon {
                font-size: 14px;
            }
            
            .syzychat-header h3 {
                margin: 0;
                font-size: 16px;
                font-weight: 600;
                color: ${CONFIG.theme === 'dark' ? '#e0e0e0' : '#333'};
            }
            
            .syzychat-minimize {
                background: none;
                border: none;
                font-size: 18px;
                cursor: pointer;
                color: ${CONFIG.theme === 'dark' ? '#e0e0e0' : '#666'};
                padding: 4px 8px;
                border-radius: 4px;
            }
            
            .syzychat-minimize:hover {
                background: ${CONFIG.theme === 'dark' ? '#555' : '#e0e0e0'};
            }
            
            .syzychat-messages {
                flex: 1;
                overflow-y: auto;
                overflow-x: hidden;
                padding: 16px;
                display: flex;
                flex-direction: column;
                gap: 12px;
                min-height: 0; /* Ensure flexbox properly constrains the messages area */
            }
            
            .syzychat-message {
                max-width: 80%;
                padding: 12px 16px;
                border-radius: 18px;
                word-wrap: break-word;
                line-height: 1.4;
            }
            
            .syzychat-message.user {
                background: #4a9eff;
                color: white;
                align-self: flex-end;
                margin-left: auto;
            }
            
            .syzychat-message.assistant {
                background: ${CONFIG.theme === 'dark' ? '#404040' : '#f0f0f0'};
                color: ${CONFIG.theme === 'dark' ? '#e0e0e0' : '#333'};
                align-self: flex-start;
            }
            
            .syzychat-input-container {
                padding: 16px;
                padding-bottom: calc(16px + env(safe-area-inset-bottom, 0px));
                background: ${CONFIG.theme === 'dark' ? '#404040' : '#f8f9fa'};
                border-top: 1px solid ${CONFIG.theme === 'dark' ? '#555' : '#e0e0e0'};
                display: flex;
                gap: 8px;
                align-items: flex-end;
                flex-shrink: 0;
                position: relative;
                z-index: 10; /* Ensure input container stays on top of messages */
            }
            
            /* iOS-specific: Add extra padding to prevent address bar occlusion */
            @supports (-webkit-touch-callout: none) {
                .syzychat-input-container {
                    padding-bottom: calc(28px + env(safe-area-inset-bottom, 0px));
                }
            }
            
            .syzychat-input {
                flex: 1;
                padding: 12px 16px;
                border: 1px solid ${CONFIG.theme === 'dark' ? '#555' : '#ddd'};
                border-radius: 20px;
                background: ${CONFIG.theme === 'dark' ? '#2d2d2d' : '#ffffff'};
                color: ${CONFIG.theme === 'dark' ? '#e0e0e0' : '#333'};
                font-size: 14px;
                resize: none;
                outline: none;
                max-height: 100px;
                min-height: 20px;
                font-family: inherit;
            }
            
            .syzychat-input:focus {
                border-color: #4a9eff;
                box-shadow: 0 0 0 2px rgba(74, 158, 255, 0.2);
            }
            
            .syzychat-send {
                width: 40px;
                height: 40px;
                background: #4a9eff;
                border: none;
                border-radius: 50%;
                color: white;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s ease;
            }
            
            .syzychat-send:hover {
                background: #6bb6ff;
                transform: scale(1.05);
            }
            
            .syzychat-send:disabled {
                background: #ccc;
                cursor: not-allowed;
                transform: none;
            }
            
            /* Mermaid diagram styles */
            .syzychat-message .mermaid {
                background: ${CONFIG.theme === 'dark' ? '#1a1a1a' : '#ffffff'};
                border: 1px solid ${CONFIG.theme === 'dark' ? '#444' : '#ddd'};
                border-radius: 8px;
                padding: 16px;
                margin: 8px 0;
                overflow-x: auto;
            }
            
            /* Loading animation */
            .syzychat-loading {
                display: inline-block;
                width: 20px;
                height: 20px;
                border: 2px solid #f3f3f3;
                border-top: 2px solid #4a9eff;
                border-radius: 50%;
                animation: spin 1s linear infinite;
            }
            
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
            
            /* Responsive design */
            @media (max-width: 768px) {
                .syzychat-panel {
                    width: calc(100vw - 32px);
                    height: calc(100vh - 120px - env(safe-area-inset-bottom, 0px));
                    max-width: none;
                    ${CONFIG.position.includes('right') ? 'right: max(16px, env(safe-area-inset-right, 0px));' : 'left: max(16px, env(safe-area-inset-left, 0px));'}
                    ${CONFIG.position.includes('bottom') ? 'bottom: calc(85px + env(safe-area-inset-bottom, 0px));' : 'top: calc(80px + env(safe-area-inset-top, 0px));'}
                }
                
                .syzychat-header {
                    padding: 12px 16px;
                }
                
                .syzychat-header h3 {
                    font-size: 14px;
                }
                
                .syzychat-context-indicator {
                    font-size: 11px;
                    padding: 3px 6px;
                }
                
                .syzychat-messages {
                    padding: 12px;
                    gap: 10px;
                }
                
                .syzychat-message {
                    max-width: 85%;
                    padding: 10px 14px;
                    font-size: 14px;
                }
                
                .syzychat-input-container {
                    padding: 12px;
                    padding-bottom: calc(20px + env(safe-area-inset-bottom, 0px));
                }
                
                /* iOS-specific: Additional padding for address bar */
                @supports (-webkit-touch-callout: none) {
                    .syzychat-input-container {
                        padding-bottom: calc(28px + env(safe-area-inset-bottom, 0px));
                    }
                }
                
                .syzychat-input {
                    font-size: 16px; /* Prevent zoom on iOS */
                    padding: 10px 14px;
                }
                
                .syzychat-send {
                    width: 44px;
                    height: 44px;
                    flex-shrink: 0;
                }
            }
            
            @media (max-width: 480px) {
                #syzychat-widget {
                    ${CONFIG.position.includes('right') ? 'right: max(12px, env(safe-area-inset-right, 0px));' : 'left: max(12px, env(safe-area-inset-left, 0px));'}
                    ${CONFIG.position.includes('bottom') ? 'bottom: max(12px, env(safe-area-inset-bottom, 0px));' : 'top: max(12px, env(safe-area-inset-top, 0px));'}
                }
                
                .syzychat-panel {
                    width: calc(100vw - 24px);
                    height: calc(100vh - 100px - env(safe-area-inset-bottom, 0px));
                    ${CONFIG.position.includes('right') ? 'right: max(12px, env(safe-area-inset-right, 0px));' : 'left: max(12px, env(safe-area-inset-left, 0px));'}
                    ${CONFIG.position.includes('bottom') ? 'bottom: calc(82px + env(safe-area-inset-bottom, 0px));' : 'top: calc(76px + env(safe-area-inset-top, 0px));'}
                }
                
                .syzychat-toggle {
                    width: 56px;
                    height: 56px;
                }
                
                .syzychat-header {
                    padding: 10px 12px;
                }
                
                .syzychat-messages {
                    padding: 10px;
                }
                
                .syzychat-message {
                    max-width: 90%;
                    padding: 8px 12px;
                }
                
                .syzychat-input-container {
                    padding: 10px;
                    padding-bottom: calc(18px + env(safe-area-inset-bottom, 0px));
                    gap: 6px;
                }
                
                /* iOS-specific: Additional padding for address bar */
                @supports (-webkit-touch-callout: none) {
                    .syzychat-input-container {
                        padding-bottom: calc(26px + env(safe-area-inset-bottom, 0px));
                    }
                }
            }
            
            @media (max-width: 360px) {
                .syzychat-panel {
                    width: calc(100vw - 16px);
                    height: calc(100vh - 90px - env(safe-area-inset-bottom, 0px));
                    ${CONFIG.position.includes('right') ? 'right: max(8px, env(safe-area-inset-right, 0px));' : 'left: max(8px, env(safe-area-inset-left, 0px));'}
                }
                
                .syzychat-header h3 {
                    font-size: 13px;
                }
                
                .syzychat-message {
                    font-size: 13px;
                }
            }
            
            /* Landscape orientation on mobile devices */
            @media (max-height: 500px) and (orientation: landscape) {
                .syzychat-panel {
                    height: calc(100vh - 70px - env(safe-area-inset-bottom, 0px));
                }
                
                .syzychat-input-container {
                    padding: 8px;
                    padding-bottom: calc(12px + env(safe-area-inset-bottom, 0px));
                }
                
                /* iOS-specific: Additional padding for address bar in landscape */
                @supports (-webkit-touch-callout: none) {
                    .syzychat-input-container {
                        padding-bottom: calc(20px + env(safe-area-inset-bottom, 0px));
                    }
                }
                
                .syzychat-messages {
                    padding: 8px;
                }
                
                .syzychat-header {
                    padding: 8px 12px;
                }
            }
            
            /* Raw Response Modal Styles */
            .syzychat-raw-modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.7);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10001;
                opacity: 0;
                transition: opacity 0.3s ease;
                padding: 20px;
                box-sizing: border-box;
            }
            
            .syzychat-raw-modal-overlay.show {
                opacity: 1;
            }
            
            .syzychat-raw-modal-content {
                background: ${CONFIG.theme === 'dark' ? '#2d2d2d' : '#ffffff'};
                border-radius: 12px;
                max-width: 600px;
                width: 100%;
                max-height: 80vh;
                display: flex;
                flex-direction: column;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
                transform: scale(0.9);
                transition: transform 0.3s ease;
            }
            
            .syzychat-raw-modal-overlay.show .syzychat-raw-modal-content {
                transform: scale(1);
            }
            
            .syzychat-raw-modal-header {
                padding: 20px;
                border-bottom: 1px solid ${CONFIG.theme === 'dark' ? '#404040' : '#e0e0e0'};
                display: flex;
                align-items: center;
                justify-content: space-between;
            }
            
            .syzychat-raw-modal-header h3 {
                margin: 0;
                font-size: 18px;
                font-weight: 600;
                color: ${CONFIG.theme === 'dark' ? '#ffffff' : '#333333'};
            }
            
            .syzychat-raw-modal-close {
                background: none;
                border: none;
                font-size: 28px;
                color: ${CONFIG.theme === 'dark' ? '#999999' : '#666666'};
                cursor: pointer;
                padding: 0;
                width: 32px;
                height: 32px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 4px;
                transition: all 0.2s ease;
            }
            
            .syzychat-raw-modal-close:hover {
                background: ${CONFIG.theme === 'dark' ? '#404040' : '#f0f0f0'};
                color: ${CONFIG.theme === 'dark' ? '#ffffff' : '#333333'};
            }
            
            .syzychat-raw-modal-body {
                padding: 20px;
                overflow-y: auto;
                flex: 1;
            }
            
            .syzychat-raw-modal-body pre {
                margin: 0;
                padding: 15px;
                background: ${CONFIG.theme === 'dark' ? '#1e1e1e' : '#f5f5f5'};
                border: 1px solid ${CONFIG.theme === 'dark' ? '#404040' : '#e0e0e0'};
                border-radius: 6px;
                color: ${CONFIG.theme === 'dark' ? '#e0e0e0' : '#333333'};
                font-family: 'Monaco', 'Menlo', 'Consolas', monospace;
                font-size: 12px;
                line-height: 1.5;
                overflow-x: auto;
                white-space: pre-wrap;
                word-wrap: break-word;
            }
            
            @media (max-width: 768px) {
                .syzychat-raw-modal-overlay {
                    padding: 10px;
                }
                
                .syzychat-raw-modal-content {
                    max-height: 90vh;
                }
                
                .syzychat-raw-modal-header {
                    padding: 15px;
                }
                
                .syzychat-raw-modal-header h3 {
                    font-size: 16px;
                }
                
                .syzychat-raw-modal-body {
                    padding: 15px;
                }
                
                .syzychat-raw-modal-body pre {
                    font-size: 11px;
                    padding: 12px;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Setup event listeners
    function setupEventListeners() {
        const toggle = document.getElementById('syzychat-toggle');
        const close = document.getElementById('syzychat-close');
        const minimize = document.getElementById('syzychat-minimize');
        const sendBtn = document.getElementById('syzychat-send');
        
        // Toggle chat
        toggle.addEventListener('click', () => {
            if (isOpen) {
                closeChat();
            } else {
                openChat();
            }
        });
        
        // Close chat
        close.addEventListener('click', (e) => {
            e.stopPropagation();
            closeChat();
        });
        
        // Minimize chat
        minimize.addEventListener('click', () => {
            closeChat();
        });
        
        // Send message
        sendBtn.addEventListener('click', sendMessage);
        
        // Enter key to send
        if (inputElement) {
            inputElement.addEventListener('keydown', (e) => {
                console.log('Key pressed:', e.key, 'Shift:', e.shiftKey);
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    console.log('Sending message via Enter key');
                    sendMessage();
                }
            });
        } else {
            console.error('Input element not found for Enter key listener');
        }
        
        // Auto-resize textarea
        if (inputElement) {
            inputElement.addEventListener('input', () => {
                inputElement.style.height = 'auto';
                inputElement.style.height = Math.min(inputElement.scrollHeight, 100) + 'px';
            });
        }
        
        // Handle input focus on mobile to ensure visibility
        if (inputElement) {
            inputElement.addEventListener('focus', () => {
                if (isIOS || window.innerWidth <= 768) {
                    // Delay to allow keyboard to appear
                    setTimeout(() => {
                        if (inputElement && inputElement.scrollIntoView) {
                            inputElement.scrollIntoView({ behavior: 'smooth', block: 'end', inline: 'nearest' });
                        }
                        // Also update viewport sizing
                        handleViewportResize();
                    }, 300);
                }
            });
        }
        
        // Handle input focus to ensure visibility
        // Critical for preventing input occlusion on mobile devices
        if (inputElement) {
            inputElement.addEventListener('focus', () => {
                if (isIOS || window.innerWidth <= 768) {
                    // Delay to allow keyboard to appear and browser to adjust viewport
                    setTimeout(() => {
                        handleViewportResize();
                        // Scroll input into view using 'end' to ensure it's fully visible
                        // 'end' aligns the input at the bottom of the viewport, preventing occlusion
                        if (inputElement && inputElement.scrollIntoView) {
                            inputElement.scrollIntoView({ 
                                behavior: 'smooth', 
                                block: 'end',  // Changed from 'nearest' to guarantee full visibility
                                inline: 'nearest' 
                            });
                        }
                    }, 300); // 300ms delay accommodates keyboard animation on most devices
                }
            });
            
            // Handle input blur to reset viewport when keyboard dismisses
            inputElement.addEventListener('blur', () => {
                if (isIOS || window.innerWidth <= 768) {
                    setTimeout(() => {
                        handleViewportResize();
                    }, 100);
                }
            });
        }
        
        // Context awareness listeners
        if (CONFIG.contextAware) {
            // Listen for text selection changes
            document.addEventListener('selectionchange', updateContextIndicator);
            
            // Listen for page content changes (for SPAs)
            const observer = new MutationObserver(() => {
                // Clear cached context when page content changes
                cachedContext = null;
                updateContextIndicator();
            });
            
            observer.observe(document.body, {
                childList: true,
                subtree: true,
                characterData: true
            });
            
            // Initial context update
            updateContextIndicator();
        }
    }
    
    // Setup viewport listeners for mobile browsers
    function setupViewportListeners() {
        // Use Visual Viewport API for handling browser UI changes (especially on iOS)
        if (window.visualViewport) {
            visualViewport = window.visualViewport;
            
            // Handle viewport resize (e.g., when keyboard appears/disappears)
            visualViewport.addEventListener('resize', handleViewportResize);
            visualViewport.addEventListener('scroll', handleViewportResize);
        }
        
        // Fallback for browsers without Visual Viewport API
        window.addEventListener('resize', handleWindowResize);
    }
    
    // Handle visual viewport changes (e.g., when mobile keyboard appears/disappears)
    // This ensures the chat panel resizes appropriately and the input field remains visible
    function handleViewportResize() {
        if (!isOpen || !chatContainer) return;
        
        // Adjust panel height based on visual viewport
        if (visualViewport) {
            const viewportHeight = visualViewport.height;
            const viewportOffsetTop = visualViewport.offsetTop;
            
            // Calculate available height (viewport height minus offsets)
            // Account for: toggle button (60px) + margins (20px) + extra safety margin (20px)
            // The extra safety margin prevents the input from being occluded by:
            // - Mobile browser toolbars (address bar, navigation bar)
            // - System UI elements (iOS safe areas, Android navigation)
            // - Keyboard overlays on some browsers
            const availableHeight = viewportHeight - 100; // Increased from 80 to 100 for better clearance
            
            // Apply the height dynamically on mobile/tablet screens
            if (window.innerWidth <= 768) {
                chatContainer.style.height = `${Math.max(availableHeight, 300)}px`;
            }
        }
    }
    
    // Handle window resize
    function handleWindowResize() {
        if (!isOpen || !chatContainer) return;
        
        // Reset height on window resize to let CSS take over
        if (window.innerWidth > 768) {
            chatContainer.style.height = '';
        }
    }
    
    // Open chat
    function openChat() {
        isOpen = true;
        chatContainer.classList.add('open');
        document.getElementById('syzychat-close').style.display = 'flex';
        
        // On iOS, we need to be careful about when to focus
        // Auto-focusing immediately can cause layout issues with the virtual keyboard
        if (isIOS) {
            // Delay focus slightly to allow panel to open and render
            setTimeout(() => {
                inputElement.focus();
                // Scroll input into view after focus - use 'end' to ensure full visibility
                // This prevents the input from being hidden behind the virtual keyboard
                setTimeout(() => {
                    if (inputElement && inputElement.scrollIntoView) {
                        inputElement.scrollIntoView({ 
                            behavior: 'smooth', 
                            block: 'end',  // Aligns input at bottom, preventing keyboard occlusion
                            inline: 'nearest' 
                        });
                    }
                }, 100);
            }, 100);
        } else {
            inputElement.focus();
        }
        
        // Update viewport sizing
        handleViewportResize();
    }
    
    // Close chat
    function closeChat() {
        isOpen = false;
        chatContainer.classList.remove('open');
        document.getElementById('syzychat-close').style.display = 'none';
    }
    
    // Setup long-press detection for a message element
    function setupLongPressDetection(element) {
        let pressTimer = null;
        let isLongPress = false;
        
        // Touch events for mobile
        element.addEventListener('touchstart', (e) => {
            isLongPress = false;
            pressTimer = setTimeout(() => {
                isLongPress = true;
                showRawResponse(element);
            }, 750); // 750ms for long press
        });
        
        element.addEventListener('touchend', () => {
            clearTimeout(pressTimer);
        });
        
        element.addEventListener('touchmove', () => {
            clearTimeout(pressTimer);
        });
        
        // Mouse events for desktop
        element.addEventListener('mousedown', (e) => {
            isLongPress = false;
            pressTimer = setTimeout(() => {
                isLongPress = true;
                showRawResponse(element);
            }, 750); // 750ms for long press
        });
        
        element.addEventListener('mouseup', () => {
            clearTimeout(pressTimer);
        });
        
        element.addEventListener('mouseleave', () => {
            clearTimeout(pressTimer);
        });
        
        // Prevent context menu on long press
        element.addEventListener('contextmenu', (e) => {
            if (isLongPress) {
                e.preventDefault();
            }
        });
    }
    
    // Show raw response modal
    function showRawResponse(messageElement) {
        const rawResponseData = messageElement.getAttribute('data-raw-response');
        if (!rawResponseData) return;
        
        let rawResponse;
        try {
            rawResponse = JSON.parse(rawResponseData);
        } catch (error) {
            console.error('Error parsing raw response:', error);
            return;
        }
        
        // Create modal overlay
        const modalOverlay = document.createElement('div');
        modalOverlay.className = 'syzychat-raw-modal-overlay';
        
        // Create modal content
        const modalContent = document.createElement('div');
        modalContent.className = 'syzychat-raw-modal-content';
        
        // Create modal header
        const modalHeader = document.createElement('div');
        modalHeader.className = 'syzychat-raw-modal-header';
        modalHeader.innerHTML = `
            <h3>Raw LLM Response</h3>
            <button class="syzychat-raw-modal-close" aria-label="Close">&times;</button>
        `;
        
        // Create modal body
        const modalBody = document.createElement('div');
        modalBody.className = 'syzychat-raw-modal-body';
        const pre = document.createElement('pre');
        pre.textContent = JSON.stringify(rawResponse, null, 2);
        modalBody.appendChild(pre);
        
        // Assemble modal
        modalContent.appendChild(modalHeader);
        modalContent.appendChild(modalBody);
        modalOverlay.appendChild(modalContent);
        document.body.appendChild(modalOverlay);
        
        // Animate in
        setTimeout(() => {
            modalOverlay.classList.add('show');
        }, 10);
        
        // Close button handler
        const closeBtn = modalHeader.querySelector('.syzychat-raw-modal-close');
        closeBtn.addEventListener('click', () => {
            closeRawResponseModal(modalOverlay);
        });
        
        // Click outside to close
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                closeRawResponseModal(modalOverlay);
            }
        });
        
        // Escape key to close
        const escapeHandler = (e) => {
            if (e.key === 'Escape') {
                closeRawResponseModal(modalOverlay);
                document.removeEventListener('keydown', escapeHandler);
            }
        };
        document.addEventListener('keydown', escapeHandler);
    }
    
    // Close raw response modal
    function closeRawResponseModal(modalOverlay) {
        modalOverlay.classList.remove('show');
        setTimeout(() => {
            if (modalOverlay.parentNode) {
                modalOverlay.parentNode.removeChild(modalOverlay);
            }
        }, 300);
    }
    
    // Send message
    async function sendMessage() {
        const message = inputElement.value.trim();
        if (!message) return;
        
        // Add user message
        addMessage('user', message);
        inputElement.value = '';
        inputElement.style.height = 'auto';
        
        // Disable send button and show loading
        const sendBtn = document.getElementById('syzychat-send');
        const originalContent = sendBtn.innerHTML;
        sendBtn.disabled = true;
        sendBtn.innerHTML = '<div class="syzychat-loading"></div>';
        
        try {
            // Get page context if enabled
            let contextMessage = message;
            if (CONFIG.contextAware) {
                const context = getPageContext();
                const contextText = formatContextForAI(context);
                if (contextText) {
                    contextMessage = contextText + `User Question: ${message}`;
                }
            }
            
            // Send to backend with conversation history
            const response = await fetch(`${CONFIG.backendUrl}/api/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    message: contextMessage,
                    conversationId: conversationId,
                    history: conversationHistory
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            
            if (data.error) {
                addMessage('assistant', `Error: ${data.error}`, data);
            } else if (data.reply) {
                addMessage('assistant', data.reply, data);
            } else {
                addMessage('assistant', 'No response received.', data);
            }
            
        } catch (error) {
            console.error('Chat error:', error);
            addMessage('assistant', `Sorry, there was an error: ${error.message}`);
        } finally {
            // Re-enable send button
            sendBtn.disabled = false;
            sendBtn.innerHTML = originalContent;
        }
    }
    
    // Add message to chat
    function addMessage(type, content, rawResponse = null) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `syzychat-message ${type}`;
        
        let hasSpecialContent = false;
        
        // Store raw response as data attribute for assistant messages
        if (type === 'assistant' && rawResponse) {
            messageDiv.setAttribute('data-raw-response', JSON.stringify(rawResponse));
        } else if (type === 'assistant') {
            // If no raw response provided, store the content itself
            messageDiv.setAttribute('data-raw-response', JSON.stringify({ content: content }));
        }
        
        // Process content for Mermaid diagrams
        if (content.includes('```mermaid')) {
            hasSpecialContent = true;
            // Replace Mermaid code blocks with proper div elements
            content = content.replace(/```mermaid\n([\s\S]*?)\n```/g, (match, diagram) => {
                const diagramId = `mermaid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                return `<div class="mermaid" id="${diagramId}">${diagram.trim()}</div>`;
            });
        }
        
        // Process content for Molecular structures
        if (content.includes('```molecular') || content.includes('```smiles')) {
            hasSpecialContent = true;
            // Replace molecular code blocks with rendered structures
            content = content.replace(/```(?:molecular|smiles)\n([\s\S]*?)\n```/g, (match, molecularData) => {
                const cleanData = molecularData.trim();
                // Use SyzyChat if available, otherwise show placeholder
                if (typeof SyzyChat !== 'undefined') {
                    try {
                        const chat = new SyzyChat({ enableMolecular: true });
                        const rendered = chat.renderMolecular(cleanData);
                        const tempDiv = document.createElement('div');
                        tempDiv.appendChild(rendered);
                        return tempDiv.innerHTML;
                    } catch (error) {
                        console.error('Error rendering molecular structure:', error);
                        return `<pre style="color: red; border: 1px solid red; padding: 10px; border-radius: 4px;">Error rendering molecular structure: ${error.message}</pre>`;
                    }
                } else {
                    return `<pre style="color: #666; border: 1px solid #ccc; padding: 10px; border-radius: 4px;">Molecular Structure:\n${cleanData}</pre>`;
                }
            });
        }
        
        if (hasSpecialContent) {
            // Set innerHTML with processed content
            messageDiv.innerHTML = content;
            
            // Render Mermaid diagrams if available
            if (typeof mermaid !== 'undefined') {
                setTimeout(() => {
                    const mermaidElements = messageDiv.querySelectorAll('.mermaid');
                    if (mermaidElements.length > 0) {
                        try {
                            mermaid.run({ nodes: mermaidElements });
                        } catch (error) {
                            console.error('Error rendering Mermaid diagrams:', error);
                            // Display error in the diagram
                            mermaidElements.forEach(el => {
                                el.innerHTML = `<pre style="color: red; border: 1px solid red; padding: 10px; border-radius: 4px;">Mermaid Error: ${error.message}</pre>`;
                            });
                        }
                    }
                }, 100);
            }
        } else {
            // Regular text content
            messageDiv.textContent = content;
        }
        
        // Add long-press detection for assistant messages
        if (type === 'assistant') {
            setupLongPressDetection(messageDiv);
        }
        
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        // Store in conversation history
        conversationHistory.push({ type, content, rawResponse, timestamp: new Date() });
    }
    
    // Public API
    window.SyzyChatWidget = {
        init: init,
        open: openChat,
        close: closeChat,
        sendMessage: (message) => {
            if (inputElement) {
                inputElement.value = message;
                sendMessage();
            }
        },
        addMessage: addMessage,
        getHistory: () => conversationHistory,
        clearHistory: () => {
            conversationHistory = [];
            if (messagesContainer) {
                messagesContainer.innerHTML = '';
                if (CONFIG.showWelcomeMessage) {
                    addMessage('assistant', CONFIG.welcomeMessage);
                }
            }
        },
        getContext: getPageContext,
        updateContext: updateContextIndicator,
        setContextAware: (enabled) => {
            CONFIG.contextAware = enabled;
            updateContextIndicator();
        },
        setIncludePageContent: (enabled) => {
            CONFIG.includePageContent = enabled;
            cachedContext = null; // Clear cache
            updateContextIndicator();
        },
        setIncludeHighlightedText: (enabled) => {
            CONFIG.includeHighlightedText = enabled;
            cachedContext = null; // Clear cache
            updateContextIndicator();
        }
    };
    
    // Auto-initialize if data attributes are present
    document.addEventListener('DOMContentLoaded', () => {
        const script = document.querySelector('script[src*="syzychat-widget.js"]');
        if (script) {
            const options = {};
            
            // Parse data attributes
            if (script.dataset.apiKey) options.apiKey = script.dataset.apiKey;
            if (script.dataset.backendUrl) options.backendUrl = script.dataset.backendUrl;
            if (script.dataset.position) options.position = script.dataset.position;
            if (script.dataset.theme) options.theme = script.dataset.theme;
            if (script.dataset.title) options.title = script.dataset.title;
            if (script.dataset.placeholder) options.placeholder = script.dataset.placeholder;
            if (script.dataset.welcomeMessage) options.welcomeMessage = script.dataset.welcomeMessage;
            if (script.dataset.showWelcomeMessage) options.showWelcomeMessage = script.dataset.showWelcomeMessage === 'true';
            if (script.dataset.contextAware) options.contextAware = script.dataset.contextAware === 'true';
            if (script.dataset.includePageContent) options.includePageContent = script.dataset.includePageContent === 'true';
            if (script.dataset.includeHighlightedText) options.includeHighlightedText = script.dataset.includeHighlightedText === 'true';
            if (script.dataset.maxContextLength) options.maxContextLength = parseInt(script.dataset.maxContextLength);
            
            init(options);
        }
    });
    
})();