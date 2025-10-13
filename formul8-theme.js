/**
 * Formul8 Dark Theme for SyzyChat
 * 
 * This file provides a complete dark theme configuration that matches
 * the Formul8.ai branding and design system.
 */

// Formul8 Dark Theme Configuration
const Formul8DarkTheme = {
  name: 'formul8-dark',
  displayName: 'Formul8 Dark',
  description: 'Dark theme matching Formul8.ai branding',
  
  // Color Palette
  colors: {
    // Primary Colors (Formul8 Brand)
    primary: '#00ff88',
    secondary: '#00d4aa',
    accent: '#ff6b35',
    warning: '#ffd700',
    error: '#ff4757',
    success: '#2ed573',
    info: '#3742fa',
    
    // Background Colors
    bgPrimary: '#0a0a0a',
    bgSecondary: '#1a1a1a',
    bgTertiary: '#2a2a2a',
    bgCard: '#1e1e1e',
    bgHover: '#333333',
    
    // Text Colors
    textPrimary: '#ffffff',
    textSecondary: '#b0b0b0',
    textMuted: '#808080',
    textAccent: '#00ff88',
    
    // Border Colors
    border: '#333333',
    borderLight: '#404040',
    borderAccent: '#00ff88',
    
    // Shadow Colors
    shadow: 'rgba(0, 255, 136, 0.1)',
    shadowDark: 'rgba(0, 0, 0, 0.5)',
    glow: 'rgba(0, 255, 136, 0.3)'
  },
  
  // Typography
  typography: {
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    fontSize: {
      xs: '0.75rem',
      sm: '0.875rem',
      base: '1rem',
      lg: '1.125rem',
      xl: '1.25rem',
      '2xl': '1.5rem',
      '3xl': '1.875rem',
      '4xl': '2.25rem'
    },
    fontWeight: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700
    },
    lineHeight: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.75
    }
  },
  
  // Spacing
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
    '3xl': '4rem'
  },
  
  // Border Radius
  borderRadius: {
    sm: '0.25rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
    '2xl': '1.5rem',
    full: '9999px'
  },
  
  // Shadows
  shadows: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 15px rgba(0, 0, 0, 0.1)',
    xl: '0 20px 25px rgba(0, 0, 0, 0.1)',
    glow: '0 0 20px rgba(0, 255, 136, 0.3)',
    inner: 'inset 0 2px 4px rgba(0, 0, 0, 0.06)'
  },
  
  // Animations
  animations: {
    duration: {
      fast: '150ms',
      normal: '300ms',
      slow: '500ms'
    },
    easing: {
      linear: 'linear',
      ease: 'ease',
      easeIn: 'ease-in',
      easeOut: 'ease-out',
      easeInOut: 'ease-in-out',
      cubic: 'cubic-bezier(0.4, 0, 0.2, 1)'
    }
  },
  
  // Component Styles
  components: {
    // Chat Container
    chatContainer: {
      background: 'var(--formul8-bg-card)',
      borderRadius: '20px',
      boxShadow: '0 20px 40px var(--formul8-shadow-dark), 0 0 0 1px var(--formul8-border)',
      border: '1px solid var(--formul8-border)',
      overflow: 'hidden'
    },
    
    // Chat Header
    chatHeader: {
      background: 'linear-gradient(135deg, var(--formul8-bg-secondary), var(--formul8-bg-tertiary))',
      padding: '25px',
      textAlign: 'center',
      borderBottom: '1px solid var(--formul8-border)',
      position: 'relative'
    },
    
    // Chat Messages
    chatMessages: {
      background: 'var(--formul8-bg-primary)',
      padding: '25px',
      minHeight: '400px',
      maxHeight: '500px',
      overflowY: 'auto'
    },
    
    // Message Styles
    message: {
      marginBottom: '20px',
      display: 'flex',
      alignItems: 'flex-start',
      animation: 'messageSlideIn 0.3s ease-out'
    },
    
    messageUser: {
      justifyContent: 'flex-end'
    },
    
    messageAssistant: {
      justifyContent: 'flex-start'
    },
    
    messageContent: {
      maxWidth: '70%',
      padding: '15px 20px',
      borderRadius: '20px',
      wordWrap: 'break-word',
      position: 'relative'
    },
    
    messageContentUser: {
      background: 'linear-gradient(135deg, var(--formul8-primary), var(--formul8-secondary))',
      color: 'var(--formul8-bg-primary)',
      borderBottomRightRadius: '6px',
      boxShadow: '0 4px 15px var(--formul8-glow)'
    },
    
    messageContentAssistant: {
      background: 'var(--formul8-bg-card)',
      color: 'var(--formul8-text-primary)',
      border: '1px solid var(--formul8-border)',
      borderBottomLeftRadius: '6px',
      boxShadow: '0 4px 15px var(--formul8-shadow-dark)'
    },
    
    // Message Avatar
    messageAvatar: {
      width: '36px',
      height: '36px',
      borderRadius: '50%',
      margin: '0 12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '16px',
      fontWeight: 'bold',
      position: 'relative'
    },
    
    messageAvatarUser: {
      background: 'linear-gradient(135deg, var(--formul8-primary), var(--formul8-secondary))',
      color: 'var(--formul8-bg-primary)',
      order: 1
    },
    
    messageAvatarAssistant: {
      background: 'linear-gradient(135deg, var(--formul8-accent), var(--formul8-warning))',
      color: 'var(--formul8-bg-primary)'
    },
    
    // Chat Input
    chatInputContainer: {
      padding: '25px',
      background: 'var(--formul8-bg-secondary)',
      borderTop: '1px solid var(--formul8-border)'
    },
    
    chatInputGroup: {
      display: 'flex',
      gap: '15px',
      alignItems: 'center'
    },
    
    chatInput: {
      flex: 1,
      background: 'var(--formul8-bg-primary)',
      border: '2px solid var(--formul8-border)',
      borderRadius: '25px',
      padding: '15px 25px',
      fontSize: '14px',
      color: 'var(--formul8-text-primary)',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      fontFamily: 'inherit'
    },
    
    chatInputFocus: {
      outline: 'none',
      borderColor: 'var(--formul8-primary)',
      boxShadow: '0 0 0 3px var(--formul8-shadow)',
      background: 'var(--formul8-bg-card)'
    },
    
    // Send Button
    sendButton: {
      background: 'linear-gradient(135deg, var(--formul8-primary), var(--formul8-secondary))',
      border: 'none',
      borderRadius: '50%',
      width: '55px',
      height: '55px',
      color: 'var(--formul8-bg-primary)',
      fontSize: '20px',
      cursor: 'pointer',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 4px 15px var(--formul8-glow)'
    },
    
    sendButtonHover: {
      transform: 'scale(1.05)',
      boxShadow: '0 6px 20px var(--formul8-glow)'
    },
    
    sendButtonDisabled: {
      opacity: 0.5,
      cursor: 'not-allowed',
      transform: 'none',
      boxShadow: 'none'
    },
    
    // Typing Indicator
    typingIndicator: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      color: 'var(--formul8-text-muted)',
      fontStyle: 'italic',
      margin: '15px 0',
      padding: '15px 20px',
      background: 'var(--formul8-bg-card)',
      borderRadius: '15px',
      border: '1px solid var(--formul8-border)'
    },
    
    // Agent Indicator
    agentIndicator: {
      fontSize: '0.8rem',
      color: 'var(--formul8-text-muted)',
      marginTop: '8px',
      fontStyle: 'italic',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    
    // Ad Banner
    adBanner: {
      background: 'linear-gradient(135deg, var(--formul8-warning), #ffed4e)',
      color: 'var(--formul8-bg-primary)',
      padding: '15px 20px',
      margin: '15px 0',
      borderRadius: '12px',
      textAlign: 'center',
      fontWeight: 600,
      border: '2px solid var(--formul8-warning)',
      boxShadow: '0 4px 15px rgba(255, 215, 0, 0.3)',
      animation: 'adPulse 2s ease-in-out infinite'
    },
    
    // Status Indicator
    statusIndicator: {
      position: 'fixed',
      top: '20px',
      right: '20px',
      background: 'var(--formul8-success)',
      color: 'var(--formul8-bg-primary)',
      padding: '12px 20px',
      borderRadius: '25px',
      fontSize: '0.9rem',
      fontWeight: 600,
      boxShadow: '0 4px 15px var(--formul8-shadow)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    
    // Tier Selector
    tierSelector: {
      display: 'flex',
      justifyContent: 'center',
      gap: '12px',
      margin: '30px 0',
      flexWrap: 'wrap'
    },
    
    tierButton: {
      background: 'var(--formul8-bg-card)',
      color: 'var(--formul8-text-secondary)',
      border: '2px solid var(--formul8-border)',
      padding: '12px 24px',
      borderRadius: '25px',
      cursor: 'pointer',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      fontWeight: 500,
      fontSize: '0.9rem',
      position: 'relative',
      overflow: 'hidden'
    },
    
    tierButtonActive: {
      background: 'linear-gradient(135deg, var(--formul8-primary), var(--formul8-secondary))',
      color: 'var(--formul8-bg-primary)',
      borderColor: 'var(--formul8-primary)',
      boxShadow: '0 8px 25px var(--formul8-glow)'
    },
    
    tierButtonHover: {
      borderColor: 'var(--formul8-primary)',
      color: 'var(--formul8-text-primary)',
      transform: 'translateY(-2px)',
      boxShadow: '0 8px 25px var(--formul8-shadow)'
    }
  },
  
  // CSS Variables
  cssVariables: {
    '--formul8-primary': '#00ff88',
    '--formul8-secondary': '#00d4aa',
    '--formul8-accent': '#ff6b35',
    '--formul8-warning': '#ffd700',
    '--formul8-error': '#ff4757',
    '--formul8-success': '#2ed573',
    '--formul8-info': '#3742fa',
    '--formul8-bg-primary': '#0a0a0a',
    '--formul8-bg-secondary': '#1a1a1a',
    '--formul8-bg-tertiary': '#2a2a2a',
    '--formul8-bg-card': '#1e1e1e',
    '--formul8-bg-hover': '#333333',
    '--formul8-text-primary': '#ffffff',
    '--formul8-text-secondary': '#b0b0b0',
    '--formul8-text-muted': '#808080',
    '--formul8-text-accent': '#00ff88',
    '--formul8-border': '#333333',
    '--formul8-border-light': '#404040',
    '--formul8-border-accent': '#00ff88',
    '--formul8-shadow': 'rgba(0, 255, 136, 0.1)',
    '--formul8-shadow-dark': 'rgba(0, 0, 0, 0.5)',
    '--formul8-glow': 'rgba(0, 255, 136, 0.3)'
  },
  
  // Keyframes
  keyframes: {
    messageSlideIn: {
      '0%': {
        opacity: 0,
        transform: 'translateY(10px)'
      },
      '100%': {
        opacity: 1,
        transform: 'translateY(0)'
      }
    },
    
    typing: {
      '0%, 60%, 100%': {
        transform: 'translateY(0)',
        opacity: 0.5
      },
      '30%': {
        transform: 'translateY(-10px)',
        opacity: 1
      }
    },
    
    adPulse: {
      '0%, 100%': {
        transform: 'scale(1)'
      },
      '50%': {
        transform: 'scale(1.02)'
      }
    },
    
    backgroundShift: {
      '0%, 100%': {
        opacity: 1
      },
      '50%': {
        opacity: 0.8
      }
    },
    
    spin: {
      '0%': {
        transform: 'rotate(0deg)'
      },
      '100%': {
        transform: 'rotate(360deg)'
      }
    }
  }
};

