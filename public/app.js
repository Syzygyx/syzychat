// Chat state
let messages = [];
let currentModel = '';
let availableModels = [];

// DOM elements
const messagesContainer = document.getElementById('messagesContainer');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const modelSelector = document.getElementById('modelSelector');
const currentModelDisplay = document.getElementById('currentModel');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('errorMessage');

// Initialize app
async function init() {
    try {
        await loadModels();
        setupEventListeners();
    } catch (error) {
        showError('Failed to initialize: ' + error.message);
    }
}

// Load available models
async function loadModels() {
    try {
        const response = await fetch('/api/models');
        const data = await response.json();
        
        availableModels = data.models;
        currentModel = data.defaultModel;
        
        // Populate model selector
        modelSelector.innerHTML = '';
        availableModels.forEach(model => {
            const option = document.createElement('option');
            option.value = model.id;
            option.textContent = `${model.name} (${model.provider})`;
            if (model.id === currentModel) {
                option.selected = true;
            }
            modelSelector.appendChild(option);
        });
        
        updateCurrentModelDisplay();
    } catch (error) {
        showError('Failed to load models: ' + error.message);
    }
}

// Setup event listeners
function setupEventListeners() {
    sendButton.addEventListener('click', sendMessage);
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    modelSelector.addEventListener('change', (e) => {
        currentModel = e.target.value;
        updateCurrentModelDisplay();
        // Clear messages when model changes
        messages = [];
        renderMessages();
    });
}

// Update current model display
function updateCurrentModelDisplay() {
    const model = availableModels.find(m => m.id === currentModel);
    if (model) {
        currentModelDisplay.textContent = `Using: ${model.name}`;
    }
}

// Send message
async function sendMessage() {
    const content = messageInput.value.trim();
    
    if (!content) {
        return;
    }
    
    // Add user message to conversation
    const userMessage = {
        role: 'user',
        content: content
    };
    
    messages.push(userMessage);
    renderMessages();
    
    // Clear input
    messageInput.value = '';
    
    // Disable input while processing
    setInputEnabled(false);
    showLoading(true);
    hideError();
    
    try {
        // Send to API
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                messages: messages,
                model: currentModel
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to get response');
        }
        
        const data = await response.json();
        
        // Add assistant message to conversation
        messages.push(data.message);
        renderMessages();
        
    } catch (error) {
        showError('Error: ' + error.message);
        // Remove the user message if request failed
        messages.pop();
        renderMessages();
    } finally {
        setInputEnabled(true);
        showLoading(false);
        messageInput.focus();
    }
}

// Render messages
function renderMessages() {
    // Clear container
    messagesContainer.innerHTML = '';
    
    if (messages.length === 0) {
        messagesContainer.innerHTML = `
            <div class="empty-state">
                <h2>Welcome to Syzychat! 👋</h2>
                <p>Select a model and start chatting</p>
            </div>
        `;
        return;
    }
    
    // Render each message
    messages.forEach(message => {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.role}`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.textContent = message.content;
        
        messageDiv.appendChild(contentDiv);
        messagesContainer.appendChild(messageDiv);
    });
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// UI helpers
function setInputEnabled(enabled) {
    messageInput.disabled = !enabled;
    sendButton.disabled = !enabled;
    modelSelector.disabled = !enabled;
}

function showLoading(show) {
    loading.className = show ? 'loading active' : 'loading';
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.className = 'error active';
}

function hideError() {
    errorMessage.className = 'error';
}

// Start the app
init();
