/**
 * Formul8 Multiagent Integration for SyzyChat
 * 
 * This file extends SyzyChat with Formul8-specific features:
 * - Multi-agent routing and display
 * - Tier-based access control
 * - Cannabis industry specific UI/UX
 * - Agent-specific response formatting
 * - Ad delivery for free tier
 * - Enhanced configuration management
 */

class Formul8SyzyChat extends SyzyChat {
  constructor(options = {}) {
    // Merge Formul8-specific options with default SyzyChat options
    const formul8Options = {
      // Formul8-specific configuration
      enableAgentRouting: true,
      enableTierManagement: true,
      enableAdDelivery: true,
      enableCannabisUI: true,
      enableAgentIndicators: true,
      enableMultiTurn: true,
      enableTierSwitching: true,
      
      // Default Formul8 backend
      backendUrl: 'https://f8.syzygyx.com/api/chat',
      
      // Formul8-specific UI theme
      theme: 'formul8',
      
      // Agent configuration
      agents: {
        f8_agent: { name: 'F8 Multi-Agent', icon: '🤖', color: '#667eea' },
        compliance: { name: 'Compliance Agent', icon: '🛡️', color: '#28a745' },
        formulation: { name: 'Formulation Agent', icon: '⚗️', color: '#17a2b8' },
        science: { name: 'Science Agent', icon: '🔬', color: '#6f42c1' },
        operations: { name: 'Operations Agent', icon: '🏭', color: '#fd7e14' },
        marketing: { name: 'Marketing Agent', icon: '📈', color: '#20c997' },
        sourcing: { name: 'Sourcing Agent', icon: '🚚', color: '#6c757d' },
        patent: { name: 'Patent Agent', icon: '📋', color: '#e83e8c' },
        spectra: { name: 'Spectra Agent', icon: '📊', color: '#ffc107' },
        customer_success: { name: 'Customer Success Agent', icon: '🤝', color: '#28a745' },
        f8_slackbot: { name: 'F8 Slackbot', icon: '💬', color: '#4a154b' },
        mcr: { name: 'MCR Agent', icon: '🗃️', color: '#6f42c1' },
        ad: { name: 'Ad Agent', icon: '📢', color: '#dc3545' },
        editor_agent: { name: 'Editor Agent', icon: '✏️', color: '#6c757d' }
      },
      
      // Tier configuration
      tiers: {
        free: {
          name: 'Free Tier',
          price: '$0/month',
          agents: ['f8_agent', 'formulation', 'science'],
          features: ['Basic formulation tools', 'Future4200 Search', 'Basic calculations'],
          adFrequency: 0.3
        },
        standard: {
          name: 'Standard Tier',
          price: '$20/month',
          agents: ['f8_agent', 'formulation', 'science'],
          features: ['Standard formulation tools', 'Future4200 Search and Summarize', 'Calculations', 'Basic SOP starter templates']
        },
        micro: {
          name: 'Micro Tier',
          price: '$99/month',
          agents: ['f8_agent', 'formulation', 'science', 'compliance', 'marketing', 'mcr', 'operations', 'patent'],
          features: ['Enhanced single state compliance checking', 'Advanced formulation tools', 'Single state marketing data', 'Scenario Mapping', 'Metrc API']
        },
        operator: {
          name: 'Operator Tier',
          price: '$499/month',
          agents: ['f8_agent', 'formulation', 'science', 'compliance', 'marketing', 'operations', 'sourcing', 'patent', 'spectra', 'customer_success', 'mcr', 'ad'],
          features: ['Live 50 state compliance monitoring', 'Full formulation suite', 'Priority support', 'Unlimited calculations', 'Custom SOP generation']
        },
        enterprise: {
          name: 'Enterprise Tier',
          price: 'Custom',
          agents: ['f8_agent', 'formulation', 'science', 'compliance', 'marketing', 'operations', 'sourcing', 'patent', 'spectra', 'customer_success', 'f8_slackbot', 'mcr', 'ad'],
          features: ['Everything in Operator', 'Customer Service agents', 'White-label solutions', 'Custom integrations', 'Advanced analytics']
        },
        admin: {
          name: 'Admin Tier',
          price: '$0/month',
          agents: ['f8_agent', 'formulation', 'science', 'compliance', 'marketing', 'operations', 'sourcing', 'patent', 'spectra', 'customer_success', 'f8_slackbot', 'mcr', 'ad', 'editor_agent'],
          features: ['All agent access', 'Editor agent capabilities', 'System configuration', 'User management', 'Analytics and monitoring']
        }
      },
      
      // Merge with user-provided options
      ...options
    };
    
    // Call parent constructor
    super(formul8Options);
    
    // Formul8-specific properties
    this.currentTier = options.tier || 'free';
    this.currentAgent = null;
    this.messageHistory = [];
    this.adShown = false;
    this.tierChangeCallbacks = [];
    this.agentChangeCallbacks = [];
    
    // Initialize Formul8-specific features
    this.initializeFormul8Features();
  }
  