// CSS Generation Function
function generateFormul8DarkCSS() {
  const css = `
    /* Formul8 Dark Theme CSS Variables */
    :root {
      ${Object.entries(Formul8DarkTheme.cssVariables).map(([key, value]) => 
        `${key}: ${value};`
      ).join('\n      ')}
    }
    
    /* Formul8 Dark Theme Base Styles */
    .formul8-dark-theme {
      font-family: ${Formul8DarkTheme.typography.fontFamily};
      background: linear-gradient(135deg, var(--formul8-bg-primary) 0%, var(--formul8-bg-secondary) 100%);
      color: var(--formul8-text-primary);
    }
    
    /* Animated Background */
    .formul8-dark-theme::before {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: 
        radial-gradient(circle at 20% 80%, rgba(0, 255, 136, 0.1) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(0, 212, 170, 0.1) 0%, transparent 50%),
        radial-gradient(circle at 40% 40%, rgba(255, 107, 53, 0.05) 0%, transparent 50%);
      z-index: -1;
      animation: backgroundShift 20s ease-in-out infinite;
    }
    
    /* Keyframes */
    @keyframes messageSlideIn {
      0% { opacity: 0; transform: translateY(10px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    
    @keyframes typing {
      0%, 60%, 100% { transform: translateY(0); opacity: 0.5; }
      30% { transform: translateY(-10px); opacity: 1; }
    }
    
    @keyframes adPulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.02); }
    }
    
    @keyframes backgroundShift {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.8; }
    }
    
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    /* Scrollbar Styling */
    .formul8-dark-theme ::-webkit-scrollbar {
      width: 6px;
    }
    
    .formul8-dark-theme ::-webkit-scrollbar-track {
      background: var(--formul8-bg-secondary);
    }
    
    .formul8-dark-theme ::-webkit-scrollbar-thumb {
      background: var(--formul8-primary);
      border-radius: 3px;
    }
    
    .formul8-dark-theme ::-webkit-scrollbar-thumb:hover {
      background: var(--formul8-secondary);
    }
    
    /* Glow Effects */
    .formul8-glow {
      box-shadow: 0 0 20px var(--formul8-glow);
    }
    
    .formul8-glow-text {
      text-shadow: 0 0 10px var(--formul8-glow);
    }
  `;
  
  return css;
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    Formul8DarkTheme,
    generateFormul8DarkCSS
  };
} else if (typeof window !== 'undefined') {
  window.Formul8DarkTheme = Formul8DarkTheme;
  window.generateFormul8DarkCSS = generateFormul8DarkCSS;
}