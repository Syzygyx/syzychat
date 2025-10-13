// Configuration script for SyzyChat
// API keys injected securely during deployment

window.SYZYCHAT_CONFIG = {
    // Backend URL for AI services
    backendUrl: 'https://sz3rg2p4o6iwft6ruk3icxvoma0uymtw.lambda-url.us-east-1.on.aws',
    
    // OpenRouter API Key - Injected from GitHub Secrets
    openRouterApiKey: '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',
    
    // Other configuration options
    enableDebug: false,
    maxTokens: 1000,
    model: 'openai/gpt-3.5-turbo'
};

// Log configuration status (without exposing sensitive data)
console.log('SyzyChat configuration loaded:', {
    hasBackendUrl: !!window.SYZYCHAT_CONFIG.backendUrl,
    hasApiKey: !!window.SYZYCHAT_CONFIG.openRouterApiKey,
    apiKeyLength: window.SYZYCHAT_CONFIG.openRouterApiKey ? window.SYZYCHAT_CONFIG.openRouterApiKey.length : 0
});