  /**
   * Initialize Formul8-specific features
   */
  initializeFormul8Features() {
    // Add Formul8-specific CSS
    this.injectFormul8CSS();
    
    // Add Formul8-specific message handlers
    this.addFormul8MessageHandlers();
    
    // Initialize tier management
    this.initializeTierManagement();
    
    // Initialize agent routing
    this.initializeAgentRouting();
  }
  
  /**
   * Inject Formul8-specific CSS styles
   */
  injectFormul8CSS() {
    const style = document.createElement('style');
    style.textContent = `
      .formul8-chat {
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      }
      
      .formul8-agent-indicator {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: rgba(102, 126, 234, 0.1);
        color: #667eea;
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 0.8rem;
        font-weight: 500;
        margin: 4px 0;
      }
      
      .formul8-agent-indicator .agent-icon {
        font-size: 0.9rem;
      }
      
      .formul8-tier-indicator {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 6px 12px;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 500;
        display: inline-block;
        margin: 8px 0;
      }
      
      .formul8-ad-banner {
        background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
        color: #333;
        padding: 12px 16px;
        margin: 12px 0;
        border-radius: 8px;
        text-align: center;
        font-weight: 500;
        border: 2px solid #ffc107;
        box-shadow: 0 2px 8px rgba(255, 193, 7, 0.3);
      }
      
      .formul8-ad-banner a {
        color: #333;
        text-decoration: none;
        font-weight: bold;
      }
      
      .formul8-ad-banner a:hover {
        text-decoration: underline;
      }
      
      .formul8-tier-selector {
        display: flex;
        gap: 8px;
        margin: 12px 0;
        flex-wrap: wrap;
      }
      
      .formul8-tier-button {
        background: rgba(102, 126, 234, 0.1);
        color: #667eea;
        border: 2px solid rgba(102, 126, 234, 0.3);
        padding: 6px 12px;
        border-radius: 20px;
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 0.8rem;
        font-weight: 500;
      }
      
      .formul8-tier-button:hover {
        background: rgba(102, 126, 234, 0.2);
        transform: translateY(-1px);
      }
      
      .formul8-tier-button.active {
        background: #667eea;
        color: white;
        border-color: #667eea;
      }
      
      .formul8-feature-list {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin: 8px 0;
      }
      
      .formul8-feature-tag {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 0.7rem;
        font-weight: 500;
      }
      
      .formul8-welcome-message {
        text-align: center;
        color: #666;
        margin: 20px 0;
        padding: 20px;
        background: #f8f9fa;
        border-radius: 12px;
      }
      
      .formul8-welcome-message h3 {
        color: #333;
        margin-bottom: 8px;
        font-size: 1.2rem;
      }
      
      .formul8-welcome-message p {
        margin-bottom: 4px;
        font-size: 0.9rem;
      }
    `;
    document.head.appendChild(style);
  }
  
