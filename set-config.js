// Configuration script for SyzyChat
// This can be used to inject API keys from GitHub secrets or environment variables

window.SYZYCHAT_CONFIG = {
    // Backend URL for AI services
    backendUrl: 'https://sz3rg2p4o6iwft6ruk3icxvoma0uymtw.lambda-url.us-east-1.on.aws',
    
    // OpenRouter API Key - Replace with actual key
    // For GitHub Pages, you can set this via GitHub Secrets and inject during build
    // For now, using a placeholder that can be easily replaced
    openRouterApiKey: 'sk-or-v1-REPLACE_WITH_ACTUAL_KEY',
    
    // Other configuration options
    enableDebug: false,
    maxTokens: 1000,
    model: 'openai/gpt-3.5-turbo'
};

console.log('SyzyChat configuration loaded:', {
    hasBackendUrl: !!window.SYZYCHAT_CONFIG.backendUrl,
    hasApiKey: !!window.SYZYCHAT_CONFIG.openRouterApiKey && window.SYZYCHAT_CONFIG.openRouterApiKey !== 'demo-key' && !window.SYZYCHAT_CONFIG.openRouterApiKey.includes('REPLACE'),
    apiKeyLength: window.SYZYCHAT_CONFIG.openRouterApiKey ? window.SYZYCHAT_CONFIG.openRouterApiKey.length : 0
});