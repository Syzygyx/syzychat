// Configuration script for SyzyChat
// API keys are handled securely by the Lambda backend

window.SYZYCHAT_CONFIG = {
    // Backend URL for AI services (Lambda function with secure API key)
    backendUrl: 'https://rz7tdxbxv354r2dz2zhqd3ydqu0nnior.lambda-url.us-east-1.on.aws/',
    
    // Other configuration options
    enableDebug: false,
    maxTokens: 1000,
    model: 'openai/gpt-3.5-turbo'
};

// Log configuration status
console.log('SyzyChat configuration loaded:', {
    hasBackendUrl: !!window.SYZYCHAT_CONFIG.backendUrl,
    backendUrl: window.SYZYCHAT_CONFIG.backendUrl
});
