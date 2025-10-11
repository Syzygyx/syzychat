/**
 * SyzyChat - A flexible chat library with support for multiple conversations,
 * HTML/Markdown rendering, Mermaid diagrams, and Golden Layout integration.
 * 
 * @version 1.0.0
 * @author Syzygyx
 */

(function(window) {
    'use strict';

    /**
     * Main SyzyChat class
     */
    class SyzyChat {
        constructor(options = {}) {
            this.options = {
                container: options.container || document.body,
                enableMarkdown: options.enableMarkdown !== false,
                enableMermaid: options.enableMermaid !== false,
                enableGoldenLayout: options.enableGoldenLayout !== false,
                theme: options.theme || 'light',
                ...options
            };

            this.conversations = new Map();
            this.activeConversationId = null;
            this.goldenLayout = null;
            
            this.init();
        }

        /**
         * Initialize the chat library
         */
        init() {
            // Ensure required dependencies are available
            if (this.options.enableMarkdown && typeof marked === 'undefined') {
                console.warn('SyzyChat: marked.js not found. Markdown rendering will be disabled.');
                this.options.enableMarkdown = false;
            }

            if (this.options.enableMermaid && typeof mermaid === 'undefined') {
                console.warn('SyzyChat: mermaid.js not found. Mermaid rendering will be disabled.');
                this.options.enableMermaid = false;
            }

            // Initialize Mermaid if enabled
            if (this.options.enableMermaid && typeof mermaid !== 'undefined') {
                mermaid.initialize({ 
                    startOnLoad: false,
                    theme: this.options.theme === 'dark' ? 'dark' : 'default',
                    securityLevel: 'loose'
                });
            }

            // Initialize Golden Layout if enabled
            if (this.options.enableGoldenLayout && typeof GoldenLayout !== 'undefined') {
                this.initGoldenLayout();
            }
        }

        /**
         * Initialize Golden Layout for multi-panel interface
         */
        initGoldenLayout() {
            const config = {
                settings: {
                    showPopoutIcon: false,
                    showMaximiseIcon: true,
                    showCloseIcon: true
                },
                content: [{
                    type: 'row',
                    content: []
                }]
            };

            this.goldenLayout = new GoldenLayout(config, this.options.container);
            
            // Register component for chat panels
            this.goldenLayout.registerComponent('chatPanel', (container, state) => {
                const conversationId = state.conversationId;
                const conversation = this.conversations.get(conversationId);
                
                if (conversation) {
                    const panelElement = this.createChatPanel(conversation);
                    container.getElement().html(panelElement);
                }
            });

            this.goldenLayout.init();
        }

        /**
         * Create a new conversation
         */
        createConversation(id, options = {}) {
            const conversation = {
                id: id,
                title: options.title || `Conversation ${id}`,
                messages: [],
                participants: options.participants || [],
                metadata: options.metadata || {},
                createdAt: new Date()
            };

            this.conversations.set(id, conversation);
            
            if (!this.activeConversationId) {
                this.activeConversationId = id;
            }

            return conversation;
        }

        /**
         * Add a message to a conversation
         */
        addMessage(conversationId, message) {
            const conversation = this.conversations.get(conversationId);
            
            if (!conversation) {
                console.error(`Conversation ${conversationId} not found`);
                return null;
            }

            const msg = {
                id: this.generateMessageId(),
                conversationId: conversationId,
                sender: message.sender || 'Unknown',
                content: message.content || '',
                type: message.type || 'text', // text, html, markdown, mermaid
                timestamp: message.timestamp || new Date(),
                metadata: message.metadata || {}
            };

            conversation.messages.push(msg);
            
            return msg;
        }

        /**
         * Render a message based on its type
         */
        renderMessage(message) {
            const messageDiv = document.createElement('div');
            messageDiv.className = 'syzychat-message';
            messageDiv.dataset.messageId = message.id;
            messageDiv.dataset.messageType = message.type;

            // Create message header
            const header = document.createElement('div');
            header.className = 'syzychat-message-header';
            
            const senderSpan = document.createElement('span');
            senderSpan.className = 'syzychat-message-sender';
            senderSpan.textContent = message.sender;
            
            const timeSpan = document.createElement('span');
            timeSpan.className = 'syzychat-message-time';
            timeSpan.textContent = this.formatTimestamp(message.timestamp);
            
            header.appendChild(senderSpan);
            header.appendChild(timeSpan);

            // Create message content
            const content = document.createElement('div');
            content.className = 'syzychat-message-content';

            switch (message.type) {
                case 'html':
                    content.innerHTML = message.content;
                    break;
                
                case 'markdown':
                    if (this.options.enableMarkdown) {
                        content.innerHTML = marked.parse(message.content);
                    } else {
                        content.textContent = message.content;
                    }
                    break;
                
                case 'mermaid':
                    if (this.options.enableMermaid) {
                        const mermaidDiv = document.createElement('div');
                        mermaidDiv.className = 'mermaid';
                        mermaidDiv.textContent = message.content;
                        content.appendChild(mermaidDiv);
                        
                        // Render mermaid diagram
                        setTimeout(() => {
                            mermaid.run({
                                querySelector: `[data-message-id="${message.id}"] .mermaid`
                            });
                        }, 10);
                    } else {
                        const pre = document.createElement('pre');
                        pre.textContent = message.content;
                        content.appendChild(pre);
                    }
                    break;
                
                default: // text
                    content.textContent = message.content;
                    break;
            }

            messageDiv.appendChild(header);
            messageDiv.appendChild(content);

            return messageDiv;
        }

        /**
         * Render a conversation
         */
        renderConversation(conversationId, targetElement) {
            const conversation = this.conversations.get(conversationId);
            
            if (!conversation) {
                console.error(`Conversation ${conversationId} not found`);
                return;
            }

            // Clear target element
            targetElement.innerHTML = '';

            // Create conversation container
            const conversationDiv = document.createElement('div');
            conversationDiv.className = 'syzychat-conversation';
            conversationDiv.dataset.conversationId = conversationId;

            // Create header
            const header = document.createElement('div');
            header.className = 'syzychat-conversation-header';
            
            const title = document.createElement('h2');
            title.textContent = conversation.title;
            header.appendChild(title);

            // Create messages container
            const messagesContainer = document.createElement('div');
            messagesContainer.className = 'syzychat-messages';

            // Render all messages
            conversation.messages.forEach(message => {
                const messageElement = this.renderMessage(message);
                messagesContainer.appendChild(messageElement);
            });

            conversationDiv.appendChild(header);
            conversationDiv.appendChild(messagesContainer);
            targetElement.appendChild(conversationDiv);

            // Auto-scroll to bottom
            setTimeout(() => {
                messagesContainer.scrollTop = messagesContainer.scrollHeight;
            }, 100);
        }

        /**
         * Create a chat panel for Golden Layout
         */
        createChatPanel(conversation) {
            const panel = document.createElement('div');
            panel.className = 'syzychat-panel';
            this.renderConversation(conversation.id, panel);
            return panel;
        }

        /**
         * Add conversation panel to Golden Layout
         */
        addConversationPanel(conversationId, options = {}) {
            if (!this.goldenLayout) {
                console.warn('Golden Layout is not enabled');
                return;
            }

            const conversation = this.conversations.get(conversationId);
            if (!conversation) {
                console.error(`Conversation ${conversationId} not found`);
                return;
            }

            const componentConfig = {
                type: 'component',
                componentName: 'chatPanel',
                componentState: { conversationId: conversationId },
                title: options.title || conversation.title
            };

            this.goldenLayout.root.contentItems[0].addChild(componentConfig);
        }

        /**
         * Get a conversation by ID
         */
        getConversation(conversationId) {
            return this.conversations.get(conversationId);
        }

        /**
         * Get all conversations
         */
        getAllConversations() {
            return Array.from(this.conversations.values());
        }

        /**
         * Format timestamp for display
         */
        formatTimestamp(timestamp) {
            const date = new Date(timestamp);
            return date.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit'
            });
        }

        /**
         * Generate unique message ID
         */
        generateMessageId() {
            return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        }

        /**
         * Set active conversation
         */
        setActiveConversation(conversationId) {
            if (this.conversations.has(conversationId)) {
                this.activeConversationId = conversationId;
                return true;
            }
            return false;
        }

        /**
         * Get active conversation
         */
        getActiveConversation() {
            return this.conversations.get(this.activeConversationId);
        }
    }

    // Export to window
    window.SyzyChat = SyzyChat;

})(window);