  /**
   * Add Formul8-specific message handlers
   */
  addFormul8MessageHandlers() {
    // Override the default message handler to add Formul8-specific features
    const originalSendMessage = this.sendMessage.bind(this);
    
    this.sendMessage = async (message, options = {}) => {
      // Add Formul8-specific message processing
      const formul8Message = {
        ...message,
        tier: this.currentTier,
        timestamp: new Date().toISOString(),
        agent: options.agent || null
      };
      
      // Call original sendMessage with Formul8 enhancements
      const response = await originalSendMessage(formul8Message, options);
      
      // Process Formul8-specific response
      if (response && response.agent) {
        this.currentAgent = response.agent;
        this.notifyAgentChange(response.agent);
      }
      
      // Show ad for free tier
      if (this.currentTier === 'free' && this.options.tiers.free.adFrequency > Math.random()) {
        this.showAd();
      }
      
      return response;
    };
  }
  
  /**
   * Initialize tier management
   */
  initializeTierManagement() {
    // Add tier change event listeners
    this.onTierChange = (callback) => {
      this.tierChangeCallbacks.push(callback);
    };
    
    this.setTier = (tier) => {
      if (this.options.tiers[tier]) {
        this.currentTier = tier;
        this.notifyTierChange(tier);
        this.updateUIForTier(tier);
      }
    };
    
    this.getTier = () => this.currentTier;
    this.getTierInfo = (tier = this.currentTier) => this.options.tiers[tier];
  }
  
  /**
   * Initialize agent routing
   */
  initializeAgentRouting() {
    this.onAgentChange = (callback) => {
      this.agentChangeCallbacks.push(callback);
    };
    
    this.getAgentInfo = (agentId) => this.options.agents[agentId];
    this.getAvailableAgents = () => {
      const tierInfo = this.getTierInfo();
      return tierInfo ? tierInfo.agents : [];
    };
  }
  
  /**
   * Notify tier change callbacks
   */
  notifyTierChange(tier) {
    this.tierChangeCallbacks.forEach(callback => {
      try {
        callback(tier, this.getTierInfo(tier));
      } catch (error) {
        console.error('Error in tier change callback:', error);
      }
    });
  }
  
  /**
   * Notify agent change callbacks
   */
  notifyAgentChange(agent) {
    this.agentChangeCallbacks.forEach(callback => {
      try {
        callback(agent, this.getAgentInfo(agent));
      } catch (error) {
        console.error('Error in agent change callback:', error);
      }
    });
  }
  
  /**
   * Update UI for tier
   */
  updateUIForTier(tier) {
    const tierInfo = this.getTierInfo(tier);
    if (!tierInfo) return;
    
    // Update tier indicator
    const tierIndicator = document.querySelector('.formul8-tier-indicator');
    if (tierIndicator) {
      tierIndicator.textContent = `${tierInfo.name} - ${tierInfo.price}`;
    }
    
    // Update available features
    this.updateFeatureDisplay(tierInfo.features);
  }
  
  /**
   * Update feature display
   */
  updateFeatureDisplay(features) {
    const featureContainer = document.querySelector('.formul8-feature-list');
    if (featureContainer && features) {
      featureContainer.innerHTML = features.map(feature => 
        `<span class="formul8-feature-tag">${feature}</span>`
      ).join('');
    }
  }
  
  /**
   * Show upgrade ad for free tier
   */
  showAd() {
    if (this.adShown) return;
    
    const adContent = this.generateAdContent();
    if (adContent) {
      this.displayAd(adContent);
      this.adShown = true;
      
      // Reset ad flag after some time
      setTimeout(() => {
        this.adShown = false;
      }, 30000); // 30 seconds
    }
  }
  
  /**
   * Generate ad content based on current tier
   */
  generateAdContent() {
    const tierInfo = this.getTierInfo();
    if (!tierInfo || tierInfo.price === '$0/month') return null;
    
    const upgradeTiers = Object.entries(this.options.tiers)
      .filter(([key, tier]) => tier.price !== '$0/month' && key !== this.currentTier)
      .slice(0, 2); // Show up to 2 upgrade options
    
    if (upgradeTiers.length === 0) return null;
    
    const [tierKey, tier] = upgradeTiers[0];
    return `
      <div class="formul8-ad-banner">
        <i class="fas fa-star"></i>
        Upgrade to <a href="#" onclick="window.formul8Chat?.setTier('${tierKey}')">${tier.name} (${tier.price})</a> 
        for ${tier.features.slice(0, 2).join(' and ')}!
      </div>
    `;
  }
  
  /**
   * Display ad in chat
   */
  displayAd(adContent) {
    const adElement = document.createElement('div');
    adElement.innerHTML = adContent;
    adElement.className = 'formul8-ad-message';
    
    // Add to chat container
    const chatContainer = document.querySelector(this.options.container || '#chat-container');
    if (chatContainer) {
      chatContainer.appendChild(adElement);
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }
  
  /**
   * Create agent indicator element
   */
  createAgentIndicator(agentId) {
    const agentInfo = this.getAgentInfo(agentId);
    if (!agentInfo) return null;
    
    const indicator = document.createElement('div');
    indicator.className = 'formul8-agent-indicator';
    indicator.innerHTML = `
      <span class="agent-icon">${agentInfo.icon}</span>
      <span>${agentInfo.name}</span>
    `;
    
    return indicator;
  }
  
  /**
   * Create tier selector UI
   */
  createTierSelector() {
    const selector = document.createElement('div');
    selector.className = 'formul8-tier-selector';
    
    Object.entries(this.options.tiers).forEach(([key, tier]) => {
      const button = document.createElement('button');
      button.className = `formul8-tier-button ${key === this.currentTier ? 'active' : ''}`;
      button.textContent = tier.name;
      button.onclick = () => this.setTier(key);
      selector.appendChild(button);
    });
    
    return selector;
  }
  
  /**
   * Create welcome message for Formul8
   */
  createWelcomeMessage() {
    const tierInfo = this.getTierInfo();
    const availableAgents = this.getAvailableAgents();
    
    const welcomeDiv = document.createElement('div');
    welcomeDiv.className = 'formul8-welcome-message';
    welcomeDiv.innerHTML = `
      <h3>Welcome to Formul8 Multiagent Chat!</h3>
      <p>I'm your intelligent cannabis industry assistant.</p>
      <p>Ask me about compliance, formulation, science, operations, and more!</p>
      <div class="formul8-feature-list">
        ${tierInfo.features.map(feature => 
          `<span class="formul8-feature-tag">${feature}</span>`
        ).join('')}
      </div>
    `;
    
    return welcomeDiv;
  }
  
  /**
   * Override the init method to add Formul8-specific initialization
   */
  async init() {
    // Call parent init
    await super.init();
    
    // Add Formul8-specific initialization
    this.initializeFormul8UI();
    
    return this;
  }
  
  /**
   * Initialize Formul8-specific UI elements
   */
  initializeFormul8UI() {
    const container = document.querySelector(this.options.container || '#chat-container');
    if (!container) return;
    
    // Add tier indicator
    const tierIndicator = document.createElement('div');
    tierIndicator.className = 'formul8-tier-indicator';
    tierIndicator.textContent = `${this.getTierInfo().name} - ${this.getTierInfo().price}`;
    container.appendChild(tierIndicator);
    
    // Add tier selector
    const tierSelector = this.createTierSelector();
    container.appendChild(tierSelector);
    
    // Add welcome message
    const welcomeMessage = this.createWelcomeMessage();
    container.appendChild(welcomeMessage);
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Formul8SyzyChat;
} else if (typeof window !== 'undefined') {
  window.Formul8SyzyChat = Formul8SyzyChat;
}